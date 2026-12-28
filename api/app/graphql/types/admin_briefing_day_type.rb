# typed: true

module Types
  # One UTC day's headline numbers on the admin home screen.
  class AdminBriefingDayType < Types::BaseObject
    field :date, GraphQL::Types::ISO8601Date, null: false
    field :active_users, Integer, null: false
    field :new_users, Integer, null: false
    field :created, Integer, null: false,
      description: "Group cards, 1-on-1 cards, invitations, and registries."
    field :sales_cents, Integer, null: false,
      description: "Credit pack sales in US cents, before any chargeback."
  end
end
