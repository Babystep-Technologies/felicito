require "rails_helper"

RSpec.describe "invitation polls", type: :request do
  let(:host) { create(:user) }
  let(:guest_user) { create(:user) }
  let(:secret) { Rails.application.credentials.dig(:jwt, :secret) }
  let(:times) { [ 10.days, 11.days ].map { |ahead| ahead.from_now.change(usec: 0).iso8601 } }
  let(:places) { [ { name: "Park", lat: 1.0, lon: 2.0 }, { name: "Bar", lat: 3.0, lon: 4.0 } ] }

  def exec(operation, query, variables, user: nil)
    headers = { "Content-Type" => "application/json" }
    headers["Authorization"] = "Bearer #{JWT.encode({ user_id: user.id }, secret, "HS256")}" if user
    post "/graphql", params: { operationName: operation, query:, variables: }.to_json, headers: headers
    JSON.parse(response.body)
  end

  def create_poll(**input)
    query = <<~GRAPHQL
      mutation CreateInvitation($input: CreateInvitationInput!) {
        createInvitation(input: $input) { invitation { externalId state eventDate } errors }
      }
    GRAPHQL
    exec("CreateInvitation", query, { input: { title: "Get-together", **input } }, user: host).dig("data", "createInvitation")
  end

  def poll_invitation(**input)
    data = create_poll(timeOptions: times, placeOptions: places, **input)
    expect(data["errors"]).to be_empty
    Invitation.find_by!(external_id: data.dig("invitation", "externalId"))
  end

  def vote(invitation, user: nil, **input)
    query = <<~GRAPHQL
      mutation CastPollBallot($input: CastPollBallotInput!) {
        castPollBallot(input: $input) { voterToken errors }
      }
    GRAPHQL
    input = { email: "guest@example.com", **input } unless user
    variables = { input: { externalId: invitation.external_id, **input } }
    exec("CastPollBallot", query, variables, user:).dig("data", "castPollBallot")
  end

  def read_poll(invitation, user: nil, token: nil)
    query = <<~GRAPHQL
      query GetInvitation($externalId: String!, $token: String) {
        invitation(externalId: $externalId) {
          poll {
            voterCount
            timeOptions { votes { voterName response } }
            placeOptions { votes { voterName rank } }
            myBallot(voterToken: $token) { name email placeRanking }
          }
        }
      }
    GRAPHQL
    exec("GetInvitation", query, { externalId: invitation.external_id, token: }, user:).dig("data", "invitation", "poll")
  end

  def yes_to(invitation)
    [ { optionId: invitation.poll_time_options.first.id.to_s, response: "YES" } ]
  end

  describe "creating" do
    it "creates a polling invitation with no date, and the host's place ranking as a ballot" do
      invitation = poll_invitation

      expect(invitation).to have_attributes(state: "polling", time_poll: true, place_poll: true, event_date: nil)
      expect(invitation.poll_voters.sole.poll_place_votes.order(:rank).map { |v| v.poll_place_option.place["name"] })
        .to eq(%w[Park Bar])
    end

    it "needs at least two options" do
      expect(create_poll(timeOptions: times.first(1))["errors"]).to eq([ "Add 2 to 30 times to vote on" ])
    end

    it "still requires a date when the time is not polled" do
      expect(create_poll(placeOptions: places)["errors"]).to eq([ "Event date is required" ])
    end
  end

  describe "voting" do
    let!(:invitation) { poll_invitation }

    it "lets a guest vote, then edit with their token" do
      token = vote(invitation, name: "Sam", timeAnswers: yes_to(invitation))["voterToken"]
      expect(token).to be_present

      vote(invitation, voterToken: token, timeAnswers: [])

      expect(invitation.poll_voters.where(name: "Sam").sole.poll_time_votes).to be_empty
    end

    it "keeps one ballot per signed-in user" do
      2.times { vote(invitation, user: guest_user, timeAnswers: yes_to(invitation)) }

      expect(invitation.poll_voters.where(user: guest_user).count).to eq(1)
    end

    it "requires a name from guests" do
      expect(vote(invitation, timeAnswers: yes_to(invitation))["errors"]).to include("Name can't be blank")
    end

    it "requires an email from guests, but no account" do
      expect(vote(invitation, name: "Sam", email: nil)["errors"])
        .to eq([ "Enter your email so we can send you the result" ])
      expect(vote(invitation, name: "Sam", email: "sam@example.com")["errors"]).to be_empty
    end

    it "emails the voter and the host about a new or changed vote, not a repeat" do
      token = nil
      expect { token = vote(invitation, name: "Sam", timeAnswers: yes_to(invitation))["voterToken"] }
        .to have_enqueued_mail(RsvpMailer, :poll_vote_receipt).once
        .and have_enqueued_mail(RsvpMailer, :poll_vote_notification).once

      expect { vote(invitation, voterToken: token, timeAnswers: yes_to(invitation)) }.not_to have_enqueued_mail

      expect { vote(invitation, voterToken: token, timeAnswers: []) }
        .to have_enqueued_mail(RsvpMailer, :poll_vote_notification).once
    end

    it "does not notify the host about their own vote" do
      expect { vote(invitation, user: host, timeAnswers: yes_to(invitation)) }
        .not_to have_enqueued_mail(RsvpMailer, :poll_vote_notification)
    end

    it "renders both vote emails with the picks" do
      vote(invitation, name: "Sam", email: "sam@example.com", timeAnswers: yes_to(invitation),
                       placeRanking: invitation.poll_place_option_ids.map(&:to_s))
      voter = invitation.poll_voters.find_by!(name: "Sam")

      receipt = RsvpMailer.poll_vote_receipt(voter)
      notification = RsvpMailer.poll_vote_notification(voter)

      expect(receipt.to).to eq([ "sam@example.com" ])
      expect(notification.to).to eq([ host.email ])
      [ receipt, notification ].each { |mail| expect(mail.body.encoded).to include("Park", "Yes", "hero-invitation.gif") }
    end

    it "refuses votes once the deadline passes" do
      invitation.update!(voting_deadline: 1.minute.ago)

      expect(vote(invitation, name: "Sam")["errors"]).to eq([ "Voting is closed" ])
    end

    it "refuses another poll's option" do
      other = poll_invitation

      expect(vote(invitation, name: "Sam", timeAnswers: yes_to(other))["errors"])
        .to eq([ "That option is no longer part of this poll" ])
    end
  end

  describe "reading" do
    let!(:invitation) { poll_invitation(hideResultsUntilClosed: true) }
    let!(:token) { vote(invitation, name: "Sam", email: "sam@example.com", timeAnswers: yes_to(invitation))["voterToken"] }

    it "hides others' votes from guests but returns their own ballot" do
      poll = read_poll(invitation, token:)

      expect(poll["voterCount"]).to eq(2)
      expect(poll["timeOptions"].flat_map { |o| o["votes"] }).to be_empty
      expect(poll["placeOptions"].flat_map { |o| o["votes"] }).to be_empty
      expect(poll["myBallot"]).to include("name" => "Sam", "email" => "sam@example.com")
    end

    it "shows the host everything" do
      expect(read_poll(invitation, user: host)["timeOptions"].first["votes"])
        .to eq([ { "voterName" => "Sam", "response" => "YES" } ])
    end

    it "gives a stranger no ballot" do
      expect(read_poll(invitation)["myBallot"]).to be_nil
    end
  end

  describe "results and confirmation" do
    let!(:invitation) { poll_invitation }
    let(:slots) { invitation.poll_time_options.to_a }
    let(:venues) { invitation.poll_place_options.to_a }

    def confirm(user:, **input)
      query = <<~GRAPHQL
        mutation ConfirmPoll($input: ConfirmPollInput!) {
          confirmPoll(input: $input) { invitation { state location } errors }
        }
      GRAPHQL
      variables = { input: { externalId: invitation.external_id, **input } }
      exec("ConfirmPoll", query, variables, user:).dig("data", "confirmPoll")
    end

    def answer(option, response) = { optionId: option.id.to_s, response: }

    it "scores times, breaking ties on Yes votes, and places by Borda count" do
      vote(invitation, name: "A", timeAnswers: [ answer(slots[0], "IF_NEED_BE"), answer(slots[1], "YES") ],
                       placeRanking: [ venues[1].id.to_s ])
      vote(invitation, name: "B", timeAnswers: [ answer(slots[0], "IF_NEED_BE") ], placeRanking: [ venues[1].id.to_s ])
      invitation.reload

      expect(invitation.poll_time_options.map(&:score)).to eq([ 1.0, 1.0 ])
      expect(invitation.leading_time_option).to eq(slots[1])
      # The host ranked Park first, so it has one point against Bar's two.
      expect(invitation.poll_place_options.map { |o| o.points(2) }).to eq([ 1, 2 ])
      expect(invitation.leading_place_option).to eq(venues[1])
    end

    it "turns the poll into an invitation and emails each guest voter" do
      vote(invitation, name: "Sam", email: "sam@example.com", timeAnswers: yes_to(invitation))
      vote(invitation, name: "Lee")

      expect do
        @data = confirm(user: host, timeOptionId: slots[0].id.to_s, placeOptionId: venues[0].id.to_s)
      end.to have_enqueued_mail(RsvpMailer, :poll_confirmed).twice

      expect(@data).to eq("errors" => [], "invitation" => { "state" => "confirmed", "location" => "Park" })
      expect(invitation.reload.event_date).to eq(slots[0].starts_at.to_date)
      expect(confirm(user: host, timeOptionId: slots[0].id.to_s)["errors"]).to eq([ "This poll is already confirmed" ])
    end

    it "does not repeat the venue name when the address starts with it" do
      venues[0].update!(place: { name: "Park", address: "Park, 1 Main St", lat: 1.0, lon: 2.0 })

      data = confirm(user: host, timeOptionId: slots[0].id.to_s, placeOptionId: venues[0].id.to_s)

      expect(data.dig("invitation", "location")).to eq("Park, 1 Main St")
    end

    it "confirms the time while the place is still polling, then the place" do
      vote(invitation, name: "Sam", email: "sam@example.com", timeAnswers: yes_to(invitation))

      expect { confirm(user: host, timeOptionId: slots[0].id.to_s) }.not_to have_enqueued_mail
      expect(invitation.reload).to have_attributes(state: "polling", location: nil, closed_at: nil)
      expect(invitation.event_date).to eq(slots[0].starts_at.to_date)
      expect(vote(invitation, name: "Lee", placeRanking: [ venues[1].id.to_s ])["errors"]).to be_empty

      expect { confirm(user: host, placeOptionId: venues[1].id.to_s) }.to have_enqueued_mail(RsvpMailer, :poll_confirmed).twice
      expect(invitation.reload).to have_attributes(state: "confirmed", location: "Bar")
    end

    it "confirms the place first" do
      confirm(user: host, placeOptionId: venues[0].id.to_s)

      expect(invitation.reload).to have_attributes(state: "polling", location: "Park", event_date: nil)
    end

    it "refuses to change a decided part, or take votes on it" do
      token = vote(invitation, name: "Sam", timeAnswers: yes_to(invitation))["voterToken"]
      confirm(user: host, timeOptionId: slots[0].id.to_s)

      expect(confirm(user: host, timeOptionId: slots[1].id.to_s)["errors"]).to eq([ "The time is already decided" ])
      expect(vote(invitation, voterToken: token, timeAnswers: yes_to(invitation))["errors"].first)
        .to start_with("The host has already decided")
      vote(invitation, voterToken: token, timeAnswers: [])
      expect(PollTimeVote.count).to eq(1)
    end

    it "needs something to confirm" do
      expect(confirm(user: host)["errors"]).to eq([ "Choose a time or a place" ])
    end

    it "is for the host only" do
      expect(confirm(user: guest_user)["errors"]).to eq([ "Invitation not found" ])
    end

    it "renders the confirmation email" do
      invitation.update!(state: "confirmed", event_date: Date.current + 5, event_time: "18:00", location: "Park")
      mail = RsvpMailer.poll_confirmed(invitation, "Sam", "sam@example.com")

      expect(mail.subject).to start_with("It's on: ")
      expect(mail.body.encoded).to include("is confirmed")
    end
  end

  it "keeps the details the host already knew when a place-only poll is confirmed" do
    date = Date.current + 20
    data = create_poll(placeOptions: places, eventDate: date.iso8601, eventTime: "18:00")
    invitation = Invitation.find_by!(external_id: data.dig("invitation", "externalId"))
    query = <<~GRAPHQL
      mutation ConfirmPoll($input: ConfirmPollInput!) { confirmPoll(input: $input) { errors } }
    GRAPHQL
    input = { externalId: invitation.external_id, placeOptionId: invitation.poll_place_options.first.id.to_s }

    exec("ConfirmPoll", query, { input: }, user: host)

    expect(invitation.reload).to have_attributes(state: "confirmed", event_date: date, event_time: "18:00", location: "Park")
  end

  describe "closing at the deadline" do
    include ActiveSupport::Testing::TimeHelpers

    let(:deadline) { 2.days.from_now.change(usec: 0) }

    it "schedules a job that closes the poll without confirming anything" do
      invitation = nil
      expect { invitation = poll_invitation(votingDeadline: deadline.iso8601) }
        .to have_enqueued_job(ClosePollJob).at(deadline)

      travel_to(deadline + 1.second) { ClosePollJob.perform_now(invitation.id) }

      expect(invitation.reload).to have_attributes(state: "polling", closed_at: deadline, event_date: nil)
    end

    it "does nothing before the deadline" do
      invitation = poll_invitation(votingDeadline: deadline.iso8601)

      ClosePollJob.perform_now(invitation.id)

      expect(invitation.reload.closed_at).to be_nil
    end

    it "schedules nothing without a deadline" do
      expect { poll_invitation }.not_to have_enqueued_job(ClosePollJob)
    end
  end

  it "takes no RSVPs while polling" do
    invitation = poll_invitation
    query = <<~GRAPHQL
      mutation CreateRsvp($input: CreateRsvpInput!) { createRsvp(input: $input) { errors } }
    GRAPHQL
    input = { invitationId: invitation.external_id, guestName: "Sam", guestEmail: "sam@example.com", status: "going" }

    expect(exec("CreateRsvp", query, { input: }).dig("data", "createRsvp", "errors"))
      .to eq([ "RSVPs open once the host confirms the details" ])
  end
end
