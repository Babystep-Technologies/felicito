# typed: true

module Mutations
  # Queues a draft to be sent at `scheduled_at`; a past time means as soon as
  # the dispatcher next runs.
  class ScheduleEmailCampaign < BaseMutation
    argument :id, ID, required: true
    argument :scheduled_at, GraphQL::Types::ISO8601DateTime, required: true

    field :email_campaign, Types::EmailCampaignType, null: true
    field :errors, [ String ], null: false

    def resolve(id:, scheduled_at:)
      raise GraphQL::ExecutionError, NOT_AUTHORIZED_ERROR unless context[:current_admin]

      campaign = ::EmailCampaign.find_by(id: id)
      return { email_campaign: nil, errors: [ "Campaign not found" ] } unless campaign

      campaign.with_lock do
        next { email_campaign: nil, errors: [ "Only a draft can be scheduled" ] } unless campaign.draft?

        problems = campaign.problems
        next { email_campaign: nil, errors: problems } if problems.any?

        campaign.update!(status: ::EmailCampaign::SCHEDULED, scheduled_at: scheduled_at)
        { email_campaign: campaign, errors: [] }
      end
    end
  end
end
