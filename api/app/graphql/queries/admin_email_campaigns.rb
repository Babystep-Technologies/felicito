# typed: true

module Queries
  class AdminEmailCampaigns < BaseQuery
    type [ Types::EmailCampaignType ], null: false

    def resolve
      raise GraphQL::ExecutionError, NOT_AUTHORIZED_ERROR unless context[:current_admin]

      ::EmailCampaign.order(created_at: :desc, id: :desc).limit(100)
    end
  end
end
