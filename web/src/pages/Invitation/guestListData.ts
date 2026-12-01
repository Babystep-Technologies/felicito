/**
 * Shared shapes and helpers for an invitation's guest list: the host's summary card, the
 * dedicated guest-list page, and the CSV export.
 */

export type RsvpStatus = 'going' | 'maybe' | 'not-going';

export interface GuestRsvp {
  id: string;
  guestName: string;
  guestEmail: string;
  status: string;
  plusOne: boolean;
  additionalGuestsCount?: number | null;
  plusOneName?: string | null;
  message?: string | null;
  createdAt: string;
}

export interface RsvpCounts {
  going: number;
  maybe: number;
  notGoing: number;
  total: number;
  totalAttendees: number;
}

export const EMPTY_RSVP_COUNTS: RsvpCounts = {
  going: 0,
  maybe: 0,
  notGoing: 0,
  total: 0,
  totalAttendees: 0,
};

/**
 * How each answer looks. Every status gets its own fill, icon and word, so the three never rely
 * on color alone. Text on these fills is always dark ink, in light and dark mode.
 */
export const STATUS_LOOK: Record<
  RsvpStatus,
  { label: string; heading: string; fill: string; soft: string; empty: string }
> = {
  going: {
    label: 'Yes',
    heading: 'Coming',
    fill: 'bg-brand-green',
    soft: 'bg-brand-green-soft',
    empty: 'No one has said yes yet.',
  },
  maybe: {
    label: 'Maybe',
    heading: 'Maybe',
    fill: 'bg-brand-yellow',
    soft: 'bg-brand-yellow-soft',
    empty: 'No maybes right now.',
  },
  'not-going': {
    label: 'No',
    heading: "Can't make it",
    fill: 'bg-[#d9d6e6]',
    soft: 'bg-[#eeedf4]',
    empty: 'Nobody has said no.',
  },
};

export const STATUSES: RsvpStatus[] = ['going', 'maybe', 'not-going'];

export const isRsvpStatus = (value: string | null | undefined): value is RsvpStatus =>
  value === 'going' || value === 'maybe' || value === 'not-going';

export const countForStatus = (counts: RsvpCounts, status: RsvpStatus) =>
  status === 'going' ? counts.going : status === 'maybe' ? counts.maybe : counts.notGoing;

/** Each reply plus the extra guests it brings. */
export const peopleIn = (rsvps: GuestRsvp[]) =>
  rsvps.reduce((sum, rsvp) => sum + 1 + (rsvp.additionalGuestsCount || 0), 0);

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0]?.toUpperCase())
    .join('');

export const exportRsvpsToCsv = (rsvps: GuestRsvp[], invitationTitle: string) => {
  const headers = [
    'Name',
    'Email',
    'Status',
    'Additional Guests',
    'Guest Names',
    'Message',
    'Date',
  ];
  const rows = rsvps.map(rsvp => [
    rsvp.guestName,
    rsvp.guestEmail,
    rsvp.status,
    rsvp.additionalGuestsCount || 0,
    rsvp.plusOneName || '',
    rsvp.message || '',
    new Date(rsvp.createdAt).toLocaleDateString(),
  ]);

  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${invitationTitle.replace(/[^a-z0-9]/gi, '_')}_RSVPs.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
