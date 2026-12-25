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

    it "refuses anonymous votes when login is required" do
      invitation.update!(require_login_to_vote: true)

      expect(vote(invitation, name: "Sam")["errors"]).to eq([ "Log in to vote" ])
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
