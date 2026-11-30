# typed: true
# frozen_string_literal: true

# Looks up a venue image for an invitation's place from the venue's own website
# (its og:image), so guests see the restaurant or park, not just its name. Free:
# no places API, just the page the venue publishes. Reuses WishListLinkPreview,
# which already fetches untrusted URLs safely (SSRF checks, timeouts, size cap).
# Best effort — no image is a fine outcome.
class FetchInvitationPlaceImageJob < ApplicationJob
  queue_as :default

  def perform(invitation_id, website)
    invitation = Invitation.find_by(id: invitation_id)
    place = invitation&.place
    # The host may have changed the location again while this was queued.
    return unless place && place["website"] == website

    image_url = WishListLinkPreview.fetch(website)&.image_url
    # https only: an http image on the https guest page would be blocked as mixed content.
    return unless image_url.to_s.start_with?("https://") && InvitationPlace.safe_url(image_url)

    invitation.update_column(:place, place.merge("image_url" => image_url))
  end
end
