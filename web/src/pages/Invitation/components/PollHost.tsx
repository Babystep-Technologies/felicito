/** The host's view while a poll is open: share the link, see the results, confirm the winners. */
import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { Link } from 'react-router-dom';
import { Toaster, toast } from 'sonner';
import { ArrowLeft, Copy, Eye, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import LoadingScreen from '@/components/Loading';
import { cn } from '@/lib/utils';
import {
  CLOSE_POLL,
  CONFIRM_POLL,
  GET_INVITATION_POLL,
  formatSlot,
  plural,
  type Poll,
} from '../pollData';
import KnownDetails, { type Known } from './KnownDetails';

const Choice: React.FC<{
  selected: boolean;
  onSelect: () => void;
  title: string;
  detail: string;
  share: number;
}> = ({ selected, onSelect, title, detail, share }) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onSelect}
    className={cn(
      'w-full rounded-xl border-2 border-ink p-3 text-left',
      selected ? 'bg-brand-green-soft text-[#1d1b2f] shadow-pop-sm' : 'bg-card'
    )}
  >
    <span className="flex flex-wrap justify-between gap-x-3">
      <span className="font-semibold">{title}</span>
      <span className="text-sm">{detail}</span>
    </span>
    <span className="mt-2 block h-2 overflow-hidden rounded-full border border-ink">
      <span className="block h-full bg-brand-green" style={{ width: `${share * 100}%` }} />
    </span>
  </button>
);

interface Props {
  externalId: string;
  title: string;
  onViewAsGuest: () => void;
  /** `final` once nothing is left to decide and the poll is now an invitation. */
  onConfirmed: (final: boolean) => void;
  known: Known;
}

const PollHost: React.FC<Props> = ({ externalId, title, onViewAsGuest, onConfirmed, known }) => {
  const { data, loading, refetch } = useQuery(GET_INVITATION_POLL, {
    variables: { externalId },
    fetchPolicy: 'network-only',
  });
  const [closePoll, { loading: closing }] = useMutation(CLOSE_POLL);
  const [confirmPoll, { loading: confirming }] = useMutation(CONFIRM_POLL);
  // Null until the host picks something else; until then the leading option is selected.
  const [timeChoice, setTimeChoice] = useState<string | null>(null);
  const [placeChoice, setPlaceChoice] = useState<string | null>(null);
  const poll: Poll | undefined = data?.invitation?.poll;

  if (!poll) return loading ? <LoadingScreen /> : null;

  const timeOpen = poll.timePoll && !poll.timeConfirmed;
  const placeOpen = poll.placePoll && !poll.placeConfirmed;
  const bothOpen = timeOpen && placeOpen;
  const timeId = timeChoice ?? poll.timeOptions.find(o => o.leading)?.id ?? null;
  const placeId = placeChoice ?? poll.placeOptions.find(o => o.leading)?.id ?? null;
  const topScore = Math.max(1, ...poll.timeOptions.map(o => o.score ?? 0));
  const topPoints = Math.max(1, ...poll.placeOptions.map(o => o.points ?? 0));

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/invitation/${externalId}`);
      toast.success('Poll link copied');
    } catch {
      toast.error('Could not copy the link');
    }
  };

  const close = async () => {
    try {
      const { data: result } = await closePoll({ variables: { input: { externalId } } });
      if (result.closePoll.errors.length > 0) toast.error(result.closePoll.errors.join(', '));
      else await refetch();
    } catch {
      toast.error('Could not close voting');
    }
  };

  const confirm = async (timeOptionId: string | null, placeOptionId: string | null) => {
    try {
      const { data: result } = await confirmPoll({
        variables: {
          input: { externalId, timeOptionId, placeOptionId },
        },
      });
      if (result.confirmPoll.errors.length > 0) toast.error(result.confirmPoll.errors.join(', '));
      else {
        const final = result.confirmPoll.invitation.state === 'confirmed';
        if (!final) {
          await refetch();
          toast.success(
            timeOptionId
              ? 'Time confirmed. Voting continues on the place.'
              : 'Place confirmed. Voting continues on the time.'
          );
        }
        onConfirmed(final);
      }
    } catch {
      toast.error('Could not confirm. Please try again.');
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6 px-4 py-8">
      <Toaster position="top-center" />
      <Link to="/dashboard" className="inline-flex items-center gap-2 text-muted-foreground">
        <ArrowLeft className="size-4" />
        Dashboard
      </Link>
      <header>
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          You're the host
        </p>
        <h1 className="text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {poll.voterCount} {poll.voterCount === 1 ? 'person has' : 'people have'} voted
          {poll.open
            ? poll.votingDeadline && ` · voting closes ${formatSlot(poll.votingDeadline)}`
            : ' · voting is closed'}
        </p>
      </header>

      <KnownDetails {...known} />

      <div className="flex flex-wrap gap-2">
        <Button onClick={copyLink}>
          <Copy />
          Copy link
        </Button>
        <Button variant="outline" onClick={onViewAsGuest}>
          <Eye />
          Vote / view as guest
        </Button>
        <Button asChild variant="outline">
          <Link to={`/invitation/${externalId}/edit`}>
            <Settings />
            Edit
          </Link>
        </Button>
        {poll.open && (
          <Button variant="outline" onClick={close} disabled={closing}>
            Close voting
          </Button>
        )}
      </div>

      {timeOpen && (
        <section className="space-y-2">
          <h2 className="text-xl">Time</h2>
          {poll.timeOptions.map(option => (
            <Choice
              key={option.id}
              selected={option.id === timeId}
              onSelect={() => setTimeChoice(option.id)}
              title={formatSlot(option.startsAt)}
              detail={`${option.yesCount} yes · ${option.ifNeedBeCount} if need be`}
              share={(option.score ?? 0) / topScore}
            />
          ))}
          {bothOpen && (
            <Button
              variant="outline"
              onClick={() => confirm(timeId, null)}
              disabled={confirming || !timeId}
            >
              Confirm time only
            </Button>
          )}
        </section>
      )}

      {placeOpen && (
        <section className="space-y-2">
          <h2 className="text-xl">Place</h2>
          {poll.placeOptions.map(option => (
            <Choice
              key={option.id}
              selected={option.id === placeId}
              onSelect={() => setPlaceChoice(option.id)}
              title={option.place.name ?? option.place.address ?? 'Place'}
              detail={`${plural(option.points, 'point')} · ${plural(option.firstChoiceCount, 'first choice')}`}
              share={(option.points ?? 0) / topPoints}
            />
          ))}
          {bothOpen && (
            <Button
              variant="outline"
              onClick={() => confirm(null, placeId)}
              disabled={confirming || !placeId}
            >
              Confirm place only
            </Button>
          )}
        </section>
      )}

      <Button
        size="lg"
        tone="green"
        className="w-full"
        onClick={() => confirm(timeOpen ? timeId : null, placeOpen ? placeId : null)}
        disabled={confirming}
      >
        {confirming ? 'Confirming…' : 'Confirm & send invite'}
      </Button>
      <p className="text-sm text-muted-foreground">
        This link becomes the invitation, and voters who left an email are told the final details.
      </p>
    </div>
  );
};

export default PollHost;
