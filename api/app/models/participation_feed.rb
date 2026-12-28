# typed: true
# frozen_string_literal: true

# Other people's cards, invitations and registries that a user took part in, newest first.
# Things matched by email are only included once the user has confirmed that address.
class ParticipationFeed
  Item = Struct.new(:id, :kind, :role, :title, :from, :path, :happened_at, keyword_init: true)

  MAX_ITEMS = 100

  def initialize(user)
    @user = user
    @email = user.email.to_s.strip.downcase.presence if user.email_confirmed
  end

  # A thing appears once, under the first role found for it.
  def items
    found = received_cards + signed_cards + rsvps + votes + gifts
    found.uniq(&:id).sort_by(&:happened_at).reverse.first(MAX_ITEMS)
  end

  private

  def others_cards
    ::Card.where.not(user_id: @user.id).where(flagged_at: nil)
  end

  def others_invitations
    ::Invitation.where.not(user_id: @user.id).where(flagged_at: nil, deleted_at: nil)
  end

  def received_cards
    return [] unless @email

    CardRecipient.where(email: @email).joins(:card).merge(others_cards).includes(card: :user)
      .map { |sent| card_item(sent.card, "received", sent.created_at, "viewable") }
  end

  def signed_cards
    Message.not_flagged.where(user_id: @user.id).joins(:card).merge(others_cards).includes(card: :user)
      .map { |message| card_item(message.card, "signed", message.created_at, "editable") }
  end

  def rsvps
    scope = Rsvp.where(user_id: @user.id)
    scope = scope.or(Rsvp.where(guest_email: @email)) if @email
    roles = { "going" => "going", "maybe" => "maybe", "not-going" => "not_going" }

    scope.joins(:invitation).merge(others_invitations).includes(invitation: :user)
      .map { |rsvp| invitation_item(rsvp.invitation, roles.fetch(rsvp.status), rsvp.updated_at) }
  end

  def votes
    scope = PollVoter.where(user_id: @user.id)
    scope = scope.or(PollVoter.where(email: @email)) if @email

    scope.joins(:invitation).merge(others_invitations).includes(invitation: :user)
      .map { |voter| invitation_item(voter.invitation, "voted", voter.updated_at) }
  end

  # Guests claim gifts with an email and no account, so there is nothing else to match on.
  def gifts
    return [] unless @email

    WishListReservation.where(guest_email: @email)
      .joins(wish_list_item: :wish_list)
      .where(wish_lists: { visible: true })
      .where.not(wish_lists: { user_id: @user.id })
      .includes(wish_list_item: { wish_list: :user })
      # Bought before merely reserved, so a registry with both reads as bought.
      .sort_by { |reservation| reservation.purchased? ? 0 : 1 }
      .map do |reservation|
        list = T.must(T.must(reservation.wish_list_item).wish_list)
        Item.new(id: "registry-#{list.external_id}", kind: "registry",
                 role: reservation.purchased? ? "bought" : "reserved", title: list.title,
                 from: T.must(list.user).name, path: "/registry/#{list.external_id}",
                 happened_at: reservation.purchased_at || reservation.created_at)
      end
  end

  def card_item(card, role, happened_at, page)
    Item.new(id: "card-#{card.external_id}", kind: "card", role: role, title: card.title,
             from: card.user.name, path: "/card/#{card.external_id}/#{page}", happened_at: happened_at)
  end

  def invitation_item(invitation, role, happened_at)
    Item.new(id: "invitation-#{invitation.external_id}", kind: "invitation", role: role,
             title: invitation.title, from: invitation.user.name,
             path: "/invitation/#{invitation.external_id}", happened_at: happened_at)
  end
end
