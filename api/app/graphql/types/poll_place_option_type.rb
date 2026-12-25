# typed: true
# frozen_string_literal: true

module Types
  class PollPlaceOptionType < Types::BaseObject
    field :id, ID, null: false
    field :place, Types::InvitationPlaceType, null: false
    field :suggested_by, String, null: true, description: "Null for the host's own options."
    field :votes, [ Types::PollVoteType ], null: false, description: "Empty while results are hidden from the viewer."

    def suggested_by = object.proposed_by&.name

    def votes
      context[:poll_results_visible] ? object.poll_place_votes : []
    end
  end
end
