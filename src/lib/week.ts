export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
export type Day = (typeof DAYS)[number];

export interface Slot {
  day: Day;
  /** 24-hour times. An end earlier than the start means it runs past midnight. */
  start: string;
  end: string;
}

const WEEK = 7 * 24 * 60;
/** How long something without an end time counts as happening now. */
const DEFAULT_LENGTH = 75;

const minutes = (time: string) => {
  const [h = 0, m = 0] = time.split(':').map(Number);
  return h * 60 + m;
};

/** "09:00" becomes "9:00 a.m." */
export function clockTime(time: string): string {
  const total = minutes(time);
  const hour = Math.floor(total / 60);
  return `${hour % 12 || 12}:${String(total % 60).padStart(2, '0')} ${hour < 12 ? 'a.m.' : 'p.m.'}`;
}

/** "19:00" and "01:00" become "7 p.m. to 1 a.m."; "19:00" and "20:00" become "7 to 8 p.m." */
export function timeRange(start: string, end: string): string {
  const short = (t: string) => clockTime(t).replace(':00', '');
  if (!end) return short(start);
  const sameHalf = minutes(start) < 720 === minutes(end) < 720 && minutes(start) < minutes(end);
  return `${sameHalf ? short(start).replace(/ [ap]\.m\.$/, '') : short(start)} to ${short(end)}`;
}

/** Minutes since Sunday midnight in Anderson, wherever the visitor is. */
export function churchMinuteOfWeek(now = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Indiana/Indianapolis',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return DAYS.indexOf(get('weekday') as Day) * 1440 + Number(get('hour')) * 60 + Number(get('minute'));
}

export interface Status {
  index: number;
  state: 'now' | 'next';
  /** Minutes until it starts. Zero when it is on now. */
  wait: number;
}

/** What is happening now, or else the next thing coming up. */
export function currentOrNext(slots: Slot[], minuteOfWeek: number): Status | undefined {
  let next: { index: number; wait: number } | undefined;
  for (const [index, slot] of slots.entries()) {
    const start = DAYS.indexOf(slot.day) * 1440 + minutes(slot.start);
    const length = slot.end ? (minutes(slot.end) - minutes(slot.start) + 1440) % 1440 : DEFAULT_LENGTH;
    const since = (minuteOfWeek - start + WEEK) % WEEK;
    if (since < length) return { index, state: 'now', wait: 0 };
    const wait = WEEK - since;
    if (!next || wait < next.wait) next = { index, wait };
  }
  return next && { ...next, state: 'next' };
}
