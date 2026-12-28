# typed: true

module Types
  # See Queries::AdminBriefing, the only thing that returns this.
  class AdminBriefingType < Types::BaseObject
    field :open_ticket_count, Integer, null: false
    field :oldest_open_ticket_waiting_since, GraphQL::Types::ISO8601DateTime, null: true
    field :chargeback_count, Integer, null: false, description: "Lost disputes in the last 7 days."
    field :yesterday, Types::AdminBriefingDayType, null: false
    field :day_before, Types::AdminBriefingDayType, null: false
    field :recent, [ Types::AdminActivityType ], null: false
  end
end
