# typed: true

module Mutations
  # Mails the saved campaign to the signed-in admin, and nobody else.
  class SendTestEmailCampaign < BaseMutation
    argument :id, ID, required: true

    field :sent_to, String, null: true
    field :errors, [ String ], null: false

    def resolve(id:)
      admin = context[:current_admin]
      raise GraphQL::ExecutionError, NOT_AUTHORIZED_ERROR unless admin

      campaign = ::EmailCampaign.find_by(id: id)
      return { sent_to: nil, errors: [ "Campaign not found" ] } unless campaign

      problems = campaign.problems
      return { sent_to: nil, errors: problems } if problems.any?

      campaign.subject = "[Test] #{campaign.subject}"
      deliver(campaign, admin)
    end

    private

    def deliver(campaign, admin)
      ::CampaignMailer.campaign(campaign, nil, to: admin.email, name: admin.name).deliver_now
      { sent_to: admin.email, errors: [] }
    rescue StandardError => e
      Rails.logger.error("SendTestEmailCampaign: #{e.class}: #{e.message}")
      { sent_to: nil, errors: [ "The mail server refused the test: #{e.message}" ] }
    end
  end
end
