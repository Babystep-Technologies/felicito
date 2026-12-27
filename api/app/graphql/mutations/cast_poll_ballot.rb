# typed: false
# frozen_string_literal: true

module Mutations
  # A voter's whole ballot: it replaces whatever they answered before. Public, because guests
  # vote without an account unless the host requires login.
  class CastPollBallot < BaseMutation
    argument :external_id, String, required: true
    argument :name, String, required: false, description: "Required for guests."
    argument :email, String, required: false
    argument :voter_token, String, required: false, description: "A returning guest's token."
    argument :time_answers, [ Types::PollTimeAnswerInputType ], required: false
    argument :place_ranking, [ ID ], required: false, description: "Place option ids, first choice first."

    field :invitation, Types::InvitationType, null: true
    field :voter_token, String, null: true, description: "Guests keep this to edit their ballot."
    field :errors, [ String ], null: false

    def resolve(external_id:, name: nil, email: nil, voter_token: nil, time_answers: nil, place_ranking: nil)
      invitation = ::Invitation.find_by(external_id: external_id)
      return failure("Invitation not found") if invitation.nil? || invitation.flagged
      return failure("Voting is closed") if invitation.locked || !invitation.voting_open?

      user = context[:current_user]
      return failure("Log in to vote") if invitation.require_login_to_vote && !user

      answers = time_answers.to_a.to_h { |answer| [ answer[:option_id].to_i, answer[:response] ] }
      ranking = place_ranking.to_a.map(&:to_i).uniq
      unless (answers.keys - invitation.poll_time_option_ids).empty? &&
          (ranking - invitation.poll_place_option_ids).empty?
        return failure("That option is no longer part of this poll")
      end

      if (answers.any? && invitation.time_confirmed?) || (ranking.any? && invitation.place_confirmed?)
        return failure("The host has already decided part of this poll. Reload to vote on the rest.")
      end

      voter = find_voter(invitation, user, voter_token)
      voter.name = name.presence || voter.name.presence || user&.name.presence
      voter.email = email.presence || voter.email || user&.email

      ApplicationRecord.transaction do
        voter.save!
        # Votes on a decided part are kept as they were.
        replace_answers(voter, answers) unless time_answers.nil? || invitation.time_confirmed?
        replace_ranking(voter, ranking) unless place_ranking.nil? || invitation.place_confirmed?
      end

      { invitation: invitation.reload, voter_token: voter.device_token, errors: [] }
    rescue ActiveRecord::RecordInvalid => e
      { invitation: nil, voter_token: nil, errors: e.record.errors.full_messages }
    rescue ActiveRecord::RecordNotUnique
      failure("Your vote was already being saved. Try again.")
    end

    private

    # A signed-in voter is found by account, and claims a ballot they cast as a guest on this
    # device. A guest is found only by the server-issued token, never by name or email.
    def find_voter(invitation, user, token)
      guest = invitation.poll_voters.find_by(device_token: token, user_id: nil) if token.present?
      return guest || invitation.poll_voters.build(device_token: SecureRandom.urlsafe_base64(24)) unless user

      voter = invitation.poll_voters.find_by(user_id: user.id) || guest || invitation.poll_voters.build
      voter.user = user
      voter
    end

    def replace_answers(voter, answers)
      voter.poll_time_votes.delete_all
      answers.each { |option_id, response| voter.poll_time_votes.create!(poll_time_option_id: option_id, response: response) }
    end

    def replace_ranking(voter, ranking)
      voter.poll_place_votes.delete_all
      ranking.each.with_index(1) { |option_id, rank| voter.poll_place_votes.create!(poll_place_option_id: option_id, rank: rank) }
    end

    def failure(message)
      { invitation: nil, voter_token: nil, errors: [ message ] }
    end
  end
end
