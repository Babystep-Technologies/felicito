require "rails_helper"

RSpec.describe InvitationPlace do
  let(:raw) do
    {
      name: "HIDE+SEEK", category: "restaurant", lat: 41.884, lon: -87.648,
      osm_type: "node", osm_id: "123456", website: "https://hideseek.example.com",
      phone: "+1 312 555 0100", opening_hours: "Mo-Su 10:00-22:00", cuisine: "american"
    }
  end

  describe ".normalize" do
    it "keeps known fields with string keys" do
      expect(described_class.normalize(raw)).to include(
        "name" => "HIDE+SEEK", "category" => "restaurant", "lat" => 41.884, "lon" => -87.648,
        "osm_type" => "node", "osm_id" => "123456", "website" => "https://hideseek.example.com"
      )
    end

    it "returns nil for blank input or missing/out-of-range coordinates" do
      expect(described_class.normalize(nil)).to be_nil
      expect(described_class.normalize(raw.merge(lat: nil))).to be_nil
      expect(described_class.normalize(raw.merge(lat: 91))).to be_nil
      expect(described_class.normalize(raw.merge(lon: "abc"))).to be_nil
    end

    it "drops unknown keys, non-http links, and malformed OSM ids" do
      place = described_class.normalize(
        raw.merge(evil: "x", website: "javascript:alert(1)", osm_type: "bogus", osm_id: "12a")
      )
      expect(place.keys).not_to include("evil", "website", "osm_type", "osm_id")
    end

    it "caps long strings" do
      place = described_class.normalize(raw.merge(name: "a" * 1000))
      expect(place["name"].length).to eq(InvitationPlace::MAX_STRING_LENGTH)
    end
  end
end
