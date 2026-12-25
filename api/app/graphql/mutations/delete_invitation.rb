# typed: true
# frozen_string_literal: true

module Mutations
  class DeleteInvitation < BaseMutation
    argument :external_id, String, required: true

    field :success, Boolean, null: false
    field :errors, [ String ], null: false

    def resolve(external_id:)
      user = context[:current_user]
      return { success: false, errors: [ "Not authenticated" ] } unless user

      # The owner and an org admin may delete; an ordinary member of the owning
      # organization may only see it. See OrganizationScoped#editable_by?.
      invitation = ::Invitation.find_by(external_id: external_id)
      return { success: false, errors: [ "Invitation not found" ] } unless invitation&.editable_by?(user)

      invitation.delete!
      { success: true, errors: [] }
    end
  end
end
