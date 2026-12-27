# typed: true
# frozen_string_literal: true

# Enqueued with `wait_until: voting_deadline` when a poll is created. Closing only records that
# voting ended: nothing is confirmed until the host does it.
class ClosePollJob < ApplicationJob
  queue_as :default

  def perform(invitation_id)
    invitation = Invitation.find_by(id: invitation_id)
    return unless invitation&.polling? && invitation.closed_at.nil?

    # A job left over from an earlier deadline must not close the poll early.
    deadline = invitation.voting_deadline
    return if deadline.nil? || deadline.future?

    invitation.update_column(:closed_at, deadline)
  end
end
