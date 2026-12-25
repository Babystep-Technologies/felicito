/**
 * The host's guest list: who said yes, maybe and no. Three tiles count each answer; on a phone
 * they work as tabs over one list, and from tablet width up each answer gets its own column.
 * `?show=maybe` (or going / not-going) opens on that answer, so emails and the summary tiles can
 * link straight to it. Only the host gets the list from the API, so anyone else is sent to the
 * invitation itself.
 */
import React from 'react';
import { gql, useQuery } from '@apollo/client';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { format, formatDistanceToNowStrict, parseISO } from 'date-fns';
import { ArrowLeft, Download, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import LoadingScreen from '@/components/Loading';
import RemindGuests from './components/RemindGuests';
import StatusIcon from './components/StatusIcon';
import {
  EMPTY_RSVP_COUNTS,
  STATUSES,
  STATUS_LOOK,
  exportRsvpsToCsv,
  initialsOf,
  isRsvpStatus,
  peopleIn,
  type GuestRsvp,
  type RsvpStatus,
} from './guestListData';

const GET_GUEST_LIST = gql`
  query GetInvitationGuestList($externalId: String!) {
    invitation(externalId: $externalId) {
      id
      externalId
      title
      eventDate
      state
      eventTime
      viewerCanEdit
      nextReminderAt
      rsvps {
        id
        guestName
        guestEmail
        status
        plusOne
        additionalGuestsCount
        plusOneName
        message
        createdAt
      }
      rsvpCounts {
        going
        maybe
        notGoing
        total
        totalAttendees
      }
    }
  }
`;

const repliedWhen = (createdAt: string) => {
  const date = new Date(createdAt);
  const days = (Date.now() - date.getTime()) / 86_400_000;
  return days < 7 ? `${formatDistanceToNowStrict(date)} ago` : format(date, 'MMM d');
};

const tileSubtitle = (status: RsvpStatus, rsvps: GuestRsvp[]) => {
  if (status === 'not-going') return "can't make it";
  const people = peopleIn(rsvps);
  return `${people} ${people === 1 ? 'person' : 'people'}`;
};

const GuestCard: React.FC<{ rsvp: GuestRsvp; status: RsvpStatus }> = ({ rsvp, status }) => {
  const extra = rsvp.additionalGuestsCount || 0;
  return (
    <li className="flex gap-3 rounded-[18px_22px_16px_20px] border-2 border-ink bg-card p-4">
      <div
        aria-hidden="true"
        className={`${STATUS_LOOK[status].soft} flex h-11 w-11 flex-none items-center justify-center rounded-full border-2 border-ink text-sm font-bold text-[#1d1b2f]`}
      >
        {initialsOf(rsvp.guestName)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate text-base font-bold">{rsvp.guestName}</span>
          <span className="flex-none text-xs text-muted-foreground">
            {repliedWhen(rsvp.createdAt)}
          </span>
        </div>
        {extra > 0 && (
          <div className="mt-0.5 text-sm font-bold">
            +{extra}
            {rsvp.plusOneName ? ` · ${rsvp.plusOneName}` : ''}
          </div>
        )}
        <a
          href={`mailto:${rsvp.guestEmail}`}
          className="mt-1 inline-flex max-w-full items-center gap-1 text-sm text-muted-foreground hover:underline"
        >
          <Mail className="h-3 w-3 flex-none" aria-hidden="true" />
          <span className="truncate">{rsvp.guestEmail}</span>
        </a>
        {rsvp.message && (
          <p className="mt-2 whitespace-pre-line rounded-xl border-[1.5px] border-dashed border-ink bg-background px-3 py-2 text-sm">
            “{rsvp.message}”
          </p>
        )}
      </div>
    </li>
  );
};

const GuestColumn: React.FC<{ status: RsvpStatus; rsvps: GuestRsvp[] }> = ({ status, rsvps }) =>
  rsvps.length === 0 ? (
    <p className="rounded-2xl border-2 border-dashed border-ink/40 p-6 text-center text-sm text-muted-foreground">
      {STATUS_LOOK[status].empty}
    </p>
  ) : (
    <ul className="space-y-3">
      {rsvps.map(rsvp => (
        <GuestCard key={rsvp.id} rsvp={rsvp} status={status} />
      ))}
    </ul>
  );

const GuestList: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get('show');
  const selected: RsvpStatus = isRsvpStatus(requested) ? requested : 'going';

  const { data, loading } = useQuery(GET_GUEST_LIST, {
    variables: { externalId: id },
    skip: !id,
    fetchPolicy: 'cache-and-network',
  });
  const invitation = data?.invitation;

  if (loading && !invitation) return <LoadingScreen />;
  if (!id || !invitation) return <Navigate to="/" replace />;
  // No guest list until the poll is confirmed.
  if (!invitation.viewerCanEdit || invitation.state === 'polling')
    return <Navigate to={`/invitation/${id}`} replace />;

  const rsvps: GuestRsvp[] = [...invitation.rsvps].sort(
    (a: GuestRsvp, b: GuestRsvp) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
  );
  const byStatus = Object.fromEntries(
    STATUSES.map(status => [status, rsvps.filter(r => r.status === status)])
  ) as Record<RsvpStatus, GuestRsvp[]>;
  const counts = invitation.rsvpCounts ?? EMPTY_RSVP_COUNTS;

  const select = (status: RsvpStatus) =>
    setSearchParams(status === 'going' ? {} : { show: status }, { replace: true });

  const tile = (status: RsvpStatus, interactive: boolean) => {
    const look = STATUS_LOOK[status];
    const on = interactive && status === selected;
    const body = (
      <>
        <span className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider sm:text-sm">
          <StatusIcon status={status} />
          {look.label}
        </span>
        <span className="font-display text-4xl leading-none">{byStatus[status].length}</span>
        <span className="text-xs font-medium">{tileSubtitle(status, byStatus[status])}</span>
      </>
    );
    const base =
      'flex min-h-28 w-full flex-col items-start justify-between gap-1 rounded-[18px_22px_16px_20px] border-2 border-ink p-3 text-left text-[#1d1b2f]';
    if (!interactive) return <div className={`${base} ${look.fill} shadow-pop`}>{body}</div>;
    return (
      <button
        type="button"
        aria-pressed={on}
        onClick={() => select(status)}
        className={`${base} transition-transform ${
          on ? `${look.fill} -translate-x-0.5 -translate-y-0.5 shadow-pop` : look.soft
        }`}
      >
        {body}
      </button>
    );
  };

  const when = format(parseISO(invitation.eventDate), 'EEE, MMM d');

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:py-8">
        <Link
          to={`/invitation/${id}`}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {invitation.title}
        </Link>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl">Guest list</h1>
            <p className="mt-1 text-muted-foreground">
              {when} · {counts.total} {counts.total === 1 ? 'reply' : 'replies'} ·{' '}
              {counts.totalAttendees} {counts.totalAttendees === 1 ? 'person' : 'people'} coming
            </p>
          </div>
          {rsvps.length > 0 && (
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => exportRsvpsToCsv(rsvps, invitation.title)}
            >
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          )}
        </div>

        {/* Phone: the tiles are tabs over one list. */}
        <div className="space-y-5 md:hidden">
          <div className="grid grid-cols-3 gap-2.5">
            {STATUSES.map(status => (
              <React.Fragment key={status}>{tile(status, true)}</React.Fragment>
            ))}
          </div>
          <section aria-label={STATUS_LOOK[selected].heading} className="space-y-3">
            <h2 className="font-display text-2xl">{STATUS_LOOK[selected].heading}</h2>
            <GuestColumn status={selected} rsvps={byStatus[selected]} />
          </section>
        </div>

        {/* Tablet and up: a column per answer, each headed by its tile. */}
        <div className="hidden gap-5 md:grid md:grid-cols-3">
          {STATUSES.map(status => (
            <section key={status} aria-label={STATUS_LOOK[status].heading} className="space-y-4">
              {tile(status, false)}
              <GuestColumn status={status} rsvps={byStatus[status]} />
            </section>
          ))}
        </div>

        <RemindGuests
          invitationExternalId={invitation.externalId}
          eventDate={invitation.eventDate}
          going={counts.going}
          maybe={counts.maybe}
          nextReminderAt={invitation.nextReminderAt}
        />
      </div>
    </div>
  );
};

export default GuestList;
