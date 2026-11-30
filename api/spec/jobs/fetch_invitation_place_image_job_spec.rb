require "rails_helper"

RSpec.describe FetchInvitationPlaceImageJob do
  let(:website) { "https://hideseek.example.com" }
  let(:invitation) do
    create(:invitation).tap do |i|
      i.update_column(:place, { "lat" => 41.8, "lon" => -87.6, "website" => website })
    end
  end

  def preview(image_url)
    WishListLinkPreview::Result.new(title: "x", image_url: image_url)
  end

  it "stores the venue's https og:image" do
    allow(WishListLinkPreview).to receive(:fetch).with(website).and_return(preview("https://cdn.example.com/a.jpg"))

    described_class.perform_now(invitation.id, website)

    expect(invitation.reload.place["image_url"]).to eq("https://cdn.example.com/a.jpg")
  end

  it "ignores non-https images and failed fetches" do
    allow(WishListLinkPreview).to receive(:fetch).and_return(preview("http://cdn.example.com/a.jpg"), nil)

    2.times { described_class.perform_now(invitation.id, website) }

    expect(invitation.reload.place).not_to have_key("image_url")
  end

  it "does nothing if the place changed since it was queued" do
    expect(WishListLinkPreview).not_to receive(:fetch)

    described_class.perform_now(invitation.id, "https://other.example.com")
  end
end
