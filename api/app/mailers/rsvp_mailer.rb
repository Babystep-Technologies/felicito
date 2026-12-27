# typed: true

# Mail about a specific invitation, branded by whoever owns that invitation —
# the organization for an org-owned invitation, Felicito for a personal one
# (#123). Both the guest-facing and host-facing mails are branded: a guest sees
# who invited them, and a host sees their own organization.
class RsvpMailer < ApplicationMailer
  def guest_confirmation(rsvp)
    @rsvp = rsvp
    @invitation = rsvp.invitation
    set_organization_brand(@invitation.owning_organization)
    @invitation_url = "#{Rails.application.credentials.dig(:frontend_url)}/invitation/#{@invitation.external_id}"
    @calendar_links = generate_calendar_links(@invitation) if @rsvp.status == "going"

    subject = case @rsvp.status
    when "going"
                "You're going to #{@invitation.title}! 🎉"
    when "maybe"
                "Your RSVP for #{@invitation.title} has been received"
    else
                "Your RSVP for #{@invitation.title} has been received"
    end

    mail(to: @rsvp.guest_email, subject: subject, **brand_reply_to)
  end

  def host_notification(rsvp, is_update: false)
    @rsvp = rsvp
    @invitation = rsvp.invitation
    set_organization_brand(@invitation.owning_organization)
    @is_update = is_update
    @host = @invitation.user
    @invitation_url = "#{Rails.application.credentials.dig(:frontend_url)}/invitation/#{@invitation.external_id}/guests"

    status_text = case @rsvp.status
    when "going" then "is going"
    when "maybe" then "might be going"
    else "can't make it"
    end

    action = is_update ? "updated their RSVP" : "RSVPd"
    subject = "#{@rsvp.guest_name} #{action} - #{status_text} to #{@invitation.title}"

    mail(to: @host.email, subject: subject, **brand_reply_to)
  end

  def invitation_updated(rsvp)
    @rsvp = rsvp
    @invitation = rsvp.invitation
    set_organization_brand(@invitation.owning_organization)
    @invitation_url = "#{Rails.application.credentials.dig(:frontend_url)}/invitation/#{@invitation.external_id}"

    mail(
      to: @rsvp.guest_email,
      subject: "#{@invitation.title} has been updated",
      **brand_reply_to
    )
  end

  # The voter's own copy of what they picked.
  def poll_vote_receipt(voter)
    prepare_poll_vote(voter)
    @invitation_url = "#{Rails.application.credentials.dig(:frontend_url)}/invitation/#{@invitation.external_id}"

    mail(to: voter.email, subject: "Your vote for #{@invitation.title} is in", **brand_reply_to)
  end

  # Tells the host who voted and what they picked.
  def poll_vote_notification(voter, is_update: false)
    prepare_poll_vote(voter)
    @is_update = is_update
    @invitation_url = "#{Rails.application.credentials.dig(:frontend_url)}/invitation/#{@invitation.external_id}"

    action = is_update ? "changed their vote" : "voted"
    mail(to: @invitation.user.email, subject: "#{voter.name} #{action} on #{@invitation.title}", **brand_reply_to)
  end

  # Sent once to each voter who left an email, when the host confirms a poll (#348).
  def poll_confirmed(invitation, voter_name, voter_email)
    @invitation = invitation
    @voter_name = voter_name
    set_organization_brand(@invitation.owning_organization)
    @invitation_url = "#{Rails.application.credentials.dig(:frontend_url)}/invitation/#{@invitation.external_id}"
    @calendar_links = generate_calendar_links(@invitation)
    date = @invitation.event_date.strftime("%a, %B %-d")

    mail(
      to: voter_email,
      subject: "It's on: #{[ date, @invitation.location.presence ].compact.join(' · ')}",
      **brand_reply_to
    )
  end

  # A host-triggered reminder to a guest who RSVPed going or maybe (#319). Going guests get the
  # calendar buttons again, since the confirmation they were sent may be buried.
  def event_reminder(rsvp, note = nil)
    @rsvp = rsvp
    @invitation = rsvp.invitation
    @note = note
    set_organization_brand(@invitation.owning_organization)
    @invitation_url = "#{Rails.application.credentials.dig(:frontend_url)}/invitation/#{@invitation.external_id}"
    @calendar_links = generate_calendar_links(@invitation) if @rsvp.status == "going"

    mail(
      to: @rsvp.guest_email,
      subject: "Reminder: #{@invitation.title} on #{@invitation.event_date.strftime('%B %-d')}",
      **brand_reply_to
    )
  end

  private

  def prepare_poll_vote(voter)
    @voter = voter
    @invitation = voter.invitation
    set_organization_brand(@invitation.owning_organization)

    zone = @invitation.event_timezone.presence || "UTC"
    times = voter.poll_time_votes.includes(:poll_time_option).sort_by { |vote| vote.poll_time_option.starts_at }
    time_rows = times.map do |vote|
      starts_at = vote.poll_time_option.starts_at.in_time_zone(zone)
      [ starts_at.strftime("%a, %b %-d at %-l:%M %p %Z"), vote.response == "yes" ? "Yes" : "If need be" ]
    end
    place_rows = voter.poll_place_votes.includes(:poll_place_option).sort_by(&:rank).map do |vote|
      place = vote.poll_place_option.place
      [ "Place choice #{vote.rank}", place["name"].presence || place["address"] ]
    end
    @choices = time_rows + place_rows
  end

  def generate_calendar_links(invitation)
    event_datetime = DateTime.parse("#{invitation.event_date} #{invitation.event_time}")
    end_datetime = event_datetime + 2.hours

    start_time = event_datetime.strftime("%Y%m%dT%H%M%S")
    end_time = end_datetime.strftime("%Y%m%dT%H%M%S")

    title = ERB::Util.url_encode(invitation.title)
    description = ERB::Util.url_encode(invitation.description || "")
    location = ERB::Util.url_encode(invitation.location || "")

    OpenStruct.new(
      google: "https://calendar.google.com/calendar/render?action=TEMPLATE&text=#{title}&dates=#{start_time}/#{end_time}&details=#{description}&location=#{location}",
      outlook: "https://outlook.live.com/calendar/0/deeplink/compose?subject=#{title}&body=#{description}&startdt=#{event_datetime.iso8601}&enddt=#{end_datetime.iso8601}&location=#{location}",
      yahoo: "https://calendar.yahoo.com/?v=60&title=#{title}&st=#{start_time}&et=#{end_time}&desc=#{description}&in_loc=#{location}"
    )
  end
end
