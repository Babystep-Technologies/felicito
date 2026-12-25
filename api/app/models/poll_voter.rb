# typed: true
# frozen_string_literal: true

class PollVoter < ApplicationRecord
  NAME_MAX_LENGTH = 80

  belongs_to :invitation
  belongs_to :user, optional: true
  has_many :poll_time_votes, dependent: :delete_all
  has_many :poll_place_votes, dependent: :delete_all

  normalizes :name, with: ->(name) { name.strip }
  normalizes :email, with: ->(email) { email.strip.downcase.presence }

  validates :name, presence: true, length: { maximum: NAME_MAX_LENGTH }
  validates :email, format: { with: URI::MailTo::EMAIL_REGEXP }, allow_nil: true
  validates :user_id, uniqueness: { scope: :invitation_id }, allow_nil: true
  validates :device_token, uniqueness: { scope: :invitation_id }, allow_nil: true
end
