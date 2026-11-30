# frozen_string_literal: true

# The invitation opening screen (an animated intro guests clicked through before
# seeing the invitation) was removed; guests now land on the invitation directly.
class RemoveOpeningMessageFromInvitations < ActiveRecord::Migration[8.1]
  def change
    remove_column :invitations, :opening_message, :string
    remove_column :invitations, :opening_message_config, :jsonb
  end
end
