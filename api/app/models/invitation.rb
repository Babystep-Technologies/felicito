# typed: true

class Invitation < ApplicationRecord
  include OrganizationScoped
  include AdminListable

  belongs_to :user
  has_many :rsvps, dependent: :destroy
  # One of the owner's registries (#250), linked so guests can find it from the invitation. A
  # registry is its own product; the invitation only points at it.
  belongs_to :registry, class_name: "WishList", optional: true

  has_one_attached :cover_image

  STATES = %w[polling confirmed].freeze
  MIN_POLL_OPTIONS = 2
  MAX_POLL_OPTIONS = 30

  has_many :poll_time_options, -> { order(:starts_at) }, dependent: :destroy
  has_many :poll_place_options, -> { order(:id) }, dependent: :destroy
  has_many :poll_voters, -> { order(:id) }, dependent: :destroy
  has_many :poll_comments, dependent: :destroy

  validates :state, inclusion: { in: STATES }
  validates :slot_duration_minutes, numericality: { only_integer: true, in: 15..1440 }

  def polling? = state == "polling"
  def poll? = time_poll || place_poll
  # True while guests are still choosing the time, so there is no date to require or show.
  def awaiting_time? = polling? && time_poll

  # The option the host is offered first. Ties go to more Yes votes, then the earlier option.
  def leading_time_option
    poll_time_options.max_by { |option| [ option.score, option.yes_count, -option.starts_at.to_i ] }
  end

  # Ties go to more first choices, then the earlier option.
  def leading_place_option
    count = poll_place_options.size
    poll_place_options.max_by { |option| [ option.points(count), option.first_choice_count, -option.id.to_i ] }
  end

  # A poll's start time as the date and HH:MM in the event's own timezone.
  def local_date_and_time(starts_at)
    local = starts_at.in_time_zone(ActiveSupport::TimeZone[event_timezone.to_s] || "UTC")
    [ local.to_date, local.strftime("%H:%M") ]
  end

  # The host confirms time and place separately; each polled part stays open until then.
  def time_to_confirm? = polling? && time_poll && event_date.nil?
  def place_to_confirm? = polling? && place_poll && location.blank?
  def time_confirmed? = time_poll && event_date.present?
  def place_confirmed? = place_poll && location.present?

  after_commit :schedule_poll_close, if: :saved_change_to_voting_deadline?

  def voting_open?
    deadline = voting_deadline
    polling? && closed_at.nil? && (deadline.nil? || deadline.future?)
  end

  validates :title, presence: true

  # One reminder to the guest list per day, so a host can't use it to spam (#319).
  REMINDER_INTERVAL = 24.hours
  REMINDER_AUDIENCES = {
    "going" => %w[going],
    "maybe" => %w[maybe],
    "going_and_maybe" => %w[going maybe]
  }.freeze
  REMINDER_NOTE_MAX_LENGTH = 500

  # When the next reminder may go out, or nil if one can go now.
  def next_reminder_at
    sent_at = reminder_sent_at
    return nil if sent_at.nil?

    due = sent_at + REMINDER_INTERVAL
    due > Time.current ? due : nil
  end

  def past?(today = Date.current)
    date = event_date
    !date.nil? && date < today
  end
  validates :event_date, presence: true, unless: :awaiting_time?
  validates :event_time, presence: true, unless: :awaiting_time?
  validates :external_id, presence: true, uniqueness: true
  validates :slug, uniqueness: true, allow_nil: true,
    format: { with: /\A[a-z0-9]+(?:-[a-z0-9]+)*\z/, message: "must be lowercase letters, numbers, and hyphens only" },
    length: { minimum: 3, maximum: 100 },
    if: :slug_present?

  before_validation :normalize_slug

  # Validate event_time format (HH:MM)
  validate :event_time_format

  # Deleted (archived) invitations are hidden everywhere, the way archived cards
  # are. Written by Mutations::DeleteInvitation and
  # Mutations::UpdateInvitationByAdmin, which can also restore one.
  default_scope { where(deleted_at: nil) }

  def delete!; update!(deleted_at: Time.current); end
  def restore!; update!(deleted_at: nil); end
  def flag!; update!(flagged_at: Time.current); end
  def unflag!; update!(flagged_at: nil); end
  def lock!; update!(locked_at: Time.current); end
  def unlock!; update!(locked_at: nil); end

  def deleted; deleted_at.present?; end
  def flagged; flagged_at.present?; end
  def locked; locked_at.present?; end

  # Admin list configuration; the implementation is AdminListable. No `kind`
  # here — an invitation is one product — and no message-count sort, because
  # what an invitation accumulates is RSVPs.
  def self.admin_filters
    %w[organization_id]
  end

  def self.admin_sorts
    super.merge(
      "event_date" => "invitations.event_date",
      "rsvp_count" => "(SELECT COUNT(*) FROM rsvps WHERE rsvps.invitation_id = invitations.id)"
    )
  end

  # The structured place behind `location`. Normalized on
  # write, since it comes from the host's browser — see InvitationPlace. The
  # venue image is server-fetched: a client value is ignored, and re-saving the
  # same venue keeps the one already found instead of fetching it again.
  def place=(value)
    normalized = InvitationPlace.normalize(value)
    normalized&.delete("image_url")
    previous = place
    if normalized && previous.is_a?(Hash) && previous["image_url"].present? &&
        previous["website"].present? && previous["website"] == normalized["website"]
      normalized["image_url"] = previous["image_url"]
    end
    super(normalized)
  end

  after_commit :fetch_place_image, if: :saved_change_to_place?

  def self.admin_preloads
    [ :user, :organization ]
  end

  def cover_image_url
    return nil unless cover_image.attached?

    Rails.application.routes.url_helpers.rails_blob_url(cover_image, only_path: false)
  end

  private

  def schedule_poll_close
    deadline = voting_deadline
    ClosePollJob.set(wait_until: deadline).perform_later(id) if polling? && deadline
  end

  def fetch_place_image
    website = place.is_a?(Hash) ? place["website"] : nil
    return if website.blank? || place["image_url"].present?

    FetchInvitationPlaceImageJob.perform_later(id, website)
  end

  def slug_present?
    slug.present?
  end

  def normalize_slug
    return if slug.blank?
    self.slug = T.must(slug).downcase.strip.gsub(/\s+/, "-").gsub(/[^a-z0-9-]/, "")
  end

  def event_time_format
    return if event_time.blank?

    unless T.must(event_time).match?(/\A([01]\d|2[0-3]):([0-5]\d)\z/)
      errors.add(:event_time, "must be in HH:MM format (e.g., 14:00)")
    end
  end
end
