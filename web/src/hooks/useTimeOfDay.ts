import { useEffect, useState } from 'react';

export type TimeOfDay = 'morning' | 'day' | 'dusk' | 'night';

export function timeOfDayFor(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 10) return 'morning';
  if (hour >= 10 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'dusk';
  return 'night';
}

/** While developing, `/?time=night` shows any time of day at any hour. */
function currentTimeOfDay(): TimeOfDay {
  if (import.meta.env.DEV) {
    const asked = new URLSearchParams(window.location.search).get('time');
    const known: TimeOfDay[] = ['morning', 'day', 'dusk', 'night'];
    const match = known.find(t => t === asked);
    if (match) return match;
  }
  return timeOfDayFor(new Date().getHours());
}

/** The visitor's local time of day, re-checked every few minutes. */
export function useTimeOfDay(): TimeOfDay {
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(currentTimeOfDay);

  useEffect(() => {
    const id = window.setInterval(() => setTimeOfDay(currentTimeOfDay()), 5 * 60 * 1000);
    return () => window.clearInterval(id);
  }, []);

  return timeOfDay;
}
