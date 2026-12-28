# typed: true

# A promotional email to signed-up users, built in the admin dashboard from a
# list of blocks and sent in small batches by DispatchEmailCampaignsJob.
#
# A draft may be half finished, so saving only checks that the blocks are well
# formed. #problems says what still has to be filled in before it can be sent.
class EmailCampaign < ApplicationRecord
  # Block type => the keys it can carry, and which of those it needs to be sent.
  BLOCK_TYPES = {
    "heading" => { keys: %w[text], required: %w[text] },
    "text" => { keys: %w[text], required: %w[text] },
    "image" => { keys: %w[url alt href], required: %w[url] },
    "button" => { keys: %w[label url], required: %w[label url] },
    "promo_code" => { keys: %w[code caption], required: %w[code] },
    "video" => { keys: %w[thumbnail_url url], required: %w[thumbnail_url url] },
    "divider" => { keys: %w[], required: %w[] }
  }.freeze
  URL_KEYS = %w[url href thumbnail_url].freeze
  URL_FORMAT = %r{\Ahttps?://[^\s]+\z}i
  MAX_BLOCKS = 40

  DRAFT = "draft"
  SCHEDULED = "scheduled"
  SENDING = "sending"
  SENT = "sent"
  # Stopped after some of it had already gone out.
  CANCELED = "canceled"
  STATUSES = [ DRAFT, SCHEDULED, SENDING, SENT, CANCELED ].freeze

  belongs_to :created_by_admin, class_name: "Admin"
  has_many :deliveries, class_name: "EmailCampaignDelivery", dependent: :delete_all
  has_many_attached :images

  validates :name, presence: true
  validates :status, inclusion: { in: STATUSES }
  validate :blocks_are_well_formed

  def draft? = status == DRAFT

  # What stops this campaign from being sent, as sentences for the admin.
  def problems
    found = []
    found << "Add a subject" if subject.blank?
    found << "Add at least one block" if blocks.blank?

    Array(blocks).each_with_index do |block, index|
      type = block["type"]
      label = "Block #{index + 1} (#{type.to_s.tr('_', ' ')})"
      missing = BLOCK_TYPES.fetch(type, { required: [] })[:required].select { |key| block[key].blank? }
      found << "#{label} needs #{missing.join(' and ').tr('_', ' ')}" if missing.any?
      found.concat(promo_code_problems(block["code"], label)) if type == "promo_code" && block["code"].present?
    end

    found
  end

  private

  # Every recipient gets the same code, so it has to be a general one that works.
  def promo_code_problems(code, label)
    promo = PromoCode.find_by(code: code.downcase.strip)
    return [ "#{label}: there is no promo code #{code}" ] unless promo
    return [ "#{label}: #{code} belongs to one user" ] if promo.user_id
    return [ "#{label}: #{code} is #{promo.status.tr('_', ' ')}" ] unless promo.status == "active"

    []
  end

  def blocks_are_well_formed
    return errors.add(:blocks, "must be a list") unless blocks.is_a?(Array)
    return errors.add(:blocks, "can have at most #{MAX_BLOCKS}") if blocks.size > MAX_BLOCKS

    blocks.each_with_index do |block, index|
      spec = block.is_a?(Hash) && BLOCK_TYPES[block["type"]]
      next errors.add(:blocks, "#{index + 1} is not a known kind of block") unless spec

      extra = block.keys - spec[:keys] - [ "type" ]
      errors.add(:blocks, "#{index + 1} has unknown fields: #{extra.join(', ')}") if extra.any?
      errors.add(:blocks, "#{index + 1} must hold only text") unless block.values.all?(String)

      URL_KEYS.each do |key|
        next if block[key].blank? || block[key].to_s.match?(URL_FORMAT)

        errors.add(:blocks, "#{index + 1}: links must start with http:// or https://")
      end
    end
  end
end
