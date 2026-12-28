# typed: true

module Queries
  # The admin dashboard's home screen: what is waiting on staff, how the last
  # complete day compared with the one before, and the latest things that
  # happened. Days are UTC calendar days, as in Queries::AdminMetrics.
  class AdminBriefing < BaseQuery
    type Types::AdminBriefingType, null: false

    RECENT_LIMIT = 8
    CHARGEBACK_LOOKBACK = 7.days
    LEDGERS = [ ::Credit, ::OrganizationCredit ].freeze

    def resolve
      admin = context[:current_admin]
      raise GraphQL::ExecutionError, NOT_AUTHORIZED_ERROR unless admin

      open_tickets = ::SupportTicket.where(status: ::SupportTicket::OPEN)

      {
        open_ticket_count: open_tickets.count,
        oldest_open_ticket_waiting_since: open_tickets.minimum(Arel.sql("COALESCE(last_customer_reply_at, created_at)")),
        chargeback_count: LEDGERS.sum { |ledger| ledger.where(reason: "chargeback", created_at: CHARGEBACK_LOOKBACK.ago..).count },
        yesterday: day(Date.current - 1),
        day_before: day(Date.current - 2),
        recent: recent
      }
    end

    private

    def day(date)
      range = date.all_day

      {
        date: date,
        active_users: ::UserDailyActivity.where(activity_date: date).count,
        new_users: ::User.where(created_at: range).count,
        created: [ ::Card, ::Invitation, ::WishList ].sum { |model| model.where(created_at: range).count },
        sales_cents: LEDGERS.sum { |ledger| sales_cents(ledger.where(created_at: range)) }
      }
    end

    def purchases(scope)
      scope.where(reason: "purchase").where.not(stripe_session_id: nil)
    end

    def sales_cents(scope)
      purchases(scope).group(:amount).count.sum { |credits, count| price_of(credits) * count }
    end

    def price_of(credits)
      ::StripeCheckout::CREDIT_PACKS.key(credits) || 0
    end

    # Each source is limited on its own, so the merge never loads more than a
    # handful of rows however busy one of them is.
    def recent
      events = recent_signups + recent_products + recent_purchases + recent_tickets
      events.sort_by { |event| event[:occurred_at] }.reverse.first(RECENT_LIMIT)
    end

    def latest(scope)
      scope.order(created_at: :desc).limit(RECENT_LIMIT)
    end

    def recent_signups
      latest(::User.all).map { |user| event("signup", user, user.email, user_id: user.id) }
    end

    def recent_products
      cards = latest(::Card.all).map do |card|
        kind = card.kind == "one_on_one" ? "one_on_one_card" : "group_card"
        event(kind, card, card.title, external_id: card.external_id)
      end
      invitations = latest(::Invitation.all).map do |invitation|
        event("invitation", invitation, invitation.title, external_id: invitation.external_id)
      end
      registries = latest(::WishList.all).map do |registry|
        event("registry", registry, registry.title, user_id: registry.user_id)
      end

      cards + invitations + registries
    end

    def recent_purchases
      LEDGERS.flat_map do |ledger|
        latest(purchases(ledger.all)).map do |row|
          owner = row.is_a?(::Credit) ? { user_id: row.user_id } : { organization_id: row.organization_id }
          event("purchase", row, nil, amount_cents: price_of(row.amount), **owner)
        end
      end
    end

    def recent_tickets
      latest(::SupportTicket.all).map do |ticket|
        event("support_ticket", ticket, ticket.subject, external_id: ticket.external_id)
      end
    end

    def event(kind, record, title, **target)
      { id: "#{record.class.name}-#{record.id}", kind: kind, title: title, occurred_at: record.created_at, **target }
    end
  end
end
