require "rails_helper"

RSpec.describe "DeleteInvitation", type: :request do
  let(:owner) { create(:user) }
  let(:stranger) { create(:user) }
  let!(:invitation) { create(:invitation, user: owner) }
  let(:secret) { Rails.application.credentials.dig(:jwt, :secret) }

  let(:query) do
    <<~GRAPHQL
      mutation DeleteInvitation($externalId: String!) {
        deleteInvitation(input: { externalId: $externalId }) {
          success
          errors
        }
      }
    GRAPHQL
  end

  def delete_invitation(user: nil, record: invitation)
    headers = { "Content-Type" => "application/json" }
    headers["Authorization"] = "Bearer #{JWT.encode({ user_id: user.id }, secret, "HS256")}" if user

    post "/graphql", params: { query:, variables: { externalId: record.external_id } }.to_json, headers: headers
    JSON.parse(response.body).dig("data", "deleteInvitation")
  end

  it "archives the owner's invitation" do
    data = delete_invitation(user: owner)

    expect(data).to eq("success" => true, "errors" => [])
    expect(Invitation.find_by(id: invitation.id)).to be_nil
    expect(Invitation.unscoped.find(invitation.id).deleted_at).to be_present
  end

  it "refuses someone else's invitation" do
    data = delete_invitation(user: stranger)

    expect(data).to eq("success" => false, "errors" => [ "Invitation not found" ])
    expect(invitation.reload.deleted_at).to be_nil
  end

  it "requires sign in" do
    delete_invitation

    expect(response).to have_http_status(:unauthorized)
    expect(invitation.reload.deleted_at).to be_nil
  end

  context "with an organization invitation" do
    let(:organization) { create(:organization) }
    let(:member) { create(:user) }
    let(:org_admin) { create(:user) }
    let!(:invitation) { create(:invitation, user: owner, organization:) }

    before do
      create(:organization_membership, organization:, user: owner)
      create(:organization_membership, organization:, user: member)
      create(:organization_membership, :admin, organization:, user: org_admin)
    end

    it "lets an organization admin delete it" do
      expect(delete_invitation(user: org_admin)["success"]).to be(true)
    end

    it "refuses an ordinary member" do
      expect(delete_invitation(user: member)["success"]).to be(false)
      expect(invitation.reload.deleted_at).to be_nil
    end
  end
end
