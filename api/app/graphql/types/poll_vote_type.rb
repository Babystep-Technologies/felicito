# typed: true
# frozen_string_literal: true

module Types
  # One voter's answer on one option. `response` is set for times, `rank` for places.
  class PollVoteType < Types::BaseObject
    field :voter_id, ID, null: false
    field :option_id, ID, null: false
    field :voter_name, String, null: false
    field :response, Types::PollTimeResponseEnum, null: true
    field :rank, Integer, null: true

    def voter_id = object.poll_voter_id
    def option_id = object.is_a?(::PollTimeVote) ? object.poll_time_option_id : object.poll_place_option_id
    def voter_name = object.poll_voter.name
    def response = object.is_a?(::PollTimeVote) ? object.response : nil
    def rank = object.is_a?(::PollPlaceVote) ? object.rank : nil
  end
end
