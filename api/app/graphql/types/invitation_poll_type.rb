# typed: true
# frozen_string_literal: true

module Types
  class InvitationPollType < Types::BaseObject
    field :open, Boolean, null: false
    field :time_poll, Boolean, null: false
    field :place_poll, Boolean, null: false
    field :time_confirmed, Boolean, null: false, method: :time_confirmed?
    field :place_confirmed, Boolean, null: false, method: :place_confirmed?
    field :voting_deadline, GraphQL::Types::ISO8601DateTime, null: true
    field :closed_at, GraphQL::Types::ISO8601DateTime, null: true
    field :require_login_to_vote, Boolean, null: false
    field :hide_results_until_closed, Boolean, null: false
    field :slot_duration_minutes, Integer, null: false
    field :voter_count, Integer, null: false
    field :time_options, [ Types::PollTimeOptionType ], null: false
    field :place_options, [ Types::PollPlaceOptionType ], null: false
    field :my_ballot, Types::PollBallotType, null: true do
      argument :voter_token, String, required: false, description: "The token a guest got back from castPollBallot."
    end

    def open = object.voting_open?
    def voter_count = object.poll_voters.size

    def time_options
      reveal_results
      context.scoped_set!(:poll_leading_time_id, object.leading_time_option&.id)
      object.poll_time_options.includes(:invitation, :proposed_by, poll_time_votes: :poll_voter)
    end

    def place_options
      reveal_results
      context.scoped_set!(:poll_leading_place_id, object.leading_place_option&.id)
      context.scoped_set!(:poll_place_option_count, object.poll_place_options.size)
      object.poll_place_options.includes(:invitation, :proposed_by, poll_place_votes: :poll_voter)
    end

    def my_ballot(voter_token: nil)
      user = context[:current_user]
      voter = object.poll_voters.find_by(user: user) if user
      voter || (object.poll_voters.find_by(device_token: voter_token, user: nil) if voter_token.present?)
    end

    private

    # Hidden results are withheld here on the server, not just hidden by the client (#346).
    def reveal_results
      viewer = context[:current_user]
      host = !viewer.nil? && object.editable_by?(viewer)
      context.scoped_set!(:poll_results_visible, host || !object.hide_results_until_closed || !object.voting_open?)
    end
  end
end
