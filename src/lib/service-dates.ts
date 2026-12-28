import { closedOn, type Closure } from './closures.ts';
import { addDays, daysBetween, nextFifthSunday, type CalendarDay } from './fifth-sunday.ts';

export const isoDay = ({ year, month, day }: CalendarDay) =>
  `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

/**
 * The next Sunday with the usual services, and the Sundays in the following year without them:
 * closures, and fifth Sundays, when there is one combined service instead.
 */
export function usualSundays(today: CalendarDay, closures: Closure[]): { first?: string; except: string[] } {
  const weekday = new Date(Date.UTC(today.year, today.month - 1, today.day)).getUTCDay();
  let first: string | undefined;
  const except: string[] = [];
  for (let week = 0; week < 53; week += 1) {
    const sunday = addDays(today, ((7 - weekday) % 7) + week * 7);
    const usual = daysBetween(sunday, nextFifthSunday(sunday)) !== 0 && !closedOn(closures, 'service', sunday);
    if (usual) first ??= isoDay(sunday);
    else if (first) except.push(isoDay(sunday));
  }
  return { first, except };
}
