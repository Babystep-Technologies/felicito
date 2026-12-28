# typed: true
# frozen_string_literal: true

# An address a card was sent to. Recorded at send time, never before, so a card stays a
# surprise until its sender shares it.
class CardRecipient < ApplicationRecord
  belongs_to :card

  normalizes :email, with: ->(email) { email.strip.downcase }

  validates :email, format: { with: URI::MailTo::EMAIL_REGEXP }, uniqueness: { scope: :card_id }

  def self.record(card, email)
    create_or_find_by(card: card, email: email.strip.downcase)
  end
end
