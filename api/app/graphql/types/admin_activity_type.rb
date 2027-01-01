# typed: true

module Types
  # One line of the admin home screen's activity feed, with just enough to
  # link to the thing it is about.
  class AdminActivityType < Types::BaseObject
    field :id, ID, null: false
    field :kind, String, null: false,
      description: "signup, group_card, one_on_one_card, invitation, registry, purchase, or support_ticket."
    field :title, String, null: true
    field :occurred_at, GraphQL::Types::ISO8601DateTime, null: false
    field :external_id, String, null: true
    field :user_id, ID, null: true
    field :organization_id, ID, null: true
    field :amount_cents, Integer, null: true
  end
end
