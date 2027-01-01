# typed: false
# frozen_string_literal: true

# Building blocks for Felicito's "storybook card" emails: the same hand-drawn
# world as the app (ink outlines, solid brand colors, the product doodles).
#
# Every email opens with `email_hero(mood)`. The mood says what the email is
# about, and picks its color and drawing, so "you're going!" reads as a
# celebration while a sign-in code stays calm:
#
#   celebrate  yellow, the invitation party   RSVP going, event reminder, updates
#   gentle     soft blue, a cloud             RSVP maybe / can't make it
#   voting     yellow, a date poll            poll vote receipt and host notification
#   write      pink, friends signing a card   invite to sign a group card, join an org
#   for_you    blue, a 1-on-1 card            a card delivered to you
#   gifting    green, the registry gifts      registry claims and reminders
#   nudge      soft yellow, a 1-on-1 card     upcoming occasion reminder
#   account    soft blue, a paper plane       codes, password reset, credits, support
#
# The drawings are PNGs in web/public/email (mail apps such as Gmail don't show
# SVG), rendered from the app's own doodle components at 2x. Organization
# branding still wins where it applies: an organization's accent color colors
# the buttons and links instead of the mood color.
module MailerHelper
  INK = "#1d1b2f"
  PAPER = "#fff8ec"
  MUTED = "#5d5a70"
  # Bump when the PNGs in web/public/email change, so mail apps fetch the new ones.
  ASSET_VERSION = "1"

  # `color` fills buttons; `soft` backs labels and notes. The hero tile's own
  # background is baked into its PNG.
  MOODS = {
    celebrate: { color: "#ffc21a", soft: "#fff0c2", alt: "A party invitation under bunting" },
    gentle: { color: "#2b78ff", soft: "#dde9ff", alt: "A cloud and a little bird" },
    write: { color: "#ff5fc8", soft: "#ffe3f5", alt: "Friends signing a card together" },
    for_you: { color: "#2b78ff", soft: "#dde9ff", alt: "A card made just for you" },
    gifting: { color: "#1fb865", soft: "#d5f4e1", alt: "Wrapped gifts" },
    nudge: { color: "#ffc21a", soft: "#fff0c2", alt: "A card waiting to be written" },
    account: { color: "#2b78ff", soft: "#dde9ff", alt: "A paper plane" },
    # Animated: the calendar floats gently.
    voting: { color: "#ffc21a", soft: "#fff0c2", alt: "Friends voting on a date", image: "hero-voting.gif" }
  }.freeze

  def email_asset_url(file)
    "#{AppConfig.frontend_url}/email/#{file}?v=#{ASSET_VERSION}"
  end

  # The color tile and drawing at the top of the card. Also sets the mood the
  # rest of the email's buttons and labels follow.
  def email_hero(mood)
    @email_mood = MOODS.fetch(mood)
    src = email_asset_url(@email_mood.fetch(:image) { "hero-#{mood.to_s.tr('_', '-')}.png" })
    tag.tr do
      tag.td(style: "padding: 0 0 22px 0;") do
        tag.img(src: src, width: 560, alt: @email_mood[:alt],
                style: "display: block; width: 100%; max-width: 560px; height: auto; border: 0; border-radius: 18px;")
      end
    end
  end

  # Everything below the hero. The layout's card is a table, so the body is a row.
  def email_body(&block)
    tag.tr do
      tag.td(capture(&block), class: "card-body", style: "padding: 0 6px 6px 6px; color: #{INK};")
    end
  end

  # A small outlined pill above the headline, naming what this email is about.
  def email_eyebrow(text)
    soft = email_mood[:soft]
    tag.p(style: "margin: 0 0 12px 0;") do
      tag.span(text, class: "eyebrow",
                     style: "display: inline-block; background-color: #{soft}; border: 2px solid #{INK}; border-radius: 999px; " \
                            "padding: 3px 10px; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #{INK};")
    end
  end

  def email_heading(text)
    tag.h1(text, class: "headline")
  end

  # Label/value rows separated by dashed ink lines. Rows with a blank value are
  # skipped, so a template can list optional details without its own ifs.
  def email_details(rows)
    rows = rows.reject { |(_, value)| value.blank? }
    return "".html_safe if rows.empty?

    tag.table(class: "details", role: "presentation", width: "100%", cellpadding: 0, cellspacing: 0,
              style: "border-collapse: collapse; border-top: 2px dashed #{INK}; margin: 4px 0 20px 0;") do
      safe_join(rows.map do |(label, value)|
        tag.tr do
          tag.td(label, class: "detail-label",
                        style: "padding: 10px 12px 10px 0; border-bottom: 2px dashed #{INK}; width: 104px; vertical-align: top; " \
                               "font-size: 12px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #{INK};") +
            tag.td(value, class: "detail-value",
                          style: "padding: 10px 0; border-bottom: 2px dashed #{INK}; vertical-align: top; color: #{INK};")
        end
      end)
    end
  end

  # The main call to action: a solid pill in the mood color (or the
  # organization's accent) with an ink outline and a hard ink shadow.
  def email_button(label, url)
    background = @brand&.custom_accent_color || email_mood[:color]
    tag.table(role: "presentation", cellpadding: 0, cellspacing: 0, style: "margin: 4px 0 20px 0;") do
      tag.tr do
        tag.td(style: "border-radius: 999px; background-color: #{background};") do
          link_to(label, url, class: "primary-button",
                              style: "display: inline-block; background-color: #{background}; color: #{text_color_on(background)}; " \
                                     "border: 2px solid #{INK}; border-radius: 999px; padding: 12px 26px; font-size: 16px; " \
                                     "font-weight: 700; text-decoration: none; box-shadow: 3px 3px 0 #{INK};")
        end
      end
    end
  end

  # Quieter outlined pills, for secondary actions that sit side by side.
  def email_secondary_buttons(links, html_class: "secondary-button")
    tag.p(style: "margin: 0 0 20px 0;") do
      safe_join(links.map do |label, url|
        link_to(label, url, class: html_class,
                            style: "display: inline-block; margin: 0 8px 8px 0; background-color: #ffffff; color: #{INK}; " \
                                   "border: 2px solid #{INK}; border-radius: 999px; padding: 8px 16px; font-size: 14px; " \
                                   "font-weight: 700; text-decoration: none;")
      end)
    end
  end

  # A note from a person (a guest's message, the host's reminder note), set on
  # the mood's soft color like a sticky note.
  def email_note(text, by: nil, title: nil)
    tag.table(role: "presentation", width: "100%", cellpadding: 0, cellspacing: 0, style: "margin: 4px 0 20px 0;") do
      tag.tr do
        tag.td(style: "background-color: #{email_mood[:soft]}; border: 2px solid #{INK}; border-radius: 14px; padding: 14px 16px;") do
          (title.present? ? tag.div(title, style: "font-weight: 700; margin-bottom: 4px; color: #{INK};") : "".html_safe) +
            tag.div(text, style: "white-space: pre-line; color: #{INK};") +
            (by.present? ? tag.div("— #{by}", style: "margin-top: 8px; font-size: 13px; color: #{MUTED};") : "".html_safe)
        end
      end
    end
  end

  # A one-time code, big and spaced, in a dashed box.
  # `size` is for codes longer than a six-digit one, so they stay on one line.
  def email_code(code, size: 32)
    tag.table(role: "presentation", width: "100%", cellpadding: 0, cellspacing: 0, style: "margin: 4px 0 20px 0;") do
      tag.tr do
        tag.td(code, class: "code",
                     style: "border: 2px dashed #{INK}; border-radius: 16px; padding: 18px; text-align: center; " \
                            "font-family: 'DM Mono', Menlo, Consolas, monospace; font-size: #{size}px; letter-spacing: 0.18em; color: #{INK};")
      end
    end
  end

  def email_fine_print(text = nil, &block)
    tag.p(text || capture(&block), class: "fine-print")
  end

  private

  def email_mood
    @email_mood || MOODS[:account]
  end

  # Ink on light colors, white on dark ones, so any organization accent stays readable.
  def text_color_on(hex)
    r, g, b = hex.delete("#").scan(/../).map { |c| c.to_i(16) / 255.0 }
    return INK if r.nil? || g.nil? || b.nil?

    luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
    luminance > 0.45 ? INK : "#ffffff"
  end
end
