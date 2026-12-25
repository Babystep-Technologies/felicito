# typed: true
# frozen_string_literal: true

class PollTimeOption < ApplicationRecord
  belongs_to :invitation
  belongs_to :proposed_by, class_name: "User", optional: true
  has_many :poll_time_votes, dependent: :delete_all

  validates :starts_at, presence: true, uniqueness: { scope: :invitation_id }

  def yes_count = poll_time_votes.count { |vote| vote.response == "yes" }
  def if_need_be_count = poll_time_votes.count { |vote| vote.response == "if_need_be" }
  # Yes counts 1, "if need be" counts half.
  def score = yes_count + (if_need_be_count * 0.5)
end
