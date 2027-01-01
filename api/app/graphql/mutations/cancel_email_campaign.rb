# typed: true

module Mutations
  # A campaign that has not started goes back to being a draft. One that is
  # part way through is stopped for good, keeping the record of who got it.
  class CancelEmailCampaign < BaseMutation
    argument :id, ID, required: true

    field :email_campaign, Types::EmailCampaignType, null: true
    field :errors, [ String ], null: false

    def resolve(id:)
      raise GraphQL::ExecutionError, NOT_AUTHORIZED_ERROR unless context[:current_admin]

      campaign = ::EmailCampaign.find_by(id: id)
      return { email_campaign: nil, errors: [ "Campaign not found" ] } unless campaign

      campaign.with_lock do
        case campaign.status
        when ::EmailCampaign::SCHEDULED
          campaign.update!(status: ::EmailCampaign::DRAFT, scheduled_at: nil)
        when ::EmailCampaign::SENDING
          campaign.update!(status: ::EmailCampaign::CANCELED)
        else
          next { email_campaign: nil, errors: [ "There is nothing to cancel" ] }
        end
        { email_campaign: campaign, errors: [] }
      end
    end
  end
end
