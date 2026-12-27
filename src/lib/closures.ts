import data from '../data/closures.json' with { type: 'json' };
import { daysBetween, monthAndDay, type CalendarDay } from './fifth-sunday.ts';

/** Days when something usual is off. Times come back by themselves on the "back" date. */
export interface Closure {
  /** Matches "kind" in gatherings.json: service, gathering or cafe. */
  kind: string;
  /** First day off, like 2026-12-27. */
  from: string;
  /** First day back. */
  back: string;
  /** It might still happen. The calendar keeps it and shows the reason beside it. */
  unconfirmed?: boolean;
  /** One word for the strip at the top of the site. */
  label: string;
  reason: string;
  reasonSpanish: string;
}
export const closures: Closure[] = data;

export const parseDay = (date: string): CalendarDay => {
  const [year = 0, month = 0, day = 0] = date.split('-').map(Number);
  return { year, month, day };
};

export const closedOn = (list: Closure[], kind: string, date: CalendarDay) =>
  list.find((c) => c.kind === kind && daysBetween(parseDay(c.from), date) >= 0 && daysBetween(date, parseDay(c.back)) > 0);

const name = (kind: string) => (kind === 'service' ? 'Services are' : kind === 'cafe' ? 'The cafe is' : 'We’re');
/** "Services are back Sunday, January 10" */
export function backText(c: Closure): string {
  const { year, month, day } = parseDay(c.back);
  const weekday = new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long' });
  return `${name(c.kind)} back ${weekday}, ${monthAndDay({ year, month, day })}`;
}
export function backTextSpanish(c: Closure): string {
  const { year, month, day } = parseDay(c.back);
  const date = new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('es', {
    timeZone: 'UTC',
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  return `${c.kind === 'cafe' ? 'El café regresa' : 'Los servicios regresan'} el ${date.replace(',', '')}`;
}
