# typed: true

module Mutations
  class InviteToCard < BaseMutation
    argument :card_id, ID, required: true
    argument :emails, [ String ], required: true
    argument :kind, String, required: true # "collaborate" or "view"

    field :success, Boolean, null: false

    def resolve(card_id:, emails:, kind:)
      card = Card.find_by(external_id: card_id)
      raise GraphQL::ExecutionError, NOT_AUTHORIZED_ERROR unless card && may_invite?(card)

      emails.each do |email|
        if kind == "collaborate"
          CardMailer.collaborator_invite(email, card).deliver_later
        elsif kind == "view"
          CardMailer.viewer_invite(email, card).deliver_later
          CardRecipient.record(card, email)
        end
      end

      { success: true }
    end

    private

    # The people whose dashboard offers Share: the card's creator, and members of the
    # organization that owns it.
    def may_invite?(card)
      user = context[:current_user]
      return false unless user

      card.user_id == user.id || org_member?(card.owning_organization)
    end
  end
end
