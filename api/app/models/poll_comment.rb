# typed: true
# frozen_string_literal: true

class PollComment < ApplicationRecord
  BODY_MAX_LENGTH = 1000

  belongs_to :invitation
  belongs_to :user
  belongs_to :parent, class_name: "PollComment", optional: true

  validates :body, presence: true, length: { maximum: BODY_MAX_LENGTH }
  validate :one_level_of_replies

  private

  def one_level_of_replies
    reply_to = parent
    return if reply_to.nil?

    errors.add(:parent, "cannot be a reply") if reply_to.parent_id
    errors.add(:parent, "belongs to another invitation") if reply_to.invitation_id != invitation_id
  end
end
