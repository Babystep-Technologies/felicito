/*
 * Which special-occasion scene the landing page shows, decided from the visitor's local
 * date. US dates. Each scene runs for the days people are making cards, which is the week
 * leading up to the occasion and the day itself.
 */

export type LandingOccasion =
  | 'christmas'
  | 'new-year'
  | 'lunar-new-year'
  | 'valentines'
  | 'teachers'
  | 'mothers-day'
  | 'fathers-day';

export type LandingSceneId = 'default' | LandingOccasion;

/** A calendar day as a plain number, so days compare and add without time zones. */
const dayNumber = (year: number, month: number, day: number) =>
  Math.round(Date.UTC(year, month - 1, day) / 86_400_000);

/** The nth Sunday of a month. */
function nthSunday(year: number, month: number, n: number): number {
  const first = dayNumber(year, month, 1);
  const weekday = new Date(first * 86_400_000).getUTCDay();
  return first + ((7 - weekday) % 7) + 7 * (n - 1);
}

// [month, day]. A fixed table on purpose: browsers' built-in Chinese calendar
// (Intl, `ca-chinese`) is a day off in some years, 2027 and 2030 among them.
const LUNAR_NEW_YEAR: Record<number, readonly [number, number]> = {
  2027: [2, 6],
  2028: [1, 26],
  2029: [2, 13],
  2030: [2, 3],
  2031: [1, 23],
  2032: [2, 11],
  2033: [1, 31],
  2034: [2, 19],
  2035: [2, 8],
  2036: [1, 28],
  2037: [2, 15],
  2038: [2, 4],
  2039: [1, 24],
  2040: [2, 12],
};

interface Window {
  occasion: LandingOccasion;
  from: number;
  /** The last day it shows. */
  to: number;
}

/** The week up to and including `day`. */
const weekOf = (occasion: LandingOccasion, day: number): Window => ({
  occasion,
  from: day - 6,
  to: day,
});

function windowsFor(year: number): Window[] {
  const lunar = LUNAR_NEW_YEAR[year];
  // Teacher Appreciation Week is the first full week of May, and always ends on Mother's
  // Day. Teachers get Monday to Wednesday; Mother's Day takes over from Thursday.
  const mothersDay = nthSunday(year, 5, 2);
  return [
    { occasion: 'new-year', from: dayNumber(year, 1, 1), to: dayNumber(year, 1, 2) },
    ...(lunar ? [weekOf('lunar-new-year', dayNumber(year, ...lunar))] : []),
    weekOf('valentines', dayNumber(year, 2, 14)),
    { occasion: 'teachers', from: mothersDay - 6, to: mothersDay - 4 },
    { occasion: 'mothers-day', from: mothersDay - 3, to: mothersDay },
    weekOf('fathers-day', nthSunday(year, 6, 3)),
    weekOf('christmas', dayNumber(year, 12, 25)),
    { occasion: 'new-year', from: dayNumber(year, 12, 26), to: dayNumber(year, 12, 31) },
  ];
}

/** The scene for a date. When two weeks overlap, the occasion that comes first wins. */
export function landingSceneFor(date: Date): LandingSceneId {
  const today = dayNumber(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const active = windowsFor(date.getFullYear())
    .filter(w => w.from <= today && today <= w.to)
    .sort((a, b) => a.to - b.to);
  return active[0]?.occasion ?? 'default';
}

/** The year a New Year scene celebrates: next year's in December, this year's in January. */
export const newYearFor = (date: Date): number =>
  date.getFullYear() + (date.getMonth() === 11 ? 1 : 0);
