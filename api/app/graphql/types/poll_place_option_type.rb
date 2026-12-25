# typed: true
# frozen_string_literal: true

module Types
  class PollPlaceOptionType < Types::BaseObject
    field :id, ID, null: false
    field :place, Types::InvitationPlaceType, null: false
    field :suggested_by, String, null: true, description: "Null for the host's own options."
    field :votes, [ Types::PollVoteType ], null: false, description: "Empty while results are hidden from the viewer."

    # Null while results are hidden from the viewer.
    field :points, Integer, null: true
    field :first_choice_count, Integer, null: true
    field :leading, Boolean, null: false
    field :chosen, Boolean, null: false, description: "The place the host confirmed."

    def points = (object.points(context[:poll_place_option_count]) if context[:poll_results_visible])
    def first_choice_count = (object.first_choice_count if context[:poll_results_visible])
    def leading = context[:poll_results_visible] && object.id == context[:poll_leading_place_id]
    def chosen = !object.invitation.polling? && object.invitation.place == object.place

    def suggested_by = object.proposed_by&.name

    def votes
      context[:poll_results_visible] ? object.poll_place_votes : []
    end
  end
end
