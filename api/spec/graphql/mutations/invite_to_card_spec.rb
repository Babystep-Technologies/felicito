require "rails_helper"

RSpec.describe Mutations::InviteToCard, type: :request do
  let(:owner) { create(:user) }
  let(:organization) { create(:organization) }
  let(:card) { create(:card, user: owner) }

  def invite(card, user:)
    query = <<~GRAPHQL
      mutation InviteToCard($input: InviteToCardInput!) {
        inviteToCard(input: $input) { success }
      }
    GRAPHQL
    token = JWT.encode({ user_id: user.id }, Rails.application.credentials.dig(:jwt, :secret), "HS256")
    post "/graphql",
         params: { query:, variables: { input: { cardId: card.external_id, emails: [ "a@example.com" ], kind: "view" } } }.to_json,
         headers: { "Content-Type" => "application/json", "Authorization" => "Bearer #{token}" }
    JSON.parse(response.body)
  end

  it "lets the creator invite" do
    expect { invite(card, user: owner) }.to have_enqueued_mail(CardMailer, :viewer_invite)
  end

  it "lets a member of the owning organization invite" do
    member = create(:user)
    create(:organization_membership, organization:, user: owner)
    create(:organization_membership, organization:, user: member)
    org_card = create(:card, user: owner, organization:)

    expect { invite(org_card, user: member) }.to have_enqueued_mail(CardMailer, :viewer_invite)
  end

  it "refuses anyone else" do
    result = nil

    expect { result = invite(card, user: create(:user)) }.not_to have_enqueued_mail
    expect(result.dig("errors", 0, "message")).to eq("Not authorized")
  end
end
