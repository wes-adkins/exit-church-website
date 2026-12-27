import { test } from 'node:test';
import assert from 'node:assert/strict';
import { churchToday, daysBetween, monthAndDay, nextFifthSunday } from '../src/lib/fifth-sunday.ts';

test('finds every fifth Sunday in 2027', () => {
  const found: string[] = [];
  let from = { year: 2027, month: 1, day: 1 };
  for (;;) {
    const next = nextFifthSunday(from);
    if (next.year !== 2027) break;
    found.push(monthAndDay(next));
    from = { ...next, day: next.day + 1 };
  }
  assert.deepEqual(found, ['January 31', 'May 30', 'August 29', 'October 31']);
});

test('counts the day itself, then moves on to the next one', () => {
  assert.deepEqual(nextFifthSunday({ year: 2027, month: 1, day: 31 }), { year: 2027, month: 1, day: 31 });
  assert.deepEqual(nextFifthSunday({ year: 2027, month: 2, day: 1 }), { year: 2027, month: 5, day: 30 });
});

test('looks into the next year', () => {
  assert.deepEqual(nextFifthSunday({ year: 2026, month: 12, day: 27 }), { year: 2027, month: 1, day: 31 });
});

test('finds a February 29 that is a fifth Sunday', () => {
  assert.deepEqual(nextFifthSunday({ year: 2032, month: 2, day: 1 }), { year: 2032, month: 2, day: 29 });
});

test('uses the date in Anderson, not the date in UTC', () => {
  assert.deepEqual(churchToday(new Date('2027-02-01T03:00:00Z')), { year: 2027, month: 1, day: 31 });
});

test('counts days across a clock change', () => {
  assert.equal(daysBetween({ year: 2027, month: 3, day: 13 }, { year: 2027, month: 3, day: 15 }), 2);
});
