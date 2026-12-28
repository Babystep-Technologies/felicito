# typed: false

require "rails_helper"

RSpec.describe CampaignMailer, type: :mailer do
  let(:user) { create(:user, name: "Ana Lee", email_confirmed: true) }
  let(:campaign) do
    create(:email_campaign, blocks: [
      { "type" => "heading", "text" => "Hello {{name}}" },
      { "type" => "text", "text" => "<script>alert(1)</script>" },
      { "type" => "image", "url" => "https://example.com/a.gif", "alt" => "Party", "href" => "https://felicito.app" },
      { "type" => "button", "label" => "Make a card", "url" => "https://felicito.app/create" },
      { "type" => "promo_code", "code" => "newyear", "caption" => "Three credits" },
      { "type" => "video", "thumbnail_url" => "https://example.com/t.jpg", "url" => "https://example.com/v" },
      { "type" => "divider" },
      { "type" => "image", "url" => "" }
    ])
  end

  it "renders every block, escaping what was typed" do
    html = described_class.campaign(campaign, user).html_part.decoded

    expect(html).to include("Hello Ana", "https://example.com/a.gif", "Make a card", "NEWYEAR", "Watch the video")
    expect(html).not_to include("<script>alert")
  end

  it "carries a one-click unsubscribe link on the API host" do
    mail = described_class.campaign(campaign, user)

    expect(mail["List-Unsubscribe"].value).to start_with("<http://localhost:3000/unsubscribe/")
    expect(mail["List-Unsubscribe-Post"].value).to eq "List-Unsubscribe=One-Click"
    expect(mail.text_part.decoded).to include("/unsubscribe/")
  end

  it "raises delivery errors even where the app ignores them" do
    expect(described_class.campaign(campaign, user).message.raise_delivery_errors).to be true
  end
end
