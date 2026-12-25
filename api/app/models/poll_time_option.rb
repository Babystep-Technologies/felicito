# typed: true
# frozen_string_literal: true

class PollTimeOption < ApplicationRecord
  belongs_to :invitation
  belongs_to :proposed_by, class_name: "User", optional: true
  has_many :poll_time_votes, dependent: :delete_all

  validates :starts_at, presence: true, uniqueness: { scope: :invitation_id }
end
