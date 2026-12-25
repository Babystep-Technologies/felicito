# typed: false
# frozen_string_literal: true

module Mutations
  # The host picks the winners, and the same link becomes the ordinary invitation (#348).
  class ConfirmPoll < BaseMutation
    argument :external_id, String, required: true
    argument :time_option_id, ID, required: false, description: "Required when the time was polled."
    argument :place_option_id, ID, required: false, description: "Required when the place was polled."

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

      invitation.poll_voters.where.not(email: nil).find_each do |voter|
        next if voter.user_id == invitation.user_id

        RsvpMailer.poll_confirmed(invitation, voter.name, voter.email).deliver_later
      end

      { invitation: invitation, errors: [] }
    end

    private

    # Returns an error message, or nil once the invitation is confirmed.
    def confirm(invitation, time_option_id, place_option_id)
      return "This poll is already confirmed" unless invitation.polling?

      changes = { state: "confirmed", closed_at: invitation.closed_at || Time.current }

      if invitation.time_poll
        option = invitation.poll_time_options.find_by(id: time_option_id)
        return "Choose a time" unless option
        return "That time has already passed" if option.starts_at.past?

        changes[:event_date], changes[:event_time] = invitation.local_date_and_time(option.starts_at)
      end

      if invitation.place_poll
        option = invitation.poll_place_options.find_by(id: place_option_id)
        return "Choose a place" unless option

        changes[:place] = option.place
        changes[:location] = location_for(option.place)
      end

      invitation.update!(changes)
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
