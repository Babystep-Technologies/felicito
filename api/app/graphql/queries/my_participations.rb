# typed: true
# frozen_string_literal: true

module Queries
  # Takes no user argument: the answer is only ever about the caller.
  class MyParticipations < BaseQuery
    type [ Types::ParticipationType ], null: false

    def resolve
      user = context[:current_user]
      user ? ParticipationFeed.new(user).items : []
    end
  end
end
