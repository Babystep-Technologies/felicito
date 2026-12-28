# typed: true

module Mutations
  # Creates a draft, or replaces one. Only drafts can be edited.
  class SaveEmailCampaign < BaseMutation
    argument :id, ID, required: false
    argument :name, String, required: true
    argument :subject, String, required: true
    argument :preview_text, String, required: true
    argument :blocks, GraphQL::Types::JSON, required: true

    field :email_campaign, Types::EmailCampaignType, null: true
    field :errors, [ String ], null: false

    def resolve(id: nil, **attributes)
      admin = context[:current_admin]
      raise GraphQL::ExecutionError, NOT_AUTHORIZED_ERROR unless admin

      campaign = id ? ::EmailCampaign.find_by(id: id) : ::EmailCampaign.new(created_by_admin: admin)
      return { email_campaign: nil, errors: [ "Campaign not found" ] } unless campaign
      return { email_campaign: nil, errors: [ "Only a draft can be edited" ] } unless campaign.draft?

      if campaign.update(attributes)
        { email_campaign: campaign, errors: [] }
      else
        { email_campaign: nil, errors: campaign.errors.full_messages }
      end
    end
  end
end
