# typed: true

# The visual identity applied to one outgoing email (#123).
#
# Wraps an optional Organization and answers every question the mailer layout
# asks. Each reader falls back to Felicito's own value, so an unbranded
# organization renders exactly like a personal send. The personal layout is
# pinned by spec/mailers/mailer_layout_spec.rb against a recorded fixture; treat
# a diff there as a change to every customer-facing email.
#
# Only structured fields live here, never raw customer HTML: these values are
# interpolated into email CSS and headers, and the models that supply them
# (Organization) validate their shape.
class MailerBrand
  extend T::Sig

  # Ink and paper: the app's outline color and its warm cream background.
  ACCENT_COLOR = "#1d1b2f"
  BODY_BACKGROUND = "#fff8ec"
  TEXT_COLOR = "#1d1b2f"
  LOGO_ALT = "Felicito Logo"

  sig { params(organization: T.nilable(Organization)).void }
  def initialize(organization: nil)
    @organization = organization
  end

  # Resolved lazily and memoized.
  sig { returns(T.nilable(String)) }
  def logo_url
    return @logo_url if defined?(@logo_url)

    @logo_url = T.let(organization_logo_url || felicito_logo_url, T.nilable(String))
  end

  sig { returns(String) }
  def logo_alt
    organization_logo_url ? T.must(@organization).name : LOGO_ALT
  end

  sig { returns(String) }
  def accent_color
    custom_accent_color || ACCENT_COLOR
  end

  # The organization's own accent, or nil. Buttons use it when set, and
  # otherwise take the email's mood color (see MailerHelper).
  sig { returns(T.nilable(String)) }
  def custom_accent_color
    @organization&.accent_color.presence
  end

  # Whether the top logo is an organization's, in which case the footer drops
  # the Felicito wordmark and shows only the organization's footer text.
  sig { returns(T::Boolean) }
  def organization_logo?
    !organization_logo_url.nil?
  end

  sig { returns(String) }
  def body_background
    BODY_BACKGROUND
  end

  sig { returns(String) }
  def text_color
    TEXT_COLOR
  end

  sig { returns(String) }
  def footer_text
    @organization&.email_footer_text.presence ||
      "© #{Time.now.year} BabyStep Technologies, Inc. All rights reserved."
  end

  # The address a recipient's reply goes to. nil leaves the header off entirely,
  # which is the Felicito default. `From` is never changed: we don't control a
  # customer's SPF/DKIM records, so sending as their domain would wreck
  # deliverability. See ApplicationMailer#brand_reply_to.
  sig { returns(T.nilable(String)) }
  def reply_to
    @organization&.email_reply_to.presence
  end

  private

  # An attached blob is known to exist, so this needs no availability check —
  # and must not make one (#123: no HTTP request when rendering a logo).
  sig { returns(T.nilable(String)) }
  def organization_logo_url
    return nil unless @organization&.logo&.attached?

    T.must(@organization).logo_url
  end

  # The Felicito wordmark, served by the web app beside the email drawings
  # (web/public/email). nil without a frontend URL (some test setups), which
  # leaves the logo out rather than rendering a broken image.
  sig { returns(T.nilable(String)) }
  def felicito_logo_url
    base = AppConfig.frontend_url
    return nil if base.blank?

    "#{base}/email/wordmark.png?v=#{MailerHelper::ASSET_VERSION}"
  end
end
