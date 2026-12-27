# typed: true
# frozen_string_literal: true

module Types
  class PollTimeOptionType < Types::BaseObject
    field :id, ID, null: false
    field :starts_at, GraphQL::Types::ISO8601DateTime, null: false
    field :suggested_by, String, null: true, description: "Null for the host's own options."
    field :votes, [ Types::PollVoteType ], null: false, description: "Empty while results are hidden from the viewer."

    # Null while results are hidden from the viewer.
    field :yes_count, Integer, null: true
    field :if_need_be_count, Integer, null: true
    field :score, Float, null: true
    field :leading, Boolean, null: false
    field :chosen, Boolean, null: false, description: "The time the host confirmed."

    def yes_count = (object.yes_count if context[:poll_results_visible])
    def if_need_be_count = (object.if_need_be_count if context[:poll_results_visible])
    def score = (object.score if context[:poll_results_visible])
    def leading = context[:poll_results_visible] && object.id == context[:poll_leading_time_id]

    def chosen
      invitation = object.invitation
      invitation.time_confirmed? && invitation.local_date_and_time(object.starts_at) == [ invitation.event_date, invitation.event_time ]
    end

    def suggested_by = object.proposed_by&.name

    def votes
      context[:poll_results_visible] ? object.poll_time_votes : []
    end
  end
end
