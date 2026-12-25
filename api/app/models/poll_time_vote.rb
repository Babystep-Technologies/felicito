# typed: true
# frozen_string_literal: true

class PollTimeVote < ApplicationRecord
  RESPONSES = %w[yes if_need_be].freeze

  belongs_to :poll_voter
  belongs_to :poll_time_option

  validates :response, inclusion: { in: RESPONSES }
  validates :poll_time_option_id, uniqueness: { scope: :poll_voter_id }
end
