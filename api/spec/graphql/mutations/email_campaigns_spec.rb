# typed: false

require "rails_helper"
require "jwt"

RSpec.describe "Admin email campaigns", type: :request do
  let(:admin) { create(:admin) }
  let(:user) { create(:user) }
  let(:secret) { Rails.application.credentials.dig(:jwt, :secret) }

  before { ActionMailer::Base.deliveries.clear }

  def run(query, variables = {}, token: JWT.encode({ admin_id: admin.id }, secret, "HS256"))
    post "/graphql", params: { query: query, variables: variables }.to_json,
      headers: { "Content-Type" => "application/json", "Authorization" => "Bearer #{token}" }
    JSON.parse(response.body)
  end

  let(:save) do
    <<~GRAPHQL
      mutation($id: ID, $blocks: JSON!) {
        saveEmailCampaign(input: { id: $id, name: "Sale", subject: "Sale", previewText: "", blocks: $blocks }) {
          emailCampaign { id status blocks }
          errors
        }
      }
    GRAPHQL
  end
  let(:schedule) do
    "mutation($id: ID!) { scheduleEmailCampaign(input: { id: $id, scheduledAt: \"2030-01-01T00:00:00Z\" }) { errors } }"
  end

  it "saves a half-finished draft" do
    payload = run(save, { blocks: [ { type: "image", url: "" } ] }).dig("data", "saveEmailCampaign")

    expect(payload["errors"]).to be_empty
    expect(payload.dig("emailCampaign", "blocks")).to eq [ { "type" => "image", "url" => "" } ]
  end

  it "rejects unknown blocks and links that are not http" do
    [ { type: "iframe" }, { type: "button", label: "x", url: "javascript:alert(1)" } ].each do |block|
      expect(run(save, { blocks: [ block ] }).dig("data", "saveEmailCampaign", "errors")).to be_present
    end
  end

  it "will not schedule an unfinished campaign or a dead promo code" do
    create(:promo_code, :disabled, code: "old")
    campaign = create(:email_campaign, blocks: [ { "type" => "button", "label" => "Go" }, { "type" => "promo_code", "code" => "old" } ])

    errors = run(schedule, { id: campaign.id }).dig("data", "scheduleEmailCampaign", "errors")

    expect(errors).to eq [ "Block 1 (button) needs url", "Block 2 (promo code): old is disabled" ]
    expect(campaign.reload.status).to eq "draft"
  end

  it "schedules, locks the draft, and cancels back to it" do
    campaign = create(:email_campaign)
    run(schedule, { id: campaign.id })
    expect(campaign.reload.status).to eq "scheduled"

    edit = run(save, { id: campaign.id, blocks: [] }).dig("data", "saveEmailCampaign")
    expect(edit["errors"]).to eq [ "Only a draft can be edited" ]

    run("mutation($id: ID!) { cancelEmailCampaign(input: { id: $id }) { errors } }", { id: campaign.id })
    expect(campaign.reload).to have_attributes(status: "draft", scheduled_at: nil)
  end

  it "sends a test to the signed-in admin only" do
    create(:user, email_confirmed: true)
    campaign = create(:email_campaign)

    run("mutation($id: ID!) { sendTestEmailCampaign(input: { id: $id }) { sentTo errors } }", { id: campaign.id })

    expect(ActionMailer::Base.deliveries.flat_map(&:to)).to eq [ admin.email ]
    expect(ActionMailer::Base.deliveries.first.subject).to start_with("[Test] ")
  end

  it "previews unsaved blocks" do
    query = "query($blocks: JSON!) { adminEmailCampaignPreview(subject: \"s\", previewText: \"\", blocks: $blocks) }"
    html = run(query, { blocks: [ { type: "heading", text: "Unsaved" } ] }).dig("data", "adminEmailCampaignPreview")

    expect(html).to include("Unsaved", "Unsubscribe")
  end

  it "refuses a regular user everywhere" do
    token = JWT.encode({ user_id: user.id }, secret, "HS256")
    campaign = create(:email_campaign)

    [
      "{ adminEmailCampaigns { id } }",
      "{ adminEmailAudienceCount }",
      "{ adminEmailCampaign(id: #{campaign.id}) { id } }",
      "{ adminEmailCampaignPreview(subject: \"\", previewText: \"\", blocks: []) }",
      "mutation { scheduleEmailCampaign(input: { id: #{campaign.id}, scheduledAt: \"2030-01-01T00:00:00Z\" }) { errors } }",
      "mutation { sendTestEmailCampaign(input: { id: #{campaign.id} }) { errors } }",
      "mutation { deleteEmailCampaign(input: { id: #{campaign.id} }) { errors } }"
    ].each do |query|
      body = run(query, token: token)
      expect(body.dig("errors", 0, "message")).to eq("Not authorized"), "#{query} => #{body}"
    end
    expect(campaign.reload.status).to eq "draft"
  end
end
