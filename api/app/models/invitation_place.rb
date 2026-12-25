# typed: true
# frozen_string_literal: true

# The structured place stored in `invitations.place` (jsonb). It comes from the
# host's browser (an OpenStreetMap/Nominatim suggestion they picked), so every
# field is treated as untrusted: unknown keys are dropped, strings are trimmed
# and capped, coordinates must be in range, and links must be http(s). Anything
# that fails becomes nil rather than an error — a place card is a nicety, and a
# bad one must never block saving an invitation.
module InvitationPlace
  extend T::Sig

  STRING_FIELDS = %w[name address category osm_type osm_id phone opening_hours cuisine].freeze
  URL_FIELDS = %w[website image_url].freeze
  MAX_STRING_LENGTH = 300
  OSM_TYPES = %w[node way relation].freeze

  sig { params(raw: T.untyped).returns(T.nilable(T::Hash[String, T.untyped])) }
  def self.normalize(raw)
    return nil if raw.blank?

    attrs = raw.to_h.stringify_keys
    lat = coordinate(attrs["lat"], 90)
    lon = coordinate(attrs["lon"], 180)
    return nil if lat.nil? || lon.nil?

    place = { "lat" => lat, "lon" => lon }
    STRING_FIELDS.each do |key|
      value = attrs[key].to_s.strip.presence
      place[key] = value.truncate(MAX_STRING_LENGTH) if value
    end
    place.delete("osm_type") unless OSM_TYPES.include?(place["osm_type"])
    place.delete("osm_id") unless place["osm_id"].to_s.match?(/\A\d+\z/)
    URL_FIELDS.each do |key|
      url = safe_url(attrs[key])
      place[key] = url if url
    end
    place
  end

  # Only http(s) links, so a stored value can never become a `javascript:` href.
  sig { params(value: T.untyped).returns(T.nilable(String)) }
  def self.safe_url(value)
    string = value.to_s.strip
    return nil if string.blank? || string.length > 2000

    uri = URI.parse(string)
    %w[http https].include?(uri.scheme&.downcase) && uri.host.present? ? string : nil
  rescue URI::InvalidURIError
    nil
  end

  sig { params(value: T.untyped, limit: Integer).returns(T.nilable(Float)) }
  def self.coordinate(value, limit)
    number = T.let(Float(value, exception: false), T.nilable(Float))
    number if number && number.finite? && number.abs <= limit
  end
end
