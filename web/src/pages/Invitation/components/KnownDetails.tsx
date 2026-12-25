/** What the host had already decided, shown alongside the poll for everything else. */
import React from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { mapsSearchUrl } from '@/types/invitationPlace';
import { zonedWallTimeToUtcISO } from '@/lib/timezone';
import { formatSlot } from '../pollData';

export interface Known {
  eventDate?: string | null;
  eventTime?: string | null;
  eventTimezone?: string | null;
  location?: string | null;
}

const KnownDetails: React.FC<Known> = ({ eventDate, eventTime, eventTimezone, location }) => {
  const when =
    eventDate && eventTime
      ? formatSlot(zonedWallTimeToUtcISO(eventDate, eventTime, eventTimezone || 'UTC'))
      : null;
  if (!when && !location) return null;

  return (
    <div className="space-y-2 rounded-xl border-2 border-ink bg-brand-green-soft p-3 text-[#1d1b2f]">
      {when && (
        <p className="flex items-center gap-2 font-semibold">
          <Calendar className="size-4 shrink-0" />
          {when}
        </p>
      )}
      {location && (
        <p className="flex items-center gap-2 font-semibold">
          <MapPin className="size-4 shrink-0" />
          <a href={mapsSearchUrl(location)} target="_blank" rel="noopener noreferrer">
            {location}
          </a>
        </p>
      )}
    </div>
  );
};

export default KnownDetails;
