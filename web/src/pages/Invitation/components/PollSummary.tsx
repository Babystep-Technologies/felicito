/** Final results, kept on the confirmed invitation for anyone curious. */
import React from 'react';
import { formatSlot, plural, type Poll } from '../pollData';

const PollSummary: React.FC<{ poll: Poll }> = ({ poll }) => (
  <details className="rounded-xl border-2 border-ink bg-card p-4">
    <summary className="cursor-pointer font-semibold">How we picked this</summary>
    <ul className="mt-3 space-y-1 text-sm">
      {poll.timeOptions.map(option => (
        <li key={option.id} className={option.chosen ? 'font-bold' : ''}>
          {formatSlot(option.startsAt)}: {option.yesCount} yes, {option.ifNeedBeCount} if need be
        </li>
      ))}
      {poll.placeOptions.map(option => (
        <li key={option.id} className={option.chosen ? 'font-bold' : ''}>
          {option.place.name ?? option.place.address}: {plural(option.points, 'point')}
        </li>
      ))}
    </ul>
  </details>
);

export default PollSummary;
