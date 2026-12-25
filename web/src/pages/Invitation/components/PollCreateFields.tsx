import React, { useState } from 'react';
import { addDays, format, startOfDay } from 'date-fns';
import { ArrowUp, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AddressAutocomplete } from '@/components/ui/address-autocomplete';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { InvitationPlace } from '@/types/invitationPlace';

/** Wall-clock starts in the event's timezone, as 'yyyy-MM-ddTHH:00'. */
export type SlotKey = string;

const HOURS = Array.from({ length: 15 }, (_, i) => i + 8);
const DAYS_SHOWN = 5;

const hourLabel = (hour: number) => `${hour % 12 || 12}${hour >= 12 ? 'p' : 'a'}`;

export const slotLabel = (slot: SlotKey) => format(new Date(slot), "EEE, MMM d 'at' h:mm a");

export const SlotPicker: React.FC<{
  slots: SlotKey[];
  onChange: (slots: SlotKey[]) => void;
}> = ({ slots, onChange }) => {
  const [offset, setOffset] = useState(0);
  const today = startOfDay(new Date());
  const days = Array.from({ length: DAYS_SHOWN }, (_, i) => addDays(today, offset + i + 1));
  const toggle = (slot: SlotKey) =>
    onChange(slots.includes(slot) ? slots.filter(s => s !== slot) : [...slots, slot].sort());

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="outline"
          size="icon"
          disabled={offset === 0}
          onClick={() => setOffset(Math.max(0, offset - DAYS_SHOWN))}
          aria-label="Earlier days"
        >
          <ChevronLeft />
        </Button>
        <span className="text-sm font-semibold">
          {format(days[0], 'MMM d')} – {format(days[DAYS_SHOWN - 1], 'MMM d')}
        </span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => setOffset(offset + DAYS_SHOWN)}
          aria-label="Later days"
        >
          <ChevronRight />
        </Button>
      </div>
      <div className="grid grid-cols-[2.5rem_repeat(5,1fr)] gap-1 text-center text-xs">
        <span />
        {days.map(day => (
          <span key={day.toISOString()} className="font-semibold">
            {format(day, 'EEE d')}
          </span>
        ))}
        {HOURS.map(hour => (
          <React.Fragment key={hour}>
            <span className="self-center text-muted-foreground">{hourLabel(hour)}</span>
            {days.map(day => {
              const slot = `${format(day, 'yyyy-MM-dd')}T${String(hour).padStart(2, '0')}:00`;
              const selected = slots.includes(slot);
              return (
                <button
                  key={slot}
                  type="button"
                  aria-pressed={selected}
                  aria-label={slotLabel(slot)}
                  onClick={() => toggle(slot)}
                  className={cn(
                    'h-8 rounded-md border-2 transition-colors',
                    selected ? 'border-ink bg-brand-green' : 'border-border hover:bg-muted'
                  )}
                />
              );
            })}
          </React.Fragment>
        ))}
      </div>
      {slots.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {slots.map(slot => (
            <li key={slot}>
              <Button type="button" variant="outline" size="sm" onClick={() => toggle(slot)}>
                {slotLabel(slot)}
                <X />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/** The host's places, in order of preference: that order is the host's own vote. */
export const PlaceOptionsPicker: React.FC<{
  places: InvitationPlace[];
  onChange: (places: InvitationPlace[]) => void;
}> = ({ places, onChange }) => {
  const [query, setQuery] = useState('');
  const moveUp = (index: number) => {
    const next = [...places];
    [next[index - 1], next[index]] = [next[index], next[index - 1]];
    onChange(next);
  };

  return (
    <div className="space-y-2">
      <AddressAutocomplete
        placeholder="Search for a place to add…"
        value={query}
        onChange={setQuery}
        onSelect={prediction => {
          const picked = prediction.place;
          if (!picked) return;
          if (!places.some(p => p.lat === picked.lat && p.lon === picked.lon)) {
            onChange([...places, { ...picked, address: prediction.description }]);
          }
          setQuery('');
        }}
        className="border-2"
      />
      <ol className="space-y-2">
        {places.map((place, index) => (
          <li
            key={`${place.lat},${place.lon}`}
            className="flex items-center gap-3 rounded-xl border-2 border-ink bg-card p-3"
          >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-brand-yellow text-sm font-bold text-[#1d1b2f]">
              {index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{place.name ?? place.address}</p>
              <p className="truncate text-xs text-muted-foreground">{place.address}</p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={index === 0}
              onClick={() => moveUp(index)}
              aria-label={`Move ${place.name ?? 'place'} up`}
            >
              <ArrowUp />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onChange(places.filter((_, i) => i !== index))}
              aria-label={`Remove ${place.name ?? 'place'}`}
            >
              <X />
            </Button>
          </li>
        ))}
      </ol>
    </div>
  );
};
