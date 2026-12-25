# typed: true
# frozen_string_literal: true

module Types
  # A place the host picked from the location suggestions. Normalized by
  # InvitationPlace before it is stored. No image_url: the server fetches that.
  class InvitationPlaceInputType < Types::BaseInputObject
    argument :name, String, required: false
    argument :address, String, required: false
    argument :category, String, required: false
    argument :lat, Float, required: true
    argument :lon, Float, required: true
    argument :osm_type, String, required: false
    argument :osm_id, String, required: false
    argument :website, String, required: false
    argument :phone, String, required: false
    argument :opening_hours, String, required: false
    argument :cuisine, String, required: false
  end
end
