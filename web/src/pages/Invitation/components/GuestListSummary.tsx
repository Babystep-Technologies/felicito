/**
 * The guest list at a glance on the host and edit pages: a tile per answer and the way into the
 * full guest list. Each tile opens the list on that answer.
 */
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import StatusIcon from './StatusIcon';
import { STATUSES, STATUS_LOOK, countForStatus, type RsvpCounts } from '../guestListData';

interface Props {
  externalId: string;
  counts: RsvpCounts;
}

const GuestListSummary: React.FC<Props> = ({ externalId, counts }) => {
  const guestsPath = `/invitation/${externalId}/guests`;

  return (
    <Card className="space-y-4 border-2 p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5" aria-hidden="true" />
          <h2 className="font-display text-xl">Guest list</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          {counts.total === 0
            ? 'No replies yet'
            : `${counts.totalAttendees} ${counts.totalAttendees === 1 ? 'person' : 'people'} coming`}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {STATUSES.map(status => {
          const look = STATUS_LOOK[status];
          return (
            <Link
              key={status}
              to={`${guestsPath}?show=${status}`}
              className={`${look.soft} flex flex-col gap-1 rounded-2xl border-2 border-ink p-3 text-[#1d1b2f] transition-shadow hover:shadow-pop`}
            >
              <span className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider">
                <StatusIcon status={status} className="h-3.5 w-3.5" />
                {look.label}
              </span>
              <span className="font-display text-3xl leading-none">
                {countForStatus(counts, status)}
              </span>
            </Link>
          );
        })}
      </div>

      <Link to={guestsPath} className="block">
        <Button className="w-full gap-2 sm:w-auto">
          Review guest list
          <ArrowRight className="h-4 w-4" />
        </Button>
      </Link>
    </Card>
  );
};

export default GuestListSummary;
