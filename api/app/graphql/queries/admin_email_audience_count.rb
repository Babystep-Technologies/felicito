# typed: true

module Queries
  # How many people a campaign scheduled now would go to.
  class AdminEmailAudienceCount < BaseQuery
    type Integer, null: false

    def resolve
      raise GraphQL::ExecutionError, NOT_AUTHORIZED_ERROR unless context[:current_admin]

      ::User.marketing_audience.count
    end
  end
end
