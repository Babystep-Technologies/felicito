# typed: true

# Renders an EmailCampaign for one person. The admin preview, the test send, and
# the real send all come through here, so what staff approve is what goes out.
class CampaignMailer < ApplicationMailer
  # `user` is nil for a preview or a test send: the unsubscribe link then goes
  # nowhere, and `name` fills the greeting.
  def campaign(email_campaign, user, to: nil, name: nil)
    @campaign = email_campaign
    @first_name = (user&.name || name).to_s.split.first || "there"
    @unsubscribe_url = user && unsubscribe_url_for(user)
    @postal_address = ENV["CAMPAIGN_POSTAL_ADDRESS"].presence
    @email_mood = MailerHelper::MOODS[:celebrate]

    if @unsubscribe_url
      headers["List-Unsubscribe"] = "<#{@unsubscribe_url}>"
      headers["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click"
    end

    mail(to: to || user&.email || "preview@example.com", subject: personalize(@campaign.subject))
    # Production ignores delivery errors; a campaign has to know who it missed.
    message.raise_delivery_errors = true
  end

  helper_method :personalize

  private

  def personalize(text)
    text.to_s.gsub(/\{\{\s*name\s*\}\}/i, @first_name)
  end

  # On the API's own host, not the web app's, which the mailer's url helpers use.
  def unsubscribe_url_for(user)
    Rails.application.routes.url_helpers.unsubscribe_url(user.signed_id(purpose: :marketing_unsubscribe))
  end
end
