# typed: true

# One campaign's email to one user. The unique index is what guarantees nobody
# is sent the same campaign twice.
class EmailCampaignDelivery < ApplicationRecord
  PENDING = "pending"
  SENDING = "sending"
  SENT = "sent"
  FAILED = "failed"
  # Unsubscribed between scheduling and their batch.
  SKIPPED = "skipped"

  belongs_to :email_campaign
  belongs_to :user
end
