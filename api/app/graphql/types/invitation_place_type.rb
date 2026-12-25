# typed: true
# frozen_string_literal: true

module Types
  # The place behind an invitation's location (see InvitationPlace): enough for a
  # guest-facing place card with a map, links, and a venue image.
  class InvitationPlaceType < Types::BaseObject
    field :name, String, null: true
    field :address, String, null: true
    field :category, String, null: true, description: "OpenStreetMap type, e.g. restaurant, park."
    field :lat, Float, null: false
    field :lon, Float, null: false
    field :osm_type, String, null: true
    field :osm_id, String, null: true
    field :website, String, null: true
    field :phone, String, null: true
    field :opening_hours, String, null: true
    field :cuisine, String, null: true
    field :image_url, String, null: true, description: "Fetched from the venue's website; never client-supplied."

    def name = object["name"]
    def address = object["address"]
    def category = object["category"]
    def lat = object["lat"]
    def lon = object["lon"]
    def osm_type = object["osm_type"]
    def osm_id = object["osm_id"]
    def website = object["website"]
    def phone = object["phone"]
    def opening_hours = object["opening_hours"]
    def cuisine = object["cuisine"]
    def image_url = object["image_url"]
  end
end
