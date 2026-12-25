# typed: true
# frozen_string_literal: true

module Mutations
  class CreateInvitation < BaseMutation
    argument :title, String, required: true
    argument :description, String, required: false
    argument :location, String, required: false
    argument :place, Types::InvitationPlaceInputType, required: false
    # Required unless the time is being polled (`timeOptions`).
    argument :event_date, GraphQL::Types::ISO8601Date, required: false
    argument :event_time, String, required: false
    argument :event_timezone, String, required: false
    argument :rsvp_deadline, GraphQL::Types::ISO8601Date, required: false
    argument :cover_image_file, ApolloUploadServer::Upload, required: false
    argument :cover_image_url, String, required: false
    argument :max_additional_guests, Integer, required: false, default_value: 0
    argument :attire, String, required: false
    argument :custom_instructions, String, required: false
    argument :slug, String, required: false
    # Blank means Personal. Validated below rather than read from the user's
    # active_organization_id: the client owns the context, the server checks it.
    argument :organization_id, ID, required: false
    # Passing either list creates a poll: guests vote instead of being told.
    argument :time_options, [ GraphQL::Types::ISO8601DateTime ], required: false,
      description: "Candidate start times for guests to vote on."
    argument :place_options, [ Types::InvitationPlaceInputType ], required: false,
      description: "Candidate places, in the host's order of preference."
    argument :slot_duration_minutes, Integer, required: false
    argument :voting_deadline, GraphQL::Types::ISO8601DateTime, required: false
    argument :require_login_to_vote, Boolean, required: false
    argument :hide_results_until_closed, Boolean, required: false

    field :invitation, Types::InvitationType, null: true
    field :errors, [ String ], null: false

    def resolve(
      title:,
      event_date: nil,
      event_time: nil,
      description: nil,
      location: nil,
      place: nil,
      event_timezone: nil,
      rsvp_deadline: nil,
      cover_image_file: nil,
      cover_image_url: nil,
      max_additional_guests: 0,
      attire: nil,
      custom_instructions: nil,
      slug: nil,
      organization_id: nil,
      time_options: nil,
      place_options: nil,
      slot_duration_minutes: nil,
      voting_deadline: nil,
      require_login_to_vote: false,
      hide_results_until_closed: false
    )
      user = context[:current_user]
      return { invitation: nil, errors: [ "You must be signed in" ] } unless user

      # Checked before the transaction opens, so a create into an organization
      # the caller doesn't belong to spends no credit.
      organization = writable_organization(organization_id)
      return { invitation: nil, errors: [ NOT_AUTHORIZED_ERROR ] } if organization == false

      time_poll = !time_options.nil?
      place_poll = !place_options.nil?
      times = time_options.to_a.map(&:to_time).uniq
      places = place_options.to_a.filter_map { |option| InvitationPlace.normalize(option.to_h) }
      poll_error = poll_options_error(time_poll:, times:, place_poll:, places:, voting_deadline:)
      return { invitation: nil, errors: [ poll_error ] } if poll_error

      # A polled time or place is unknown until the host confirms it.
      if time_poll
        event_date = formatted_time = nil
      else
        return { invitation: nil, errors: [ "Event date is required" ] } if event_date.blank?

        # Validate and format event_time to HH:MM military time format
        formatted_time = format_time(event_time)
        return { invitation: nil, errors: [ "Event time must be in HH:MM format (e.g., 14:00)" ] } unless formatted_time
      end
      location = place = nil if place_poll

      invitation = user.invitations.build(
        title: title,
        description: description,
        location: location,
        place: place&.to_h,
        event_date: event_date,
        event_time: formatted_time,
        event_timezone: event_timezone,
        rsvp_deadline: rsvp_deadline,
        max_additional_guests: max_additional_guests,
        attire: attire,
        custom_instructions: custom_instructions,
        external_id: SecureRandom.uuid,
        slug: slug,
        organization: organization,
        state: time_poll || place_poll ? "polling" : "confirmed",
        time_poll: time_poll,
        place_poll: place_poll,
        voting_deadline: voting_deadline,
        require_login_to_vote: require_login_to_vote || false,
        hide_results_until_closed: hide_results_until_closed || false
      )
      invitation.slot_duration_minutes = slot_duration_minutes if slot_duration_minutes

      return { invitation: nil, errors: invitation.errors.full_messages } unless invitation.valid?

      ApplicationRecord.transaction do
        # Debit inside the transaction so an insufficient balance blocks the
        # create and a failed save never burns a credit.
        user.spend_credit!(reason: "invitation_created", event_kind: "invitation_created")

        # Handle cover image
        if cover_image_file.present? && cover_image_file.respond_to?(:to_io)
          invitation.cover_image.attach(io: cover_image_file.to_io, filename: cover_image_file.original_filename)
        elsif cover_image_url.present?
          # Handle URL-based cover images (from gallery selection)
          downloaded_file = URI.open(cover_image_url)
          uri = URI.parse(cover_image_url)
          filename = File.basename(T.must(uri.path))
          invitation.cover_image.attach(io: downloaded_file, filename: filename)
        end

        invitation.save!
        create_poll_options(invitation, user, times, places)

        { invitation: invitation, errors: [] }
      end
    rescue User::InsufficientCreditsError
      { invitation: nil, errors: [ INSUFFICIENT_CREDITS_ERROR ] }
    rescue ActiveRecord::RecordInvalid => e
      { invitation: nil, errors: e.record.errors.full_messages }
    rescue OpenURI::HTTPError => e
      { invitation: nil, errors: [ "Failed to download cover image: #{e.message}" ] }
    rescue StandardError => e
      { invitation: nil, errors: [ e.message ] }
    end

    private

    def poll_options_error(time_poll:, times:, place_poll:, places:, voting_deadline:)
      limits = ::Invitation::MIN_POLL_OPTIONS..::Invitation::MAX_POLL_OPTIONS
      return "Add #{limits.min} to #{limits.max} times to vote on" if time_poll && !limits.cover?(times.size)
      return "Add #{limits.min} to #{limits.max} places to vote on" if place_poll && !limits.cover?(places.size)
      return "Poll times must be in the future" if times.any?(&:past?)

      "Voting deadline must be in the future" if (time_poll || place_poll) && voting_deadline&.past?
    end

    # The host's order of places is their ballot, with the same weight as anyone else's.
    def create_poll_options(invitation, host, times, places)
      times.each { |starts_at| invitation.poll_time_options.create!(starts_at: starts_at) }
      return if places.empty?

      options = places.map { |place| invitation.poll_place_options.create!(place: place) }
      voter = invitation.poll_voters.create!(user: host, name: host.name.presence || "Host", email: host.email)
      options.each.with_index(1) { |option, rank| voter.poll_place_votes.create!(poll_place_option: option, rank: rank) }
    end

    def format_time(time_string)
      return nil if time_string.blank?

      # Try to parse the time string and format it as HH:MM
      # Accepts formats like "14:00", "2:00 PM", "14:00:00"
      time = Time.parse(time_string)
      time.strftime("%H:%M")
    rescue ArgumentError
      nil
    end
  end
end
