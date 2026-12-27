import { test } from 'node:test';
import assert from 'node:assert/strict';
import { churchMinuteOfWeek, clockTime, currentOrNext, timeRange, type Slot } from '../src/lib/week.ts';

const week: Slot[] = [
  { day: 'Sunday', start: '09:00', end: '' },
  { day: 'Sunday', start: '10:45', end: '' },
  { day: 'Thursday', start: '19:00', end: '01:00' },
  { day: 'Saturday', start: '20:00', end: '02:00' },
];
const at = (day: number, h: number, m = 0) => day * 1440 + h * 60 + m;

const found = (slots: Slot[], minute: number) => {
  const status = currentOrNext(slots, minute);
  return status && [status.index, status.state];
};

test('writes times the way people say them', () => {
  assert.equal(clockTime('09:00'), '9:00 a.m.');
  assert.equal(clockTime('12:15'), '12:15 p.m.');
  assert.equal(clockTime('00:30'), '12:30 a.m.');
  assert.equal(timeRange('19:00', '01:00'), '7 p.m. to 1 a.m.');
  assert.equal(timeRange('19:00', '20:00'), '7 to 8 p.m.');
  assert.equal(timeRange('09:30', ''), '9:30 a.m.');
});

test('finds what is on now and what is next', () => {
  assert.deepEqual(found(week, at(0, 9, 30)), [0, 'now']);
  assert.deepEqual(found(week, at(0, 10, 30)), [1, 'next']);
  assert.deepEqual(found(week, at(1, 8)), [2, 'next']);
});

test('stays open past midnight, and closes on time', () => {
  assert.deepEqual(found(week, at(5, 0, 59)), [2, 'now']);
  assert.deepEqual(found(week, at(5, 1)), [3, 'next']);
});

test('handles Saturday night running into Sunday', () => {
  assert.deepEqual(found(week, at(0, 1)), [3, 'now']);
  assert.deepEqual(found(week, at(0, 2)), [0, 'next']);
});

test('has nothing to say about an empty week', () => {
  assert.equal(currentOrNext([], 0), undefined);
});

test('uses the time in Anderson', () => {
  // 3:00 a.m. UTC on Friday, January 8 is 10:00 p.m. on Thursday in Anderson.
  assert.equal(churchMinuteOfWeek(new Date('2027-01-08T03:00:00Z')), at(4, 22));
});

test('says how long until the next thing starts', () => {
  assert.equal(currentOrNext(week, at(0, 8))?.wait, 60);
  assert.equal(currentOrNext(week, at(0, 9, 10))?.wait, 0);
});
