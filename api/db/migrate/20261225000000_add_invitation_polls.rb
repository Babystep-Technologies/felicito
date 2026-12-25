# frozen_string_literal: true

# Guest polling for invitations (#342): a host who doesn't know the time or place yet lets
# guests vote. A polling invitation has no event_date/event_time until the host confirms.
# Existing rows default to "confirmed".
class AddInvitationPolls < ActiveRecord::Migration[8.1]
  def change
    change_table :invitations, bulk: true do |t|
      t.string :state, null: false, default: "confirmed"
      t.boolean :time_poll, null: false, default: false
      t.boolean :place_poll, null: false, default: false
      t.datetime :voting_deadline
      t.boolean :require_login_to_vote, null: false, default: false
      t.boolean :hide_results_until_closed, null: false, default: false
      t.datetime :closed_at
      t.integer :slot_duration_minutes, null: false, default: 120
    end

    create_table :poll_time_options do |t|
      t.references :invitation, null: false, foreign_key: { on_delete: :cascade }
      t.datetime :starts_at, null: false
      t.references :proposed_by, foreign_key: { to_table: :users, on_delete: :nullify }
      t.timestamps
      t.index [ :invitation_id, :starts_at ], unique: true
    end

    create_table :poll_place_options do |t|
      t.references :invitation, null: false, foreign_key: { on_delete: :cascade }
      t.jsonb :place, null: false
      t.references :proposed_by, foreign_key: { to_table: :users, on_delete: :nullify }
      t.timestamps
    end

    # One voter per signed-in user, or per device token for guests.
    create_table :poll_voters do |t|
      t.references :invitation, null: false, foreign_key: { on_delete: :cascade }
      t.references :user, foreign_key: true
      t.string :device_token
      t.string :name, null: false
      t.string :email
      t.timestamps
      t.index [ :invitation_id, :user_id ], unique: true, where: "user_id IS NOT NULL"
      t.index [ :invitation_id, :device_token ], unique: true, where: "device_token IS NOT NULL"
    end

    create_table :poll_time_votes do |t|
      t.references :poll_voter, null: false, foreign_key: { on_delete: :cascade }
      t.references :poll_time_option, null: false, foreign_key: { on_delete: :cascade }
      t.string :response, null: false
      t.timestamps
      t.index [ :poll_voter_id, :poll_time_option_id ], unique: true
    end

    create_table :poll_place_votes do |t|
      t.references :poll_voter, null: false, foreign_key: { on_delete: :cascade }
      t.references :poll_place_option, null: false, foreign_key: { on_delete: :cascade }
      t.integer :rank, null: false
      t.timestamps
      t.index [ :poll_voter_id, :poll_place_option_id ], unique: true
      t.index [ :poll_voter_id, :rank ], unique: true
    end

    # Posting arrives with #347; the table is part of the data model.
    create_table :poll_comments do |t|
      t.references :invitation, null: false, foreign_key: { on_delete: :cascade }
      t.references :user, null: false, foreign_key: true
      t.references :parent, foreign_key: { to_table: :poll_comments, on_delete: :cascade }
      t.text :body, null: false
      t.datetime :deleted_at
      t.timestamps
    end
  end
end
