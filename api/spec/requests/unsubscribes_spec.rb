# typed: false

require "rails_helper"

RSpec.describe "Unsubscribing", type: :request do
  let(:user) { create(:user, email_confirmed: true) }
  let(:token) { user.signed_id(purpose: :marketing_unsubscribe) }

  it "only shows a button when the link is opened" do
    get "/unsubscribe/#{token}"

    expect(response.body).to include("Unsubscribe?")
    expect(user.reload.marketing_unsubscribed_at).to be_nil
  end

  it "unsubscribes on POST, and can subscribe again" do
    post "/unsubscribe/#{token}"
    expect(user.reload.marketing_unsubscribed_at).to be_present

    post "/resubscribe/#{token}"
    expect(user.reload.marketing_unsubscribed_at).to be_nil
  end

  it "rejects a made-up token, and one signed for something else" do
    [ "nope", user.signed_id(purpose: :other) ].each do |bad|
      post "/unsubscribe/#{bad}"
      expect(response).to have_http_status(:not_found)
    end
    expect(user.reload.marketing_unsubscribed_at).to be_nil
  end
end
