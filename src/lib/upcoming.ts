import { churchToday, daysBetween, nextFifthSunday, type CalendarDay } from './fifth-sunday.ts';
import { clockTime, DAYS, timeRange } from './week.ts';

export interface WeeklyItem {
  title: string;
  kind: string;
  day: string;
  start: string;
  end: string;
  detail: string;
}
export interface SpecialItem {
  title: string;
  detail: string;
  /** Like 2027-01-09. */
  date: string;
  start: string;
}
export interface UpcomingItem {
  title: string;
  time: string;
  detail: string;
  kind: string;
}
export interface UpcomingDay {
  date: CalendarDay;
  items: UpcomingItem[];
}

const addDays = (from: CalendarDay, days: number): CalendarDay => {
  const d = new Date(Date.UTC(from.year, from.month - 1, from.day + days));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
};
const parse = (date: string): CalendarDay => {
  const [year = 0, month = 0, day = 0] = date.split('-').map(Number);
  return { year, month, day };
};

/** Everything on in the coming days, day by day. On a fifth Sunday the services become one combined service. */
export function upcoming(
  weekly: WeeklyItem[],
  special: SpecialItem[],
  combinedTime: string,
  length: number,
  now = new Date(),
): UpcomingDay[] {
  const today = churchToday(now);
  const result: UpcomingDay[] = [];
  for (let i = 0; i < length; i++) {
    const date = addDays(today, i);
    const weekday = DAYS[new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay()];
    const fifth = daysBetween(date, nextFifthSunday(date)) === 0;
    const items: (UpcomingItem & { start: string })[] = weekly
      .filter((g) => g.day === weekday && !(fifth && g.kind === 'service'))
      .map((g) => ({
        title: g.title,
        detail: g.detail,
        kind: g.kind,
        start: g.start,
        time: g.end ? timeRange(g.start, g.end) : clockTime(g.start),
      }));
    if (fifth) {
      items.push({
        title: 'One combined service',
        detail: 'Everyone together, instead of the usual two services.',
        kind: 'service',
        start: '00:00',
        time: combinedTime || 'Time to come',
      });
    }
    for (const s of special) {
      if (daysBetween(date, parse(s.date)) === 0) {
        items.push({ title: s.title, detail: s.detail, kind: 'special', start: s.start, time: clockTime(s.start) });
      }
    }
    items.sort((a, b) => a.start.localeCompare(b.start));
    if (items.length > 0) result.push({ date, items: items.map(({ start: _, ...item }) => item) });
  }
  return result;
}

/** Dated events that fall after the days shown. */
export const later = (special: SpecialItem[], length: number, now = new Date()) =>
  special
    .filter((s) => daysBetween(churchToday(now), parse(s.date)) >= length)
    .sort((a, b) => a.date.localeCompare(b.date));
