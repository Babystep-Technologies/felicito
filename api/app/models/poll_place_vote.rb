# typed: true
# frozen_string_literal: true

class PollPlaceVote < ApplicationRecord
  belongs_to :poll_voter
  belongs_to :poll_place_option

  validates :rank, numericality: { only_integer: true, greater_than: 0 }, uniqueness: { scope: :poll_voter_id }
  validates :poll_place_option_id, uniqueness: { scope: :poll_voter_id }
end
