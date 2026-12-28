# typed: true

module Types
  # A campaign as staff see it, with how far its sending has got.
  class EmailCampaignType < Types::BaseObject
    field :id, ID, null: false
    field :name, String, null: false
    field :subject, String, null: false
    field :preview_text, String, null: false
    field :blocks, GraphQL::Types::JSON, null: false
    field :status, String, null: false, description: "draft, scheduled, sending, sent, or canceled."
    field :scheduled_at, GraphQL::Types::ISO8601DateTime, null: true
    field :sent_at, GraphQL::Types::ISO8601DateTime, null: true
    field :created_at, GraphQL::Types::ISO8601DateTime, null: false
    field :recipient_count, Integer, null: false
    field :sent_count, Integer, null: false
    field :failed_count, Integer, null: false
    field :skipped_count, Integer, null: false

    def recipient_count = delivery_counts.values.sum
    def sent_count = delivery_counts.fetch(EmailCampaignDelivery::SENT, 0)
    def failed_count = delivery_counts.fetch(EmailCampaignDelivery::FAILED, 0)
    def skipped_count = delivery_counts.fetch(EmailCampaignDelivery::SKIPPED, 0)

    private

    def delivery_counts
      @delivery_counts ||= object.deliveries.group(:status).count
    end
  end
end
