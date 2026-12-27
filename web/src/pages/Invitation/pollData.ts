import { gql } from '@apollo/client';
import { INVITATION_PLACE_FIELDS, type InvitationPlace } from '@/types/invitationPlace';

export type TimeResponse = 'YES' | 'IF_NEED_BE';

interface PollVote {
  voterId: string;
  voterName: string;
  response: TimeResponse | null;
}

interface PollOption {
  id: string;
  votes: PollVote[];
  leading: boolean;
  chosen: boolean;
}

export interface TimeOption extends PollOption {
  startsAt: string;
  // Null while results are hidden from this viewer.
  yesCount: number | null;
  ifNeedBeCount: number | null;
  score: number | null;
}

export interface PlaceOption extends PollOption {
  place: InvitationPlace;
  points: number | null;
  firstChoiceCount: number | null;
}

export interface Poll {
  open: boolean;
  timePoll: boolean;
  placePoll: boolean;
  timeConfirmed: boolean;
  placeConfirmed: boolean;
  votingDeadline: string | null;
  requireLoginToVote: boolean;
  hideResultsUntilClosed: boolean;
  slotDurationMinutes: number;
  voterCount: number;
  timeOptions: TimeOption[];
  placeOptions: PlaceOption[];
  myBallot: {
    voterId: string;
    name: string;
    email: string | null;
    timeAnswers: { response: TimeResponse; optionId: string }[];
    placeRanking: string[];
  } | null;
}

export const GET_INVITATION_POLL = gql`
  query GetInvitationPoll($externalId: String!, $voterToken: String) {
    invitation(externalId: $externalId) {
      id
      externalId
      poll {
        open
        timePoll
        placePoll
        timeConfirmed
        placeConfirmed
        votingDeadline
        requireLoginToVote
        hideResultsUntilClosed
        slotDurationMinutes
        voterCount
        timeOptions {
          id
          startsAt
          yesCount
          ifNeedBeCount
          score
          leading
          chosen
          votes {
            voterId
            voterName
            response
          }
        }
        placeOptions {
          id
          points
          firstChoiceCount
          leading
          chosen
          place {
            ${INVITATION_PLACE_FIELDS}
          }
          votes {
            voterId
            voterName
          }
        }
        myBallot(voterToken: $voterToken) {
          voterId
          name
          email
          placeRanking
          timeAnswers {
            optionId
            response
          }
        }
      }
    }
  }
`;

export const CAST_POLL_BALLOT = gql`
  mutation CastPollBallot($input: CastPollBallotInput!) {
    castPollBallot(input: $input) {
      voterToken
      errors
    }
  }
`;

export const CLOSE_POLL = gql`
  mutation ClosePoll($input: ClosePollInput!) {
    closePoll(input: $input) {
      errors
    }
  }
`;

export const CONFIRM_POLL = gql`
  mutation ConfirmPoll($input: ConfirmPollInput!) {
    confirmPoll(input: $input) {
      # No id on purpose: the page refetches, rather than showing a half-updated invitation.
      invitation {
        state
      }
      errors
    }
  }
`;

export const voterTokenKey = (externalId: string) => `felicito_poll_${externalId}`;

export const plural = (count: number | null, word: string) =>
  `${count} ${word}${count === 1 ? '' : 's'}`;

/** A poll time in the viewer's own timezone, e.g. "Sat, Jan 9, 6:00 PM PST". */
export const formatSlot = (iso: string) =>
  new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(new Date(iso));
