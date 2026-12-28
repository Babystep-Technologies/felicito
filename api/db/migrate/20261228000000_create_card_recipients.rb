# Who a card was actually sent to, so it can show on that person's dashboard.
class CreateCardRecipients < ActiveRecord::Migration[8.1]
  def change
    create_table :card_recipients do |t|
      t.references :card, null: false, foreign_key: true, index: false
      t.string :email, null: false
      t.timestamps
    end
    add_index :card_recipients, [ :card_id, :email ], unique: true
    add_index :card_recipients, :email

    # Scheduled sends that have already gone out are the only earlier ones we know about.
    reversible do |dir|
      dir.up do
        execute <<~SQL.squish
          INSERT INTO card_recipients (card_id, email, created_at, updated_at)
          SELECT id, lower(trim(deliver_to_email)), deliver_at, deliver_at FROM cards
          WHERE deliver_to_email IS NOT NULL AND deliver_at <= (now() AT TIME ZONE 'utc')
        SQL
      end
    end
  end
end
