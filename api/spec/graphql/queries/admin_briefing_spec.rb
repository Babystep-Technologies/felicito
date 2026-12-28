# typed: false

require "rails_helper"
require "jwt"

RSpec.describe Queries::AdminBriefing, type: :request do
  let(:admin) { create(:admin) }
  let(:user) { create(:user, created_at: 30.days.ago) }
  let(:secret) { Rails.application.credentials.dig(:jwt, :secret) }

  def admin_token = JWT.encode({ admin_id: admin.id }, secret, "HS256")
  def user_token = JWT.encode({ user_id: user.id }, secret, "HS256")

  let(:query) do
    <<~GRAPHQL
      {
        adminBriefing {
          openTicketCount
          oldestOpenTicketWaitingSince
          chargebackCount
          yesterday { date activeUsers newUsers created salesCents }
          dayBefore { salesCents created }
          recent { id kind title externalId userId organizationId amountCents }
        }
      }
    GRAPHQL
  end

  def exec(token: admin_token)
    headers = { "Content-Type" => "application/json" }
    headers["Authorization"] = "Bearer #{token}" if token

    post "/graphql", params: { query: query }.to_json, headers: headers
    JSON.parse(response.body)
  end

  def briefing = exec.dig("data", "adminBriefing")

  def yesterday_noon = (Date.current - 1).in_time_zone + 12.hours

  def purchase(amount, at: yesterday_noon, **attributes)
    create(:credit, user: user, amount: amount, reason: "purchase",
      stripe_session_id: "cs_#{SecureRandom.hex(4)}", events: [], created_at: at, **attributes)
  end

  it "counts open tickets and reports how long the oldest has waited" do
    waiting_since = 2.days.ago.change(usec: 0)
    create(:support_ticket, user: user, status: "open", last_customer_reply_at: waiting_since)
    create(:support_ticket, user: user, status: "open")
    create(:support_ticket, user: user, status: "resolved", created_at: 9.days.ago)

    result = briefing

    expect(result["openTicketCount"]).to eq 2
    expect(Time.iso8601(result["oldestOpenTicketWaitingSince"])).to eq waiting_since
  end

  it "adds up yesterday's credit pack sales in cents, from both ledgers" do
    purchase(1)
    purchase(5)
    create(:organization_credit, organization: create(:organization, created_by: user), amount: 10,
      reason: "purchase", stripe_session_id: "cs_org", events: [], created_at: yesterday_noon)
    purchase(10, at: yesterday_noon - 1.day)
    # Not a sale: a grant that happens to be pack sized.
    create(:credit, user: user, amount: 5, reason: "admin_grant", events: [], created_at: yesterday_noon)

    result = briefing

    expect(result.dig("yesterday", "salesCents")).to eq 300 + 1200 + 2000
    expect(result.dig("dayBefore", "salesCents")).to eq 2000
  end

  it "counts yesterday's creations and leaves out today's" do
    create(:card, user: user, created_at: yesterday_noon)
    create(:invitation, user: user, created_at: yesterday_noon)
    create(:card, user: user)

    expect(briefing.dig("yesterday", "created")).to eq 2
  end

  it "counts only recent chargebacks" do
    create(:credit, user: user, amount: -5, reason: "chargeback", events: [])
    create(:credit, user: user, amount: -5, reason: "chargeback", events: [], created_at: 8.days.ago)

    expect(briefing["chargebackCount"]).to eq 1
  end

  it "lists the latest events newest first, with what each links to" do
    card = create(:card, user: user, title: "Farewell", created_at: 1.hour.ago)
    purchase(5, at: 1.minute.ago)

    newest, second = briefing["recent"]

    expect(newest).to include("kind" => "purchase", "amountCents" => 1200, "userId" => user.id.to_s)
    expect(second).to include("kind" => "group_card", "title" => "Farewell", "externalId" => card.external_id)
  end

  it "caps the feed" do
    create_list(:user, 12)

    expect(briefing["recent"].size).to eq Queries::AdminBriefing::RECENT_LIMIT
  end

  it "refuses a regular user's token" do
    expect(exec(token: user_token)["errors"].first["message"]).to eq "Not authorized"
  end

  it "answers an unauthenticated request with 401" do
    exec(token: nil)

    expect(response).to have_http_status(:unauthorized)
  end
end
