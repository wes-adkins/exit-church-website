import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Closure } from '../src/lib/closures.ts';
import { usualSundays } from '../src/lib/service-dates.ts';

const closed = (from: string, back: string): Closure => ({ kind: 'service', from, back, label: '', reason: '', reasonSpanish: '' });

test('starts on the first Sunday after a closure and leaves out fifth Sundays', () => {
  const { first, except } = usualSundays({ year: 2026, month: 12, day: 27 }, [closed('2026-12-27', '2027-01-10')]);
  assert.equal(first, '2027-01-10');
  assert.deepEqual(except, ['2027-01-31', '2027-05-30', '2027-08-29', '2027-10-31']);
});

test('counts today when it is a Sunday, and leaves out a later closure', () => {
  const { first, except } = usualSundays({ year: 2027, month: 2, day: 7 }, [closed('2027-02-14', '2027-02-21')]);
  assert.equal(first, '2027-02-07');
  assert.equal(except[0], '2027-02-14');
});
