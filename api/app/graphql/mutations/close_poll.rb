# typed: false
# frozen_string_literal: true

module Mutations
  # The host ends voting early. Nothing is confirmed until confirmPoll.
  class ClosePoll < BaseMutation
    argument :external_id, String, required: true

    field :invitation, Types::InvitationType, null: true
    field :errors, [ String ], null: false

    def resolve(external_id:)
      user = context[:current_user]
      return { invitation: nil, errors: [ NOT_AUTHENTICATED_ERROR ] } unless user

      invitation = ::Invitation.find_by(external_id: external_id)
      return { invitation: nil, errors: [ "Invitation not found" ] } unless invitation&.editable_by?(user)
      return { invitation: nil, errors: [ "This poll is already confirmed" ] } unless invitation.polling?

      invitation.update!(closed_at: invitation.closed_at || Time.current)
      { invitation: invitation, errors: [] }
    end
  end
end
