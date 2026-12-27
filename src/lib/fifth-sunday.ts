export interface CalendarDay {
  year: number;
  /** 1 to 12 */
  month: number;
  day: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const toUtc = (d: CalendarDay) => Date.UTC(d.year, d.month - 1, d.day);

/** Today's date in Anderson, wherever the visitor is. */
export function churchToday(now = new Date()): CalendarDay {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Indiana/Indianapolis',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get('year'), month: get('month'), day: get('day') };
}

/** The first fifth Sunday of a month that falls on or after the given day. */
export function nextFifthSunday(from: CalendarDay): CalendarDay {
  let { year, month } = from;
  for (;;) {
    const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    const day = 1 + ((7 - firstWeekday) % 7) + 28;
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    if (day <= daysInMonth && toUtc({ year, month, day }) >= toUtc(from)) return { year, month, day };
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
}

/** The combined service is mentioned from two weeks before it. */
export const FIFTH_SUNDAY_NOTICE_DAYS = 14;

export function addDays(from: CalendarDay, days: number): CalendarDay {
  const d = new Date(toUtc(from) + days * DAY_MS);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

export function daysBetween(from: CalendarDay, to: CalendarDay): number {
  return Math.round((toUtc(to) - toUtc(from)) / DAY_MS);
}

/** For example "January 31", or "31 de enero" in Spanish. */
export function monthAndDay(d: CalendarDay, language: 'en-US' | 'es-US' = 'en-US'): string {
  return new Date(toUtc(d)).toLocaleDateString(language, { timeZone: 'UTC', month: 'long', day: 'numeric' });
}
