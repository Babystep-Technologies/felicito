# typed: true

module Mutations
  # Only drafts: anything that has been sent stays on record.
  class DeleteEmailCampaign < BaseMutation
    argument :id, ID, required: true

    field :success, Boolean, null: false
    field :errors, [ String ], null: false

    def resolve(id:)
      raise GraphQL::ExecutionError, NOT_AUTHORIZED_ERROR unless context[:current_admin]

      campaign = ::EmailCampaign.find_by(id: id)
      return { success: false, errors: [ "Campaign not found" ] } unless campaign
      return { success: false, errors: [ "Only a draft can be deleted" ] } unless campaign.draft?

      campaign.destroy!
      { success: true, errors: [] }
    end
  end
end
