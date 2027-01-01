# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_12_29_000000) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "action_mailbox_inbound_emails", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "message_checksum", null: false
    t.string "message_id", null: false
    t.integer "status", default: 0, null: false
    t.datetime "updated_at", null: false
    t.index ["message_id", "message_checksum"], name: "index_action_mailbox_inbound_emails_uniqueness", unique: true
  end

  create_table "active_storage_attachments", force: :cascade do |t|
    t.bigint "blob_id", null: false
    t.datetime "created_at", null: false
    t.string "name", null: false
    t.bigint "record_id", null: false
    t.string "record_type", null: false
    t.index ["blob_id"], name: "index_active_storage_attachments_on_blob_id"
    t.index ["record_type", "record_id", "name", "blob_id"], name: "index_active_storage_attachments_uniqueness", unique: true
  end

  create_table "active_storage_blobs", force: :cascade do |t|
    t.bigint "byte_size", null: false
    t.string "checksum"
    t.string "content_type"
    t.datetime "created_at", null: false
    t.string "filename", null: false
    t.string "key", null: false
    t.text "metadata"
    t.string "service_name", null: false
    t.index ["key"], name: "index_active_storage_blobs_on_key", unique: true
  end

  create_table "active_storage_variant_records", force: :cascade do |t|
    t.bigint "blob_id", null: false
    t.string "variation_digest", null: false
    t.index ["blob_id", "variation_digest"], name: "index_active_storage_variant_records_uniqueness", unique: true
  end

  create_table "admins", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "email"
    t.string "google_uid"
    t.string "name"
    t.datetime "updated_at", null: false
  end

  create_table "annual_goals", force: :cascade do |t|
    t.integer "cards_and_invitations_target", null: false
    t.datetime "created_at", null: false
    t.integer "dau_target", null: false
    t.datetime "updated_at", null: false
    t.integer "year", null: false
    t.index ["year"], name: "index_annual_goals_on_year", unique: true
  end

  create_table "application_settings", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.jsonb "settings", default: {}, null: false
    t.datetime "updated_at", null: false
  end

  create_table "card_recipients", force: :cascade do |t|
    t.bigint "card_id", null: false
    t.datetime "created_at", null: false
    t.string "email", null: false
    t.datetime "updated_at", null: false
    t.index ["card_id", "email"], name: "index_card_recipients_on_card_id_and_email", unique: true
    t.index ["email"], name: "index_card_recipients_on_email"
  end

  create_table "card_styles", force: :cascade do |t|
    t.bigint "card_id", null: false
    t.datetime "created_at", null: false
    t.bigint "style_id", null: false
    t.datetime "updated_at", null: false
    t.index ["card_id"], name: "index_card_styles_on_card_id"
    t.index ["style_id"], name: "index_card_styles_on_style_id"
  end

  create_table "cards", force: :cascade do |t|
    t.text "contributor_prompt"
    t.datetime "created_at", null: false
    t.datetime "deleted_at"
    t.datetime "deliver_at"
    t.string "deliver_to_email"
    t.string "external_id", null: false
    t.datetime "flagged_at"
    t.string "kind", default: "group", null: false
    t.datetime "locked_at"
    t.integer "max_messages", default: 20, null: false
    t.string "occasion"
    t.bigint "organization_id"
    t.jsonb "recipients", default: [], null: false
    t.boolean "require_login_to_contribute", default: false, null: false
    t.string "slug"
    t.bigint "source_occasion_id"
    t.string "title"
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.bigint "wish_list_id"
    t.index ["created_at"], name: "index_cards_on_created_at"
    t.index ["deleted_at"], name: "index_cards_on_deleted_at"
    t.index ["external_id"], name: "index_cards_on_external_id", unique: true
    t.index ["organization_id"], name: "index_cards_on_organization_id"
    t.index ["slug"], name: "index_cards_on_slug", unique: true, where: "(slug IS NOT NULL)"
    t.index ["source_occasion_id"], name: "index_cards_on_source_occasion_id"
    t.index ["user_id", "created_at"], name: "index_cards_on_user_id_and_created_at"
    t.index ["user_id"], name: "index_cards_on_user_id"
    t.index ["wish_list_id"], name: "index_cards_on_wish_list_id"
  end

  create_table "contact_list_memberships", force: :cascade do |t|
    t.bigint "contact_id", null: false
    t.bigint "contact_list_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["contact_id"], name: "index_contact_list_memberships_on_contact_id"
    t.index ["contact_list_id", "contact_id"], name: "idx_on_contact_list_id_contact_id_4784adb2b8", unique: true
    t.index ["contact_list_id"], name: "index_contact_list_memberships_on_contact_list_id"
  end

  create_table "contact_lists", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "name", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["user_id", "name"], name: "index_contact_lists_on_user_id_and_name", unique: true
    t.index ["user_id"], name: "index_contact_lists_on_user_id"
  end

  create_table "contacts", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "email"
    t.string "name", null: false
    t.text "notes"
    t.string "phone"
    t.string "relationship"
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["user_id"], name: "index_contacts_on_user_id"
  end

  create_table "credits", force: :cascade do |t|
    t.integer "amount"
    t.datetime "created_at", null: false
    t.jsonb "events"
    t.string "reason"
    t.string "stripe_session_id"
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["created_at"], name: "index_credits_on_created_at"
    t.index ["stripe_session_id"], name: "index_credits_on_stripe_session_id"
    t.index ["user_id"], name: "index_credits_on_user_id"
  end

  create_table "email_campaign_deliveries", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.bigint "email_campaign_id", null: false
    t.string "error"
    t.datetime "sent_at"
    t.string "status", default: "pending", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["email_campaign_id", "user_id"], name: "idx_on_email_campaign_id_user_id_7301bd60e6", unique: true
    t.index ["status", "updated_at"], name: "index_email_campaign_deliveries_on_status_and_updated_at"
    t.index ["user_id"], name: "index_email_campaign_deliveries_on_user_id"
  end

  create_table "email_campaigns", force: :cascade do |t|
    t.jsonb "blocks", default: [], null: false
    t.datetime "created_at", null: false
    t.bigint "created_by_admin_id", null: false
    t.string "name", null: false
    t.string "preview_text", default: "", null: false
    t.datetime "scheduled_at"
    t.datetime "sent_at"
    t.string "status", default: "draft", null: false
    t.string "subject", default: "", null: false
    t.datetime "updated_at", null: false
    t.index ["created_by_admin_id"], name: "index_email_campaigns_on_created_by_admin_id"
    t.index ["status", "scheduled_at"], name: "index_email_campaigns_on_status_and_scheduled_at"
  end

  create_table "good_job_batches", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.integer "callback_priority"
    t.text "callback_queue_name"
    t.datetime "created_at", null: false
    t.text "description"
    t.datetime "discarded_at"
    t.datetime "enqueued_at"
    t.datetime "finished_at"
    t.datetime "jobs_finished_at"
    t.text "on_discard"
    t.text "on_finish"
    t.text "on_success"
    t.jsonb "serialized_properties"
    t.datetime "updated_at", null: false
  end

  create_table "good_job_executions", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "active_job_id", null: false
    t.datetime "created_at", null: false
    t.interval "duration"
    t.text "error"
    t.text "error_backtrace", array: true
    t.integer "error_event", limit: 2
    t.datetime "finished_at"
    t.text "job_class"
    t.uuid "process_id"
    t.text "queue_name"
    t.datetime "scheduled_at"
    t.jsonb "serialized_params"
    t.datetime "updated_at", null: false
    t.index ["active_job_id", "created_at"], name: "index_good_job_executions_on_active_job_id_and_created_at"
    t.index ["process_id", "created_at"], name: "index_good_job_executions_on_process_id_and_created_at"
  end

  create_table "good_job_processes", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.integer "lock_type", limit: 2
    t.jsonb "state"
    t.datetime "updated_at", null: false
  end

  create_table "good_job_settings", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.datetime "created_at", null: false
    t.text "key"
    t.datetime "updated_at", null: false
    t.jsonb "value"
    t.index ["key"], name: "index_good_job_settings_on_key", unique: true
  end

  create_table "good_jobs", id: :uuid, default: -> { "gen_random_uuid()" }, force: :cascade do |t|
    t.uuid "active_job_id"
    t.uuid "batch_callback_id"
    t.uuid "batch_id"
    t.text "concurrency_key"
    t.datetime "created_at", null: false
    t.datetime "cron_at"
    t.text "cron_key"
    t.text "error"
    t.integer "error_event", limit: 2
    t.integer "executions_count"
    t.datetime "finished_at"
    t.boolean "is_discrete"
    t.text "job_class"
    t.text "labels", array: true
    t.integer "lock_type", limit: 2
    t.datetime "locked_at"
    t.uuid "locked_by_id"
    t.datetime "performed_at"
    t.integer "priority"
    t.text "queue_name"
    t.uuid "retried_good_job_id"
    t.datetime "scheduled_at"
    t.jsonb "serialized_params"
    t.datetime "updated_at", null: false
    t.index ["active_job_id", "created_at"], name: "index_good_jobs_on_active_job_id_and_created_at"
    t.index ["batch_callback_id"], name: "index_good_jobs_on_batch_callback_id", where: "(batch_callback_id IS NOT NULL)"
    t.index ["batch_id"], name: "index_good_jobs_on_batch_id", where: "(batch_id IS NOT NULL)"
    t.index ["concurrency_key", "created_at"], name: "index_good_jobs_on_concurrency_key_and_created_at"
    t.index ["concurrency_key"], name: "index_good_jobs_on_concurrency_key_when_unfinished", where: "(finished_at IS NULL)"
    t.index ["created_at"], name: "index_good_jobs_on_created_at"
    t.index ["cron_key", "created_at"], name: "index_good_jobs_on_cron_key_and_created_at_cond", where: "(cron_key IS NOT NULL)"
    t.index ["cron_key", "cron_at"], name: "index_good_jobs_on_cron_key_and_cron_at_cond", unique: true, where: "(cron_key IS NOT NULL)"
    t.index ["finished_at"], name: "index_good_jobs_jobs_on_finished_at_only", where: "(finished_at IS NOT NULL)"
    t.index ["finished_at"], name: "index_good_jobs_on_discarded", order: :desc, where: "((finished_at IS NOT NULL) AND (error IS NOT NULL))"
    t.index ["id"], name: "index_good_jobs_on_unfinished_or_errored", where: "((finished_at IS NULL) OR (error IS NOT NULL))"
    t.index ["job_class"], name: "index_good_jobs_on_job_class"
    t.index ["labels"], name: "index_good_jobs_on_labels", where: "(labels IS NOT NULL)", using: :gin
    t.index ["locked_by_id"], name: "index_good_jobs_on_locked_by_id", where: "(locked_by_id IS NOT NULL)"
    t.index ["priority", "created_at"], name: "index_good_job_jobs_for_candidate_lookup", where: "(finished_at IS NULL)"
    t.index ["priority", "created_at"], name: "index_good_jobs_jobs_on_priority_created_at_when_unfinished", order: { priority: "DESC NULLS LAST" }, where: "(finished_at IS NULL)"
    t.index ["priority", "scheduled_at", "id"], name: "index_good_jobs_for_candidate_dequeue_unlocked", where: "((finished_at IS NULL) AND (locked_by_id IS NULL))"
    t.index ["priority", "scheduled_at", "id"], name: "index_good_jobs_on_priority_scheduled_at_unfinished", where: "(finished_at IS NULL)"
    t.index ["priority", "scheduled_at"], name: "index_good_jobs_on_priority_scheduled_at_unfinished_unlocked", where: "((finished_at IS NULL) AND (locked_by_id IS NULL))"
    t.index ["queue_name", "scheduled_at", "id"], name: "index_good_jobs_on_queue_name_priority_scheduled_at_unfinished", where: "(finished_at IS NULL)"
    t.index ["queue_name", "scheduled_at"], name: "index_good_jobs_on_queue_name_and_scheduled_at", where: "(finished_at IS NULL)"
    t.index ["queue_name"], name: "index_good_jobs_on_queue_name"
    t.index ["scheduled_at", "queue_name"], name: "index_good_jobs_on_scheduled_at_and_queue_name"
    t.index ["scheduled_at"], name: "index_good_jobs_on_scheduled_at", where: "(finished_at IS NULL)"
  end

  create_table "guest_messages", force: :cascade do |t|
    t.bigint "card_id", null: false
    t.datetime "created_at", null: false
    t.datetime "deleted_at"
    t.jsonb "details", default: {}
    t.datetime "flagged_at"
    t.string "name"
    t.text "text"
    t.string "title"
    t.datetime "updated_at", null: false
    t.index ["card_id"], name: "index_guest_messages_on_card_id"
    t.index ["deleted_at"], name: "index_guest_messages_on_deleted_at"
  end

  create_table "invitations", force: :cascade do |t|
    t.boolean "allow_plus_one"
    t.string "attire"
    t.datetime "closed_at"
    t.datetime "created_at", null: false
    t.text "custom_instructions"
    t.datetime "deleted_at"
    t.text "description"
    t.date "event_date"
    t.string "event_time"
    t.string "event_timezone"
    t.string "external_id"
    t.datetime "flagged_at"
    t.boolean "hide_results_until_closed", default: false, null: false
    t.string "location"
    t.datetime "locked_at"
    t.integer "max_additional_guests", default: 1
    t.bigint "organization_id"
    t.jsonb "place"
    t.boolean "place_poll", default: false, null: false
    t.bigint "registry_id"
    t.datetime "reminder_sent_at"
    t.boolean "require_login_to_vote", default: false, null: false
    t.date "rsvp_deadline"
    t.integer "slot_duration_minutes", default: 120, null: false
    t.string "slug"
    t.string "state", default: "confirmed", null: false
    t.boolean "time_poll", default: false, null: false
    t.string "title"
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.datetime "voting_deadline"
    t.jsonb "wish_list_items"
    t.index ["created_at"], name: "index_invitations_on_created_at"
    t.index ["deleted_at"], name: "index_invitations_on_deleted_at"
    t.index ["external_id"], name: "index_invitations_on_external_id", unique: true
    t.index ["organization_id"], name: "index_invitations_on_organization_id"
    t.index ["registry_id"], name: "index_invitations_on_registry_id"
    t.index ["slug"], name: "index_invitations_on_slug", unique: true, where: "(slug IS NOT NULL)"
    t.index ["user_id", "created_at"], name: "index_invitations_on_user_id_and_created_at"
    t.index ["user_id"], name: "index_invitations_on_user_id"
  end

  create_table "messages", force: :cascade do |t|
    t.bigint "card_id", null: false
    t.datetime "created_at", null: false
    t.datetime "deleted_at"
    t.jsonb "details", default: {}
    t.string "display_name"
    t.datetime "flagged_at"
    t.text "text", null: false
    t.string "title"
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["card_id"], name: "index_messages_on_card_id"
    t.index ["created_at"], name: "index_messages_on_created_at"
    t.index ["deleted_at"], name: "index_messages_on_deleted_at"
    t.index ["user_id"], name: "index_messages_on_user_id"
  end

  create_table "occasions", force: :cascade do |t|
    t.bigint "contact_id", null: false
    t.datetime "created_at", null: false
    t.string "kind", null: false
    t.datetime "last_reminded_at"
    t.date "occurs_on", null: false
    t.boolean "recurring", default: true, null: false
    t.integer "reminder_lead_days", default: 7
    t.datetime "updated_at", null: false
    t.index ["contact_id"], name: "index_occasions_on_contact_id"
    t.index ["occurs_on"], name: "index_occasions_on_occurs_on"
  end

  create_table "one_on_one_flow_starts", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["created_at"], name: "index_one_on_one_flow_starts_on_created_at"
    t.index ["user_id", "created_at"], name: "index_one_on_one_flow_starts_on_user_id_and_created_at"
  end

  create_table "organization_credits", force: :cascade do |t|
    t.integer "amount"
    t.datetime "created_at", null: false
    t.jsonb "events"
    t.bigint "organization_id", null: false
    t.string "reason"
    t.string "stripe_session_id"
    t.datetime "updated_at", null: false
    t.index ["created_at"], name: "index_organization_credits_on_created_at"
    t.index ["organization_id"], name: "index_organization_credits_on_organization_id"
    t.index ["stripe_session_id"], name: "index_organization_credits_on_stripe_session_id"
  end

  create_table "organization_invitations", force: :cascade do |t|
    t.datetime "accepted_at"
    t.datetime "created_at", null: false
    t.string "email", null: false
    t.datetime "expires_at", null: false
    t.bigint "invited_by_id", null: false
    t.bigint "organization_id", null: false
    t.string "role", default: "member", null: false
    t.string "status", default: "pending", null: false
    t.string "token", null: false
    t.datetime "updated_at", null: false
    t.index ["email"], name: "index_organization_invitations_on_email"
    t.index ["invited_by_id"], name: "index_organization_invitations_on_invited_by_id"
    t.index ["organization_id", "email"], name: "index_organization_invitations_on_org_and_pending_email", unique: true, where: "((status)::text = 'pending'::text)"
    t.index ["organization_id"], name: "index_organization_invitations_on_organization_id"
    t.index ["token"], name: "index_organization_invitations_on_token", unique: true
  end

  create_table "organization_memberships", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.bigint "organization_id", null: false
    t.string "role", default: "member", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["organization_id", "role"], name: "index_organization_memberships_on_organization_id_and_role"
    t.index ["organization_id", "user_id"], name: "index_organization_memberships_on_organization_id_and_user_id", unique: true
    t.index ["organization_id"], name: "index_organization_memberships_on_organization_id"
    t.index ["user_id"], name: "index_organization_memberships_on_user_id"
  end

  create_table "organizations", force: :cascade do |t|
    t.string "accent_color"
    t.datetime "created_at", null: false
    t.bigint "created_by_id", null: false
    t.datetime "deleted_at"
    t.text "description"
    t.string "email_footer_text"
    t.string "email_reply_to"
    t.string "name", null: false
    t.string "slug", null: false
    t.datetime "updated_at", null: false
    t.index ["created_at"], name: "index_organizations_on_created_at"
    t.index ["created_by_id"], name: "index_organizations_on_created_by_id"
    t.index ["deleted_at"], name: "index_organizations_on_deleted_at"
    t.index ["slug"], name: "index_organizations_on_slug", unique: true
  end

  create_table "poll_comments", force: :cascade do |t|
    t.text "body", null: false
    t.datetime "created_at", null: false
    t.datetime "deleted_at"
    t.bigint "invitation_id", null: false
    t.bigint "parent_id"
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["invitation_id"], name: "index_poll_comments_on_invitation_id"
    t.index ["parent_id"], name: "index_poll_comments_on_parent_id"
    t.index ["user_id"], name: "index_poll_comments_on_user_id"
  end

  create_table "poll_place_options", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.bigint "invitation_id", null: false
    t.jsonb "place", null: false
    t.bigint "proposed_by_id"
    t.datetime "updated_at", null: false
    t.index ["invitation_id"], name: "index_poll_place_options_on_invitation_id"
    t.index ["proposed_by_id"], name: "index_poll_place_options_on_proposed_by_id"
  end

  create_table "poll_place_votes", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.bigint "poll_place_option_id", null: false
    t.bigint "poll_voter_id", null: false
    t.integer "rank", null: false
    t.datetime "updated_at", null: false
    t.index ["poll_place_option_id"], name: "index_poll_place_votes_on_poll_place_option_id"
    t.index ["poll_voter_id", "poll_place_option_id"], name: "idx_on_poll_voter_id_poll_place_option_id_628437ab17", unique: true
    t.index ["poll_voter_id", "rank"], name: "index_poll_place_votes_on_poll_voter_id_and_rank", unique: true
    t.index ["poll_voter_id"], name: "index_poll_place_votes_on_poll_voter_id"
  end

  create_table "poll_time_options", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.bigint "invitation_id", null: false
    t.bigint "proposed_by_id"
    t.datetime "starts_at", null: false
    t.datetime "updated_at", null: false
    t.index ["invitation_id", "starts_at"], name: "index_poll_time_options_on_invitation_id_and_starts_at", unique: true
    t.index ["invitation_id"], name: "index_poll_time_options_on_invitation_id"
    t.index ["proposed_by_id"], name: "index_poll_time_options_on_proposed_by_id"
  end

  create_table "poll_time_votes", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.bigint "poll_time_option_id", null: false
    t.bigint "poll_voter_id", null: false
    t.string "response", null: false
    t.datetime "updated_at", null: false
    t.index ["poll_time_option_id"], name: "index_poll_time_votes_on_poll_time_option_id"
    t.index ["poll_voter_id", "poll_time_option_id"], name: "index_poll_time_votes_on_poll_voter_id_and_poll_time_option_id", unique: true
    t.index ["poll_voter_id"], name: "index_poll_time_votes_on_poll_voter_id"
  end

  create_table "poll_voters", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "device_token"
    t.string "email"
    t.bigint "invitation_id", null: false
    t.string "name", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id"
    t.index ["invitation_id", "device_token"], name: "index_poll_voters_on_invitation_id_and_device_token", unique: true, where: "(device_token IS NOT NULL)"
    t.index ["invitation_id", "user_id"], name: "index_poll_voters_on_invitation_id_and_user_id", unique: true, where: "(user_id IS NOT NULL)"
    t.index ["invitation_id"], name: "index_poll_voters_on_invitation_id"
    t.index ["user_id"], name: "index_poll_voters_on_user_id"
  end

  create_table "promo_code_redemptions", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.bigint "promo_code_id", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["promo_code_id"], name: "index_promo_code_redemptions_on_promo_code_id"
    t.index ["user_id", "promo_code_id"], name: "index_promo_code_redemptions_on_user_id_and_promo_code_id", unique: true
    t.index ["user_id"], name: "index_promo_code_redemptions_on_user_id"
  end

  create_table "promo_codes", force: :cascade do |t|
    t.string "code"
    t.datetime "created_at", null: false
    t.integer "credit_amount"
    t.datetime "disabled_at"
    t.datetime "expires_at"
    t.integer "times_redeemed"
    t.datetime "updated_at", null: false
    t.integer "usage_limit"
    t.bigint "user_id"
    t.index ["code"], name: "index_promo_codes_on_code", unique: true
    t.index ["created_at"], name: "index_promo_codes_on_created_at"
    t.index ["user_id"], name: "index_promo_codes_on_user_id"
  end

  create_table "rsvps", force: :cascade do |t|
    t.integer "additional_guests_count", default: 0
    t.datetime "created_at", null: false
    t.string "guest_email"
    t.string "guest_name"
    t.bigint "invitation_id", null: false
    t.text "message"
    t.boolean "plus_one"
    t.string "plus_one_name"
    t.string "status"
    t.datetime "updated_at", null: false
    t.bigint "user_id"
    t.index ["created_at"], name: "index_rsvps_on_created_at"
    t.index ["invitation_id"], name: "index_rsvps_on_invitation_id"
    t.index ["status"], name: "index_rsvps_on_status"
    t.index ["user_id"], name: "index_rsvps_on_user_id"
  end

  create_table "style_tags", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.bigint "style_id", null: false
    t.bigint "tag_id", null: false
    t.datetime "updated_at", null: false
    t.index ["style_id"], name: "index_style_tags_on_style_id"
    t.index ["tag_id"], name: "index_style_tags_on_tag_id"
  end

  create_table "styles", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.datetime "deleted_at"
    t.string "kind"
    t.string "name"
    t.bigint "organization_id"
    t.string "source"
    t.datetime "updated_at", null: false
    t.index ["organization_id"], name: "index_styles_on_organization_id"
  end

  create_table "support_ticket_messages", force: :cascade do |t|
    t.bigint "author_id"
    t.string "author_kind", null: false
    t.text "body", null: false
    t.datetime "created_at", null: false
    t.datetime "deleted_at"
    t.string "inbound_email_id"
    t.bigint "support_ticket_id", null: false
    t.datetime "updated_at", null: false
    t.index ["support_ticket_id", "created_at"], name: "idx_on_support_ticket_id_created_at_0d70c2b287"
    t.index ["support_ticket_id"], name: "index_support_ticket_messages_on_support_ticket_id"
  end

  create_table "support_tickets", force: :cascade do |t|
    t.bigint "assigned_admin_id"
    t.string "category", null: false
    t.datetime "created_at", null: false
    t.datetime "deleted_at"
    t.string "external_id", null: false
    t.datetime "last_admin_reply_at"
    t.datetime "last_customer_reply_at"
    t.string "reply_token"
    t.datetime "reply_token_revoked_at"
    t.string "status", null: false
    t.bigint "status_updated_by_admin_id"
    t.string "subject", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["assigned_admin_id"], name: "index_support_tickets_on_assigned_admin_id"
    t.index ["external_id"], name: "index_support_tickets_on_external_id", unique: true
    t.index ["reply_token"], name: "index_support_tickets_on_reply_token", unique: true
    t.index ["status", "last_customer_reply_at"], name: "index_support_tickets_on_status_and_last_customer_reply_at"
    t.index ["status_updated_by_admin_id"], name: "index_support_tickets_on_status_updated_by_admin_id"
    t.index ["user_id", "created_at"], name: "index_support_tickets_on_user_id_and_created_at"
    t.index ["user_id"], name: "index_support_tickets_on_user_id"
  end

  create_table "tags", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "name"
    t.datetime "updated_at", null: false
    t.index ["name"], name: "index_tags_on_name", unique: true
  end

  create_table "user_daily_activities", force: :cascade do |t|
    t.date "activity_date", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["activity_date"], name: "index_user_daily_activities_on_activity_date"
    t.index ["user_id", "activity_date"], name: "index_user_daily_activities_on_user_id_and_activity_date", unique: true
  end

  create_table "users", force: :cascade do |t|
    t.bigint "active_organization_id"
    t.string "confirmation_code"
    t.datetime "confirmation_sent_at"
    t.datetime "created_at", null: false
    t.string "email", default: "", null: false
    t.boolean "email_confirmed", default: false
    t.string "encrypted_password", default: "", null: false
    t.datetime "marketing_unsubscribed_at"
    t.string "name", default: "", null: false
    t.string "provider"
    t.datetime "remember_created_at"
    t.datetime "reset_password_sent_at"
    t.string "reset_password_token"
    t.string "stripe_customer_id"
    t.string "uid"
    t.datetime "updated_at", null: false
    t.index ["active_organization_id"], name: "index_users_on_active_organization_id"
    t.index ["created_at"], name: "index_users_on_created_at"
    t.index ["email"], name: "index_users_on_email", unique: true
    t.index ["provider", "uid"], name: "index_users_on_provider_and_uid", unique: true
    t.index ["reset_password_token"], name: "index_users_on_reset_password_token", unique: true
  end

  create_table "wish_list_contributions", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "handle", null: false
    t.string "kind", null: false
    t.string "label"
    t.text "note"
    t.integer "position", default: 0, null: false
    t.string "suggested_amount"
    t.datetime "updated_at", null: false
    t.bigint "wish_list_id", null: false
    t.index ["wish_list_id", "position"], name: "index_wish_list_contributions_on_wish_list_id_and_position"
    t.index ["wish_list_id"], name: "index_wish_list_contributions_on_wish_list_id"
  end

  create_table "wish_list_items", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "image_url"
    t.text "note"
    t.boolean "paused", default: false, null: false
    t.integer "position", default: 0, null: false
    t.string "price"
    t.datetime "price_checked_at"
    t.datetime "price_updated_at"
    t.boolean "priority", default: false, null: false
    t.integer "quantity", default: 1, null: false
    t.string "section"
    t.string "store"
    t.string "title", null: false
    t.datetime "updated_at", null: false
    t.string "url"
    t.bigint "wish_list_id", null: false
    t.index ["price_checked_at"], name: "index_wish_list_items_on_price_checked_at"
    t.index ["wish_list_id", "position"], name: "index_wish_list_items_on_wish_list_id_and_position"
    t.index ["wish_list_id"], name: "index_wish_list_items_on_wish_list_id"
  end

  create_table "wish_list_reservations", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "guest_email"
    t.string "guest_name", null: false
    t.datetime "purchased_at"
    t.integer "quantity", default: 1, null: false
    t.datetime "reminded_at"
    t.datetime "thanked_at"
    t.string "token", null: false
    t.datetime "updated_at", null: false
    t.bigint "wish_list_item_id", null: false
    t.index ["token"], name: "index_wish_list_reservations_on_token", unique: true
    t.index ["wish_list_item_id"], name: "index_wish_list_reservations_on_wish_list_item_id"
  end

  create_table "wish_lists", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.date "event_date"
    t.datetime "event_reminded_at"
    t.string "external_id", null: false
    t.text "intro"
    t.string "occasion"
    t.string "passcode_digest"
    t.boolean "remind_owner", default: true, null: false
    t.boolean "surprise_mode", default: true, null: false
    t.string "title", default: "Wish List", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.boolean "visible", default: true, null: false
    t.index ["external_id"], name: "index_wish_lists_on_external_id", unique: true
    t.index ["user_id"], name: "index_wish_lists_on_user_id"
  end

  add_foreign_key "active_storage_attachments", "active_storage_blobs", column: "blob_id"
  add_foreign_key "active_storage_variant_records", "active_storage_blobs", column: "blob_id"
  add_foreign_key "card_recipients", "cards"
  add_foreign_key "card_styles", "cards"
  add_foreign_key "card_styles", "styles"
  add_foreign_key "cards", "occasions", column: "source_occasion_id", on_delete: :nullify
  add_foreign_key "cards", "organizations", on_delete: :nullify
  add_foreign_key "cards", "users"
  add_foreign_key "cards", "wish_lists", on_delete: :nullify
  add_foreign_key "contact_list_memberships", "contact_lists"
  add_foreign_key "contact_list_memberships", "contacts"
  add_foreign_key "contact_lists", "users"
  add_foreign_key "contacts", "users"
  add_foreign_key "credits", "users"
  add_foreign_key "email_campaign_deliveries", "email_campaigns"
  add_foreign_key "email_campaign_deliveries", "users"
  add_foreign_key "email_campaigns", "admins", column: "created_by_admin_id"
  add_foreign_key "guest_messages", "cards"
  add_foreign_key "invitations", "organizations", on_delete: :nullify
  add_foreign_key "invitations", "users"
  add_foreign_key "invitations", "wish_lists", column: "registry_id", on_delete: :nullify
  add_foreign_key "messages", "cards"
  add_foreign_key "messages", "users"
  add_foreign_key "occasions", "contacts"
  add_foreign_key "one_on_one_flow_starts", "users"
  add_foreign_key "organization_credits", "organizations"
  add_foreign_key "organization_invitations", "organizations"
  add_foreign_key "organization_invitations", "users", column: "invited_by_id"
  add_foreign_key "organization_memberships", "organizations"
  add_foreign_key "organization_memberships", "users"
  add_foreign_key "organizations", "users", column: "created_by_id"
  add_foreign_key "poll_comments", "invitations", on_delete: :cascade
  add_foreign_key "poll_comments", "poll_comments", column: "parent_id", on_delete: :cascade
  add_foreign_key "poll_comments", "users"
  add_foreign_key "poll_place_options", "invitations", on_delete: :cascade
  add_foreign_key "poll_place_options", "users", column: "proposed_by_id", on_delete: :nullify
  add_foreign_key "poll_place_votes", "poll_place_options", on_delete: :cascade
  add_foreign_key "poll_place_votes", "poll_voters", on_delete: :cascade
  add_foreign_key "poll_time_options", "invitations", on_delete: :cascade
  add_foreign_key "poll_time_options", "users", column: "proposed_by_id", on_delete: :nullify
  add_foreign_key "poll_time_votes", "poll_time_options", on_delete: :cascade
  add_foreign_key "poll_time_votes", "poll_voters", on_delete: :cascade
  add_foreign_key "poll_voters", "invitations", on_delete: :cascade
  add_foreign_key "poll_voters", "users"
  add_foreign_key "promo_code_redemptions", "promo_codes"
  add_foreign_key "promo_code_redemptions", "users"
  add_foreign_key "promo_codes", "users"
  add_foreign_key "rsvps", "invitations"
  add_foreign_key "rsvps", "users"
  add_foreign_key "style_tags", "styles"
  add_foreign_key "style_tags", "tags"
  add_foreign_key "styles", "organizations", on_delete: :cascade
  add_foreign_key "support_ticket_messages", "support_tickets"
  add_foreign_key "support_tickets", "admins", column: "assigned_admin_id"
  add_foreign_key "support_tickets", "admins", column: "status_updated_by_admin_id"
  add_foreign_key "support_tickets", "users"
  add_foreign_key "user_daily_activities", "users"
  add_foreign_key "users", "organizations", column: "active_organization_id", on_delete: :nullify
  add_foreign_key "wish_list_contributions", "wish_lists"
  add_foreign_key "wish_list_items", "wish_lists"
  add_foreign_key "wish_list_reservations", "wish_list_items"
  add_foreign_key "wish_lists", "users"
end
