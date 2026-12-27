import { backText, closedOn, closures, type Closure } from './closures.ts';
import { addDays, churchToday, daysBetween, monthAndDay, nextFifthSunday } from './fifth-sunday.ts';
import { churchMinuteOfWeek, clockTime, currentOrNext, type Slot } from './week.ts';

export interface Gathering extends Slot {
  title: string;
  kind: string;
}

export type Now =
  | { type: 'gathering'; state: 'now' | 'next'; index: number }
  /** A fifth Sunday comes before anything else, so the usual service times don't apply. */
  | { type: 'combined'; today: boolean; date: string }
  | undefined;

export function whatsOn(gatherings: Gathering[], now = new Date(), off: Closure[] = closures): Now {
  const today = churchToday(now);
  const fifth = nextFifthSunday(today);
  const daysAway = daysBetween(today, fifth);
  const minute = churchMinuteOfWeek(now);
  /** Whether the next time this happens falls in a closure. */
  const isOff = (g: Gathering) => {
    const wait = currentOrNext([g], minute)?.wait ?? 0;
    return closedOn(off, g.kind, addDays(today, Math.floor(((minute % 1440) + wait) / 1440))) !== undefined;
  };
  const usual = gatherings
    .map((g, index) => ({ ...g, index }))
    .filter((g) => !(g.kind === 'service' && daysAway < 7) && !isOff(g));
  const found = currentOrNext(usual, minute);

  if (daysAway < 7 && !closedOn(off, 'service', fifth) && found?.state !== 'now') {
    const untilSunday = Math.max(0, daysAway * 1440 - (minute % 1440));
    if (!found || found.wait > untilSunday) return { type: 'combined', today: daysAway === 0, date: monthAndDay(fifth) };
  }
  const match = found && usual[found.index];
  return found && match && { type: 'gathering', state: found.state, index: match.index };
}

/** The two parts of the strip at the top of every page. */
export function describe(
  gatherings: Gathering[],
  now = new Date(),
  off: Closure[] = closures,
): { label: string; text: string } | undefined {
  const on = whatsOn(gatherings, now, off);
  const closed = closedOn(off, 'service', churchToday(now));
  if (closed && !(on?.type === 'gathering' && on.state === 'now')) return { label: closed.label, text: backText(closed) };
  if (!on) return undefined;
  if (on.type === 'combined') {
    return { label: on.today ? 'Today' : 'This Sunday', text: `One combined service, ${on.date}` };
  }
  const g = gatherings[on.index];
  if (!g) return undefined;
  if (on.state === 'now') {
    return { label: g.kind === 'cafe' ? 'Open now' : 'Happening now', text: g.end ? `${g.title}, until ${clockTime(g.end)}` : g.title };
  }
  return { label: 'Next up', text: `${g.title}, ${g.day} ${clockTime(g.start)}` };
}
