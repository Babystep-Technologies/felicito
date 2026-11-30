require "rails_helper"

# The structured place behind an invitation's location: saved from the picked
# suggestion, normalized, cleared when the host types an address instead.
RSpec.describe "Invitation place", type: :request do
  include ActiveJob::TestHelper

  let(:user) { create(:user) }
  let(:token) { JWT.encode({ user_id: user.id }, Rails.application.credentials.dig(:jwt, :secret), "HS256") }
  let(:headers) { { "Authorization" => "Bearer #{token}", "Content-Type" => "application/json" } }
  let(:place_input) do
    { name: "HIDE+SEEK", category: "restaurant", lat: 41.884, lon: -87.648, osmType: "node",
      osmId: "123", website: "https://hideseek.example.com", openingHours: "Mo-Su 10:00-22:00" }
  end

  let(:update_query) do
    <<~GRAPHQL
      mutation UpdateInvitation($externalId: String!, $location: String, $place: InvitationPlaceInput) {
        updateInvitation(input: { externalId: $externalId, location: $location, place: $place }) {
          invitation { location place { name category lat lon website openingHours imageUrl } }
          errors
        }
      }
    GRAPHQL
  end

  def update(variables)
    post "/graphql", params: { query: update_query, variables: variables }.to_json, headers: headers
    JSON.parse(response.body).dig("data", "updateInvitation")
  end

  let(:invitation) { create(:invitation, user: user, location: "Old") }

  it "saves the place and queues the venue image lookup" do
    data = nil
    expect {
      data = update(externalId: invitation.external_id, location: "HIDE+SEEK, Chicago", place: place_input)
    }.to have_enqueued_job(FetchInvitationPlaceImageJob).with(invitation.id, "https://hideseek.example.com")

    expect(data["errors"]).to be_empty
    expect(data["invitation"]["place"]).to include("name" => "HIDE+SEEK", "lat" => 41.884, "imageUrl" => nil)
  end

  it "clears the place when the host sends null" do
    invitation.update!(place: { lat: 1, lon: 2, name: "Somewhere" })

    data = update(externalId: invitation.external_id, location: "123 Typed St", place: nil)

    expect(data["invitation"]["place"]).to be_nil
    expect(invitation.reload.place).to be_nil
  end

  it "leaves the place alone when the update does not mention it" do
    invitation.update!(place: { lat: 1, lon: 2, name: "Somewhere" })

    update(externalId: invitation.external_id, location: "Renamed")

    expect(invitation.reload.place["name"]).to eq("Somewhere")
  end

  it "keeps a fetched image when the same venue is saved again" do
    invitation.update!(place: place_input.transform_keys { |k| k.to_s.underscore })
    invitation.update_column(:place, invitation.place.merge("image_url" => "https://cdn.example.com/a.jpg"))

    data = update(externalId: invitation.external_id, location: "HIDE+SEEK", place: place_input)

    expect(data["invitation"]["place"]["imageUrl"]).to eq("https://cdn.example.com/a.jpg")
  end

  it "is readable by a signed-out guest" do
    invitation.update!(place: { lat: 1, lon: 2, name: "Somewhere" })
    query = "query GetInvitation($id: String!) { invitation(externalId: $id) { place { name lat lon } } }"

    post "/graphql", params: { query: query, variables: { id: invitation.external_id }, operationName: "GetInvitation" }.to_json,
      headers: { "Content-Type" => "application/json" }

    expect(JSON.parse(response.body).dig("data", "invitation", "place")).to eq("name" => "Somewhere", "lat" => 1.0, "lon" => 2.0)
  end
end
