import { closedOn, closures, parseDay, type Closure } from './closures.ts';
import { addDays, churchToday, daysBetween, nextFifthSunday, type CalendarDay } from './fifth-sunday.ts';
import { clockTime, DAYS, timeRange } from './week.ts';

export interface WeeklyItem {
  title: string;
  titleIsSpanish?: boolean;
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
  titleIsSpanish?: boolean;
  time: string;
  detail: string;
  kind: string;
}
export interface UpcomingDay {
  date: CalendarDay;
  items: UpcomingItem[];
}

/**
 * Everything on in the coming days, day by day. On a fifth Sunday the services become one combined service.
 * Whatever is closed is left out, and Sundays without services say so.
 */
export function upcoming(
  weekly: WeeklyItem[],
  special: SpecialItem[],
  combinedTime: string,
  length: number,
  now = new Date(),
  off: Closure[] = closures,
): UpcomingDay[] {
  const today = churchToday(now);
  const isClosed = (kind: string, date: CalendarDay) => {
    const closure = closedOn(off, kind, date);
    return closure !== undefined && !closure.unconfirmed;
  };
  const result: UpcomingDay[] = [];
  for (let i = 0; i < length; i++) {
    const date = addDays(today, i);
    const weekday = DAYS[new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay()];
    const fifth = daysBetween(date, nextFifthSunday(date)) === 0;
    const items: (UpcomingItem & { start: string })[] = weekly
      .filter((g) => g.day === weekday && !(fifth && g.kind === 'service') && !isClosed(g.kind, date))
      .map((g) => ({
        title: g.title,
        ...(g.titleIsSpanish && { titleIsSpanish: true }),
        detail: closedOn(off, g.kind, date)?.reason ?? g.detail,
        kind: g.kind,
        start: g.start,
        time: g.end ? timeRange(g.start, g.end) : clockTime(g.start),
      }));
    const noServices = closedOn(off, 'service', date);
    if (noServices && weekday === 'Sunday') {
      items.push({ title: 'No services today', detail: noServices.reason, kind: 'closed', start: '00:00', time: 'Closed' });
    } else if (fifth) {
      items.push({
        title: 'One combined service',
        detail: 'Everyone together, instead of the usual two services.',
        kind: 'service',
        start: '00:00',
        time: combinedTime || 'Time to come',
      });
    }
    for (const s of special) {
      if (daysBetween(date, parseDay(s.date)) === 0) {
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
    .filter((s) => daysBetween(churchToday(now), parseDay(s.date)) >= length)
    .sort((a, b) => a.date.localeCompare(b.date));
