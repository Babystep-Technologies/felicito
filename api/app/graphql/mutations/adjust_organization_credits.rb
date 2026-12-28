# typed: true

module Mutations
  # A signed change to an organization's shared pool with a reason staff have to
  # type (#180): positive adds credits, negative takes them back. Rows use the
  # same event kinds and actor keys as GrantOrganizationCredits and
  # CorrectOrganizationCredits, so the ledger can name the admin behind them.
  # The reason goes in the `reason` column, which the organization's own admins
  # see on their credits page.
  #
  # Unlike CorrectOrganizationCredits, this refuses to take the pool below zero.
  #
  # Gated on the internal-admin JWT, like every other internal-admin write.
  class AdjustOrganizationCredits < Mutations::BaseMutation
    NOT_FOUND_ERROR = "Organization not found"
    BLANK_REASON_ERROR = "Reason is required"
    ZERO_AMOUNT_ERROR = "Amount must not be zero"
    INSUFFICIENT_BALANCE_ERROR = "Not enough credits in the pool"

    argument :organization_id, ID, required: true
    argument :amount, Integer, required: true
    argument :reason, String, required: true

    field :organization, Types::AdminOrganizationType, null: true
    field :errors, [ String ], null: false

    def resolve(organization_id:, amount:, reason:)
      admin = context[:current_admin]
      raise GraphQL::ExecutionError, NOT_AUTHORIZED_ERROR unless admin

      # Archived organizations are out of Organization's default scope, so this
      # reads as not-found for them too — the same answer the list and detail
      # queries give.
      organization = Organization.find_by(id: organization_id)
      return failure([ NOT_FOUND_ERROR ]) unless organization
      return failure([ ZERO_AMOUNT_ERROR ]) if amount.zero?
      return failure([ BLANK_REASON_ERROR ]) if reason.blank?

      ActiveRecord::Base.transaction do
        # Locks the organization row for the duration of the transaction, the
        # same guard Organization#allocate_credits! uses, so two corrections in
        # flight at once can't both pass the balance check and overdraw the pool.
        organization.lock!
        if organization.credit_balance + amount < 0
          raise Organization::InsufficientPoolCreditsError
        end

        organization.organization_credits.create!(
          amount: amount,
          reason: reason,
          events: [ adjustment_event(organization: organization, admin: admin, amount: amount, reason: reason) ]
        )
      end

      { organization: organization.reload, errors: [] }
    rescue Organization::InsufficientPoolCreditsError
      failure([ INSUFFICIENT_BALANCE_ERROR ])
    rescue ActiveRecord::RecordInvalid => e
      failure(e.record.errors.full_messages)
    end

    private

    def adjustment_event(organization:, admin:, amount:, reason:)
      kind, actor_key = amount.positive? ? %w[admin_grant granted_by_admin_id] : %w[admin_correction corrected_by_admin_id]

      {
        event_kind: kind,
        event_happened_at: Time.now.utc.iso8601(3),
        event_data: {
          organization_id: organization.id,
          actor_key => admin.id,
          amount: amount,
          reason: reason
        }
      }
    end

    def failure(errors)
      { organization: nil, errors: errors }
    end
  end
end
