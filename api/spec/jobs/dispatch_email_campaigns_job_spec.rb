# typed: false

require "rails_helper"

RSpec.describe DispatchEmailCampaignsJob, type: :job do
  before { ActionMailer::Base.deliveries.clear }

  def run = described_class.perform_now
  def recipients = ActionMailer::Base.deliveries.flat_map(&:to)

  let!(:ana) { create(:user, email_confirmed: true, name: "Ana Lee") }

  it "sends a due campaign to confirmed, subscribed users only, then marks it sent" do
    create(:user, email_confirmed: false)
    create(:user, email_confirmed: true, marketing_unsubscribed_at: 1.day.ago)
    campaign = create(:email_campaign, :due)

    run

    expect(recipients).to eq [ ana.email ]
    expect(ActionMailer::Base.deliveries.first.subject).to eq "Happy new year, Ana"
    expect(campaign.reload).to have_attributes(status: "sent", sent_at: be_present)
  end

  it "leaves drafts and future campaigns alone" do
    create(:email_campaign)
    create(:email_campaign, status: "scheduled", scheduled_at: 1.hour.from_now)

    run

    expect(recipients).to be_empty
  end

  it "sends one batch a run and never sends anyone twice" do
    create_list(:user, 4, email_confirmed: true)
    campaign = create(:email_campaign, :due)
    allow(described_class).to receive(:batch_size).and_return(2)

    run
    expect(recipients.size).to eq 2
    expect(campaign.reload.status).to eq "sending"

    2.times { run }
    run
    expect(recipients.size).to eq 5
    expect(recipients.uniq.size).to eq 5
    expect(campaign.reload.status).to eq "sent"
  end

  it "stops at the daily limit" do
    create_list(:user, 4, email_confirmed: true)
    create(:email_campaign, :due)
    allow(described_class).to receive(:daily_limit).and_return(3)

    3.times { run }

    expect(recipients.size).to eq 3
  end

  it "skips someone who unsubscribes before their batch" do
    bo = create(:user, email_confirmed: true)
    campaign = create(:email_campaign, :due)
    allow(described_class).to receive(:batch_size).and_return(1)
    run

    bo.update!(marketing_unsubscribed_at: Time.current)
    run

    expect(recipients).to eq [ ana.email ]
    expect(campaign.deliveries.find_by(user: bo).status).to eq "skipped"
  end

  it "sends nothing more once canceled" do
    create(:user, email_confirmed: true)
    campaign = create(:email_campaign, :due)
    allow(described_class).to receive(:batch_size).and_return(1)
    run

    campaign.update!(status: "canceled")
    run

    expect(recipients.size).to eq 1
    expect(campaign.reload.status).to eq "canceled"
  end

  it "records a refused email and carries on" do
    bo = create(:user, email_confirmed: true)
    campaign = create(:email_campaign, :due)
    allow_any_instance_of(Mail::Message).to receive(:deliver).and_wrap_original do |deliver, *args|
      raise "550 no such user" if deliver.receiver.to == [ ana.email ]

      deliver.call(*args)
    end

    run

    expect(campaign.deliveries.find_by(user: ana)).to have_attributes(status: "failed", error: "550 no such user")
    expect(campaign.deliveries.find_by(user: bo).status).to eq "sent"
  end

  it "does not resend a delivery that was interrupted" do
    campaign = create(:email_campaign, status: "sending", scheduled_at: 1.hour.ago)
    delivery = campaign.deliveries.create!(user: ana, status: "sending", updated_at: 1.hour.ago)

    run

    expect(recipients).to be_empty
    expect(delivery.reload.status).to eq "failed"
  end
end
