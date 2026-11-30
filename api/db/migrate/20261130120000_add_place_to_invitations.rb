# frozen_string_literal: true

# The structured place behind an invitation's free-text `location`, captured when
# the host picks an OpenStreetMap suggestion: its name, coordinates, and public
# details (website, phone, hours), plus a venue image fetched from its website.
# Null for a typed-in address, which still renders as a plain maps link.
class AddPlaceToInvitations < ActiveRecord::Migration[8.1]
  def change
    add_column :invitations, :place, :jsonb
  end
end
