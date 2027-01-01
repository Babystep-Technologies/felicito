# typed: true

module Queries
  class AdminEmailCampaign < BaseQuery
    type Types::EmailCampaignType, null: true

    argument :id, ID, required: true

    def resolve(id:)
      raise GraphQL::ExecutionError, NOT_AUTHORIZED_ERROR unless context[:current_admin]

      ::EmailCampaign.find_by(id: id)
    end
  end
end
