import { churchToday, daysBetween } from './fifth-sunday.ts';

/** Hides anything marked data-until="2027-01-09" once that day is over, so nobody has to take it down. */
export function hidePast() {
  const today = churchToday();
  for (const item of document.querySelectorAll<HTMLElement>('[data-until]')) {
    const [year = 0, month = 0, day = 0] = (item.dataset.until ?? '').split('-').map(Number);
    item.hidden = daysBetween(today, { year, month, day }) < 0;
  }
}
