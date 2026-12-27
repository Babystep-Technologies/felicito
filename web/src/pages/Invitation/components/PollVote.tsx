/** The guest's side of a poll: times, places and their name on one page. */
import React, { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { Link } from 'react-router-dom';
import { Toaster, toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import LoadingScreen from '@/components/Loading';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { mapsSearchUrl } from '@/types/invitationPlace';
import {
  CAST_POLL_BALLOT,
  GET_INVITATION_POLL,
  formatSlot,
  plural,
  voterTokenKey,
  type Poll,
  type TimeResponse,
} from '../pollData';
import KnownDetails, { type Known } from './KnownDetails';

const NEXT: Record<string, TimeResponse | undefined> = { '': 'YES', YES: 'IF_NEED_BE' };
const LABEL: Record<string, string> = { '': '—', YES: 'Yes', IF_NEED_BE: 'If need be' };

interface Props {
  externalId: string;
  title: string;
  description?: string | null;
  coverImageUrl?: string | null;
  hostBar?: React.ReactNode;
  known: Known;
}

const PollVote: React.FC<Props> = ({
  externalId,
  title,
  description,
  coverImageUrl,
  hostBar,
  known,
}) => {
  const { user } = useAuth();
  const [token, setToken] = useState(() => localStorage.getItem(voterTokenKey(externalId)));
  const { data, loading, refetch } = useQuery(GET_INVITATION_POLL, {
    variables: { externalId, voterToken: token },
    fetchPolicy: 'network-only',
  });
  const [castBallot, { loading: saving }] = useMutation(CAST_POLL_BALLOT);
  const poll: Poll | undefined = data?.invitation?.poll;

  const [answers, setAnswers] = useState<Record<string, TimeResponse>>({});
  const [ranking, setRanking] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  // A returning voter starts from what they chose last time.
  const ballot = poll?.myBallot;
  useEffect(() => {
    if (!ballot) return;
    setAnswers(Object.fromEntries(ballot.timeAnswers.map(a => [a.optionId, a.response])));
    setRanking(ballot.placeRanking);
    setName(ballot.name);
    setEmail(ballot.email ?? '');
  }, [ballot]);

  if (!poll) return loading ? <LoadingScreen /> : null;

  const needsLogin = poll.requireLoginToVote && !user;
  const canVote = poll.open && !needsLogin;
  const resultsHidden = poll.hideResultsUntilClosed && poll.open;
  // A part the host has already decided is shown with the known details, not voted on.
  const votingOnTime = poll.timePoll && !poll.timeConfirmed;
  const votingOnPlace = poll.placePoll && !poll.placeConfirmed;

  const cycle = (id: string) =>
    setAnswers(current => {
      const next = NEXT[current[id] ?? ''];
      const rest = { ...current };
      if (next) rest[id] = next;
      else delete rest[id];
      return rest;
    });

  const rank = (id: string) =>
    setRanking(current =>
      current.includes(id) ? current.filter(r => r !== id) : [...current, id]
    );

  const submit = async () => {
    if (!user && !name.trim()) {
      toast.error('Please enter your name');
      return;
    }
    try {
      const { data: result } = await castBallot({
        variables: {
          input: {
            externalId,
            name: name.trim() || null,
            email: email.trim() || null,
            voterToken: token,
            ...(votingOnTime && {
              timeAnswers: Object.entries(answers).map(([optionId, response]) => ({
                optionId,
                response,
              })),
            }),
            ...(votingOnPlace && { placeRanking: ranking }),
          },
        },
      });
      const { errors, voterToken } = result.castPollBallot;
      if (errors.length > 0) {
        toast.error(errors.join(', '));
        // The poll may have moved on (part of it decided, or closed) since this page loaded.
        await refetch();
        return;
      }
      if (voterToken) {
        localStorage.setItem(voterTokenKey(externalId), voterToken);
        setToken(voterToken);
      }
      await refetch({ externalId, voterToken });
      toast.success('Your votes are saved. You can change them until voting closes.');
    } catch {
      toast.error('Could not save your votes. Please try again.');
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6 px-4 py-8">
      <Toaster position="top-center" />
      {hostBar}
      {coverImageUrl && (
        <img
          src={coverImageUrl}
          alt=""
          className="h-48 w-full rounded-2xl border-2 border-ink object-cover"
        />
      )}
      <header>
        <h1 className="text-3xl sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 whitespace-pre-wrap">{description}</p>}
        <p className="mt-2 text-sm text-muted-foreground">
          {poll.voterCount} {poll.voterCount === 1 ? 'person has' : 'people have'} voted
          {poll.open
            ? poll.votingDeadline && ` · voting closes ${formatSlot(poll.votingDeadline)}`
            : ' · voting is closed'}
        </p>
        {resultsHidden && (
          <p className="text-sm text-muted-foreground">Results are hidden until voting closes.</p>
        )}
      </header>

      <KnownDetails {...known} />

      {needsLogin && poll.open && (
        <div className="space-y-2 rounded-xl border-2 border-ink bg-brand-yellow-soft p-4 text-[#1d1b2f]">
          <p className="font-semibold">The host asks you to log in to vote.</p>
          <Button asChild>
            <Link to={`/sign_in?redirect=${encodeURIComponent(`/invitation/${externalId}`)}`}>
              Log in to vote
            </Link>
          </Button>
        </div>
      )}

      {votingOnTime && (
        <section className="space-y-2">
          <h2 className="text-xl">When works?</h2>
          {poll.timeOptions.map(option => {
            const answer = answers[option.id] ?? '';
            return (
              <div
                key={option.id}
                className="flex items-center justify-between gap-3 rounded-xl border-2 border-ink bg-card p-3"
              >
                <div className="min-w-0">
                  <p className="font-semibold">{formatSlot(option.startsAt)}</p>
                  {!resultsHidden && (
                    <p className="text-xs text-muted-foreground">
                      {option.yesCount} yes · {option.ifNeedBeCount} if need be
                      {option.votes.length > 0 &&
                        ` · ${option.votes.map(v => v.voterName).join(', ')}`}
                    </p>
                  )}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!canVote}
                  onClick={() => cycle(option.id)}
                  aria-label={`${formatSlot(option.startsAt)}: ${answer ? LABEL[answer] : 'not marked'}`}
                  className={cn(
                    'w-24 shrink-0',
                    answer === 'YES' && 'bg-brand-green text-[#1d1b2f]',
                    answer === 'IF_NEED_BE' && 'bg-brand-yellow text-[#1d1b2f]'
                  )}
                >
                  {LABEL[answer]}
                </Button>
              </div>
            );
          })}
        </section>
      )}

      {votingOnPlace && (
        <section className="space-y-2">
          <h2 className="text-xl">Where? Tap in order of preference</h2>
          {poll.placeOptions.map(option => {
            const position = ranking.indexOf(option.id);
            return (
              <div
                key={option.id}
                className="flex items-center gap-3 rounded-xl border-2 border-ink bg-card p-3"
              >
                <button
                  type="button"
                  disabled={!canVote}
                  onClick={() => rank(option.id)}
                  aria-pressed={position >= 0}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <span
                    className={cn(
                      'flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-ink font-bold',
                      position >= 0 && 'bg-brand-yellow text-[#1d1b2f]'
                    )}
                  >
                    {position >= 0 ? position + 1 : ''}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">
                      {option.place.name ?? option.place.address}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {option.place.address}
                    </span>
                    {!resultsHidden && (
                      <span className="block text-xs text-muted-foreground">
                        {plural(option.points, 'point')} ·{' '}
                        {plural(option.firstChoiceCount, 'first choice')}
                      </span>
                    )}
                  </span>
                </button>
                <a
                  href={mapsSearchUrl(option.place.address ?? option.place.name ?? '')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-sm underline"
                >
                  Map
                </a>
              </div>
            );
          })}
        </section>
      )}

      {canVote && (
        <section className="space-y-3">
          {!user && (
            <>
              <Input
                aria-label="Your name"
                placeholder="Your name"
                value={name}
                maxLength={80}
                onChange={e => setName(e.target.value)}
              />
              <Input
                aria-label="Email (optional)"
                type="email"
                placeholder="Email (optional), to get the final details"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </>
          )}
          <Button size="lg" tone="green" className="w-full" disabled={saving} onClick={submit}>
            {saving ? 'Saving…' : ballot ? 'Update my votes' : 'Send my votes'}
          </Button>
        </section>
      )}
    </div>
  );
};

export default PollVote;
