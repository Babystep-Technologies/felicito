# typed: true
# frozen_string_literal: true

module Types
  # The viewer's own answers, returned even while everyone else's are hidden.
  class PollBallotType < Types::BaseObject
    field :voter_id, ID, null: false
    field :name, String, null: false
    field :email, String, null: true
    field :time_answers, [ Types::PollVoteType ], null: false
    field :place_ranking, [ ID ], null: false, description: "Place option ids, first choice first."

    def voter_id = object.id
    def time_answers = object.poll_time_votes
    def place_ranking = object.poll_place_votes.sort_by(&:rank).map(&:poll_place_option_id)
  end
end
