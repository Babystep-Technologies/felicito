# typed: true
# frozen_string_literal: true

module Types
  class ParticipationType < Types::BaseObject
    field :id, ID, null: false
    field :kind, String, null: false, description: "card, invitation or registry"
    field :role, String, null: false,
      description: "received, signed, going, maybe, not_going, voted, bought or reserved"
    field :title, String, null: true
    field :from, String, null: true, description: "Who made it."
    field :path, String, null: false, description: "Where it opens in the web app."
  end
end
