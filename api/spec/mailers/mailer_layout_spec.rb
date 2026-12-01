require 'rails_helper'

# Pins the bytes of a *personal* send (one with no organization), so a change
# to the shared layout or MailerHelper can't slip into every email unnoticed.
#
# The fixture was recorded from the storybook-card layout. Regenerate it only
# when a layout change is intended, and read the resulting diff as what it is: a
# change to every customer-facing email Felicito sends.
#
#   docker compose exec -e RECORD_MAILER_FIXTURE=1 api \
#     bundle exec rspec spec/mailers/mailer_layout_spec.rb
#
RSpec.describe 'mailer layout', type: :mailer do
  let(:fixture_path) { Rails.root.join('spec/fixtures/mailers/personal_collaborator_invite.html') }

  let(:frontend_url) { 'https://example.com' }
  let(:card) { create(:card, title: 'Test Card', external_id: 'ABCDEFG') }

  # The year is frozen so the footer's copyright doesn't invalidate the fixture
  # on New Year's Day.
  around do |example|
    travel_to(Time.utc(2026, 6, 1, 12, 0, 0)) { example.run }
  end

  before do
    # `and_call_original` first: lazily-loaded Rails internals (storage.yml)
    # dig into credentials too, and a bare `with` stub would reject them.
    allow(Rails.application.credentials).to receive(:dig).and_call_original
    allow(Rails.application.credentials).to receive(:dig).with(:frontend_url).and_return(frontend_url)
  end

  it 'renders a personal send byte-identically to the recorded layout' do
    rendered = CardMailer.collaborator_invite('test@example.com', card).body.decoded

    if ENV['RECORD_MAILER_FIXTURE']
      FileUtils.mkdir_p(File.dirname(fixture_path))
      File.write(fixture_path, rendered)
    end

    expect(rendered).to eq(File.read(fixture_path))
  end
end
