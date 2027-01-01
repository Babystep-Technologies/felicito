# typed: true

module Queries
  # The HTML of an email as it would be sent, from the editor's unsaved state.
  class AdminEmailCampaignPreview < BaseQuery
    type String, null: false

    argument :subject, String, required: true
    argument :preview_text, String, required: true
    argument :blocks, GraphQL::Types::JSON, required: true

    def resolve(subject:, preview_text:, blocks:)
      admin = context[:current_admin]
      raise GraphQL::ExecutionError, NOT_AUTHORIZED_ERROR unless admin

      campaign = ::EmailCampaign.new(name: "Preview", subject: subject, preview_text: preview_text,
        blocks: blocks, created_by_admin: admin)
      raise GraphQL::ExecutionError, campaign.errors.full_messages.to_sentence unless campaign.valid?

      ::CampaignMailer.campaign(campaign, nil, name: admin.name).message.html_part.decoded
    end
  end
end
