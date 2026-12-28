class CreateEmailCampaigns < ActiveRecord::Migration[8.0]
  def change
    create_table :email_campaigns do |t|
      t.string :name, null: false
      t.string :subject, null: false, default: ""
      t.string :preview_text, null: false, default: ""
      t.jsonb :blocks, null: false, default: []
      t.string :status, null: false, default: "draft"
      t.datetime :scheduled_at
      t.datetime :sent_at
      t.references :created_by_admin, null: false, foreign_key: { to_table: :admins }
      t.timestamps
    end
    add_index :email_campaigns, [ :status, :scheduled_at ]

    create_table :email_campaign_deliveries do |t|
      t.references :email_campaign, null: false, foreign_key: true, index: false
      t.references :user, null: false, foreign_key: true
      t.string :status, null: false, default: "pending"
      t.datetime :sent_at
      t.string :error
      t.timestamps
    end
    add_index :email_campaign_deliveries, [ :email_campaign_id, :user_id ], unique: true
    add_index :email_campaign_deliveries, [ :status, :updated_at ]

    add_column :users, :marketing_unsubscribed_at, :datetime
  end
end
