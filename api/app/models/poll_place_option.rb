# typed: true
# frozen_string_literal: true

class PollPlaceOption < ApplicationRecord
  belongs_to :invitation
  belongs_to :proposed_by, class_name: "User", optional: true
  has_many :poll_place_votes, dependent: :delete_all

  validates :place, presence: true

  # Browser-supplied, so normalized the same way as Invitation#place.
  def place=(value)
    normalized = InvitationPlace.normalize(value)
    normalized&.delete("image_url")
    super(normalized)
  end
end
