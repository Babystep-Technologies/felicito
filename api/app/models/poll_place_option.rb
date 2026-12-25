# typed: true
# frozen_string_literal: true

class PollPlaceOption < ApplicationRecord
  belongs_to :invitation
  belongs_to :proposed_by, class_name: "User", optional: true
  has_many :poll_place_votes, dependent: :delete_all

  validates :place, presence: true

  # Borda count: first of N places earns N-1 points; a place left unranked earns none.
  def points(option_count) = poll_place_votes.sum { |vote| [ option_count - vote.rank, 0 ].max }
  def first_choice_count = poll_place_votes.count { |vote| vote.rank == 1 }

  # Browser-supplied, so normalized the same way as Invitation#place.
  def place=(value)
    normalized = InvitationPlace.normalize(value)
    normalized&.delete("image_url")
    super(normalized)
  end
end
