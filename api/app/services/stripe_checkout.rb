# typed: true

# The vocabulary of a Stripe Checkout session's `metadata`: written by
# Mutations::CreateStripeCheckoutSession when the session is created, read back
# by StripeWebhooksController when Stripe reports it completed.
#
# It lives apart from both because it *is* the contract between them. The two
# halves run minutes apart in different processes, and when the webhook fires
# this hash is all it has to tell which product a purchase was for.
#
# `product` is an explicit discriminator rather than something inferred from the
# price id. Price ids get added and rotated in the Stripe dashboard, and
# a mis-mapped price would silently credit the wrong ledger; an unrecognized
# `product` is refused instead.
module StripeCheckout
  # The ordinary credit product — digital cards, priced by the existing table in
  # StripeWebhooksController.
  CREDITS_PRODUCT = "credits"

  PRODUCTS = [ CREDITS_PRODUCT ].freeze

  # The credit packs on sale: price in US cents => credits issued. The webhook
  # reads it to bank a purchase; the admin briefing reads it backwards, since
  # the ledgers record credits and not money. Changing a price means keeping
  # the old one readable for past sales.
  CREDIT_PACKS = { 300 => 1, 1200 => 5, 2000 => 10 }.freeze

  # Which product a completed session was for.
  #
  # A session with no `product` key is a credit purchase: sessions created
  # before the `product` key existed may still be in flight, and they have to
  # keep working. Returns the raw string for anything else so the caller can
  # refuse it by name rather than silently guessing a ledger.
  def self.product_for(metadata)
    value = metadata && metadata["product"]
    value.presence || CREDITS_PRODUCT
  end
end
