import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Closure } from '../src/lib/closures.ts';
import { later, upcoming } from '../src/lib/upcoming.ts';

const weekly = [
  { title: 'Bilingual', kind: 'service', day: 'Sunday', start: '10:45', end: '', detail: '' },
  { title: 'Español', kind: 'service', day: 'Sunday', start: '09:00', end: '', detail: '' },
  { title: 'Cafe', kind: 'cafe', day: 'Thursday', start: '19:00', end: '01:00', detail: '' },
];
const special = [{ title: 'Men of Valor', detail: '', date: '2027-01-09', start: '09:30' }];
const days = (now: string, length = 14, time = '', off: Closure[] = []) =>
  upcoming(weekly, special, time, length, new Date(now), off).map(
    (d) => `${d.date.month}/${d.date.day} ${d.items.map((i) => `${i.title} ${i.time}`).join(', ')}`,
  );

test('lists each day in time order, with dated events, across the new year', () => {
  assert.deepEqual(days('2026-12-31T17:00:00Z', 11), [
    '12/31 Cafe 7 p.m. to 1 a.m.',
    '1/3 Español 9:00 a.m., Bilingual 10:45 a.m.',
    '1/7 Cafe 7 p.m. to 1 a.m.',
    '1/9 Men of Valor 9:30 a.m.',
    '1/10 Español 9:00 a.m., Bilingual 10:45 a.m.',
  ]);
});

test('a fifth Sunday shows one combined service', () => {
  assert.deepEqual(days('2027-01-31T17:00:00Z', 1), ['1/31 One combined service Time to come']);
  assert.deepEqual(days('2027-01-31T17:00:00Z', 1, '10 a.m.'), ['1/31 One combined service 10 a.m.']);
});

test('uses the date in Anderson, not the visitor’s or UTC', () => {
  assert.equal(days('2027-01-04T03:00:00Z', 1)[0], '1/3 Español 9:00 a.m., Bilingual 10:45 a.m.');
});

test('dated events past the days shown are listed separately, and past ones are not', () => {
  assert.equal(later(special, 7, new Date('2026-12-27T17:00:00Z')).length, 1);
  assert.equal(later(special, 21, new Date('2026-12-27T17:00:00Z')).length, 0);
  assert.equal(later(special, 0, new Date('2027-01-10T17:00:00Z')).length, 0);
});

test('something unconfirmed stays listed with its reason', () => {
  const off = [
    { kind: 'cafe', from: '2026-12-27', back: '2027-01-10', unconfirmed: true, label: '', reason: 'Call first.', reasonSpanish: '' },
  ];
  const [day] = upcoming(weekly, [], '', 1, new Date('2026-12-31T17:00:00Z'), off);
  assert.deepEqual(day?.items.map((i) => [i.title, i.detail]), [['Cafe', 'Call first.']]);
});

test('closed services are left out until they are back, and those Sundays say so', () => {
  const off = [{ kind: 'service', from: '2026-12-27', back: '2027-01-10', label: 'Renovating', reason: '', reasonSpanish: '' }];
  assert.deepEqual(days('2027-01-03T17:00:00Z', 8, '', off), [
    '1/3 No services today Closed',
    '1/7 Cafe 7 p.m. to 1 a.m.',
    '1/9 Men of Valor 9:30 a.m.',
    '1/10 Español 9:00 a.m., Bilingual 10:45 a.m.',
  ]);
});
