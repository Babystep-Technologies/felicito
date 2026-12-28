# typed: true
# frozen_string_literal: true

# Cron job (see config/initializers/good_job.rb) that starts due campaigns and
# sends the next small batch. Small batches and a daily ceiling keep us inside
# what the mail provider tolerates, since the same account sends the
# transactional mail. Everything is read from the database, so a run that
# happens late, or not at all, delays a send without losing it.
class DispatchEmailCampaignsJob < ApplicationJob
  include GoodJob::ActiveJobExtensions::Concurrency

  queue_as :default
  good_job_control_concurrency_with(total_limit: 1, key: "dispatch_email_campaigns")

  # A delivery still "sending" after this long was interrupted mid-send.
  STALE_AFTER = 15.minutes

  def self.batch_size = Integer(ENV.fetch("CAMPAIGN_BATCH_SIZE", 20))
  def self.daily_limit = Integer(ENV.fetch("CAMPAIGN_DAILY_LIMIT", 200))

  def perform
    fail_interrupted
    start_due
    send_batch
    finish_completed
  end

  private

  # Whether it arrived is unknown, and a second copy is worse than a miss.
  def fail_interrupted
    EmailCampaignDelivery.where(status: EmailCampaignDelivery::SENDING, updated_at: ...STALE_AFTER.ago)
      .update_all(status: EmailCampaignDelivery::FAILED, error: "Interrupted; not resent", updated_at: Time.current)
  end

  def start_due
    EmailCampaign.where(status: EmailCampaign::SCHEDULED, scheduled_at: ..Time.current).find_each do |campaign|
      campaign.with_lock do
        next unless campaign.status == EmailCampaign::SCHEDULED

        now = Time.current
        rows = User.marketing_audience.ids.map do |user_id|
          { email_campaign_id: campaign.id, user_id: user_id, created_at: now, updated_at: now }
        end
        EmailCampaignDelivery.insert_all(rows) if rows.any?
        campaign.update!(status: EmailCampaign::SENDING)
      end
    end
  end

  def send_batch
    attempted_today = EmailCampaignDelivery
      .where(status: [ EmailCampaignDelivery::SENT, EmailCampaignDelivery::FAILED ], updated_at: 1.day.ago..)
      .count
    budget = [ self.class.batch_size, self.class.daily_limit - attempted_today ].min
    return unless budget.positive?

    claim(budget).each { |delivery| deliver(delivery) }
  end

  def claim(limit)
    EmailCampaignDelivery.transaction do
      ids = EmailCampaignDelivery
        .joins(:email_campaign)
        .where(status: EmailCampaignDelivery::PENDING, email_campaigns: { status: EmailCampaign::SENDING })
        .order("email_campaigns.scheduled_at", :id)
        .limit(limit)
        .lock("FOR UPDATE OF email_campaign_deliveries SKIP LOCKED")
        .pluck(:id)
      EmailCampaignDelivery.where(id: ids).update_all(status: EmailCampaignDelivery::SENDING, updated_at: Time.current)
      EmailCampaignDelivery.where(id: ids).includes(:user, :email_campaign).order(:id).to_a
    end
  end

  def deliver(delivery)
    # Canceled while this batch was going out.
    return delivery.update!(status: EmailCampaignDelivery::PENDING) if delivery.email_campaign.reload.status != EmailCampaign::SENDING

    user = delivery.user.reload
    return delivery.update!(status: EmailCampaignDelivery::SKIPPED) if user.marketing_unsubscribed_at

    CampaignMailer.campaign(delivery.email_campaign, user).deliver_now
    delivery.update!(status: EmailCampaignDelivery::SENT, sent_at: Time.current)
  rescue StandardError => e
    Rails.logger.error("DispatchEmailCampaignsJob: delivery #{delivery.id} failed: #{e.class}: #{e.message}")
    delivery.update!(status: EmailCampaignDelivery::FAILED, error: e.message.truncate(250))
  end

  def finish_completed
    unfinished = EmailCampaignDelivery
      .where(status: [ EmailCampaignDelivery::PENDING, EmailCampaignDelivery::SENDING ])
      .select(:email_campaign_id)
    EmailCampaign.where(status: EmailCampaign::SENDING).where.not(id: unfinished)
      .find_each { |campaign| campaign.update!(status: EmailCampaign::SENT, sent_at: Time.current) }
  end
end
