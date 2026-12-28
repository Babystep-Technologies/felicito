require "rails_helper"

RSpec.describe Queries::MyParticipations, type: :request do
  let(:me) { create(:user, email: "me@example.com") }
  let(:friend) { create(:user, name: "Sam") }

  def participations(user = me)
    token = JWT.encode({ user_id: user.id }, Rails.application.credentials.dig(:jwt, :secret), "HS256")
    post "/graphql",
         params: { query: "query MyParticipations { myParticipations { kind role title from path } }" }.to_json,
         headers: { "Content-Type" => "application/json", "Authorization" => "Bearer #{token}" }
    JSON.parse(response.body).dig("data", "myParticipations")
  end

  def roles = participations.to_h { |item| [ item["title"], item["role"] ] }

  it "lists what I received, signed, answered and bought" do
    CardRecipient.record(create(:card, user: friend, title: "For me"), "Me@Example.com")
    create(:message, card: create(:card, user: friend, title: "Farewell"), user: me)
    create(:rsvp, invitation: create(:invitation, user: friend, title: "Party"), guest_email: me.email)
    create(:rsvp, invitation: create(:invitation, user: friend, title: "Brunch"), user: me, status: "not-going")
    create(:invitation, user: friend, title: "Dinner").poll_voters.create!(name: "Me", email: me.email)
    list = create(:wish_list, user: friend, title: "Wedding")
    create(:wish_list_reservation, wish_list_item: create(:wish_list_item, wish_list: list), guest_email: me.email)
    create(:wish_list_reservation, wish_list_item: create(:wish_list_item, wish_list: list), guest_email: me.email,
                                   purchased_at: Time.current)

    expect(roles).to eq(
      "For me" => "received", "Farewell" => "signed", "Party" => "going",
      "Brunch" => "not_going", "Dinner" => "voted", "Wedding" => "bought"
    )
  end

  it "lists a card once, as received, when I also signed it" do
    card = create(:card, user: friend, title: "Both")
    create(:message, card:, user: me)
    CardRecipient.record(card, me.email)

    expect(participations.map { |item| item.values_at("role", "from", "path") })
      .to eq([ [ "received", "Sam", "/card/#{card.external_id}/viewable" ] ])
  end

  it "leaves out my own things and other people's" do
    CardRecipient.record(create(:card, user: me), me.email)
    create(:rsvp, invitation: create(:invitation, user: me), guest_email: me.email)
    create(:rsvp, invitation: create(:invitation, user: friend), guest_email: "other@example.com")

    expect(participations).to eq([])
  end

  it "does not match by an unconfirmed email" do
    me.update!(email_confirmed: false)
    CardRecipient.record(create(:card, user: friend), me.email)

    expect(participations).to eq([])
  end

  describe "recording who a card was sent to" do
    let(:card) { create(:card, user: friend) }

    it "records a delivery job's recipient only when it sends" do
      at = 1.hour.from_now.change(usec: 0)
      card.update!(deliver_at: at, deliver_to_email: me.email)
      expect(CardRecipient.where(card:)).to be_empty

      DeliverCardJob.perform_now(card.external_id, me.email, at.iso8601)

      expect(CardRecipient.where(card:).pluck(:email)).to eq([ me.email ])
    end
  end
end
