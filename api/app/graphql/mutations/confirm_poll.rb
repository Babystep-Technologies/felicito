# typed: false
# frozen_string_literal: true

module Mutations
  # The host picks the winners (#348). Time and place can be confirmed one at a time; once nothing
  # is left to decide, the same link becomes the ordinary invitation.
  class ConfirmPoll < BaseMutation
    argument :external_id, String, required: true
    argument :time_option_id, ID, required: false, description: "Omit to leave the time open."
    argument :place_option_id, ID, required: false, description: "Omit to leave the place open."

    field :invitation, Types::InvitationType, null: true
    field :errors, [ String ], null: false

    def resolve(external_id:, time_option_id: nil, place_option_id: nil)
      user = context[:current_user]
      return failure(NOT_AUTHENTICATED_ERROR) unless user

      invitation = ::Invitation.find_by(external_id: external_id)
      return failure("Invitation not found") unless invitation&.editable_by?(user)

      # Locked so that two quick clicks can't confirm, and email everyone, twice.
      # (`with_lock` is unusable here: Invitation#lock! is the moderation lock.)
      error = ApplicationRecord.transaction do
        invitation = ::Invitation.lock.find(invitation.id)
        confirm(invitation, time_option_id, place_option_id)
      end
      return failure(error) if error

      email_voters(invitation) unless invitation.polling?

      { invitation: invitation, errors: [] }
    end

    private

    def email_voters(invitation)
      invitation.poll_voters.where.not(email: nil).find_each do |voter|
        next if voter.user_id == invitation.user_id

        RsvpMailer.poll_confirmed(invitation, voter.name, voter.email).deliver_later
      end
    end

    # Returns an error message, or nil once the chosen parts are confirmed.
    def confirm(invitation, time_option_id, place_option_id)
      return "This poll is already confirmed" unless invitation.polling?
      return "Choose a time or a place" if time_option_id.blank? && place_option_id.blank?

      changes = {}

      if time_option_id.present?
        return "The time is already decided" unless invitation.time_to_confirm?

        option = invitation.poll_time_options.find_by(id: time_option_id)
        return "Choose a time" unless option
        return "That time has already passed" if option.starts_at.past?

        changes[:event_date], changes[:event_time] = invitation.local_date_and_time(option.starts_at)
      end

      if place_option_id.present?
        return "The place is already decided" unless invitation.place_to_confirm?

        option = invitation.poll_place_options.find_by(id: place_option_id)
        return "Choose a place" unless option

        changes[:place] = option.place
        changes[:location] = location_for(option.place)
      end

      invitation.assign_attributes(changes)
      unless invitation.time_to_confirm? || invitation.place_to_confirm?
        invitation.assign_attributes(state: "confirmed", closed_at: invitation.closed_at || Time.current)
      end
      invitation.save!
      nil
    end

    # A search result's address usually already begins with the venue's name.
    def location_for(place)
      name, address = place.values_at("name", "address")
      return address if address && name && address.start_with?(name)

      [ name, address ].compact_blank.join(", ")
    end

    def failure(message)
      { invitation: nil, errors: [ message ] }
    end
  end
end
