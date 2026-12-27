import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describe, type Gathering } from '../src/lib/now.ts';

const week: Gathering[] = [
  { title: 'Servicio en español', kind: 'service', day: 'Sunday', start: '09:00', end: '' },
  { title: 'Bilingual service', kind: 'service', day: 'Sunday', start: '10:45', end: '' },
  { title: 'Cafe', kind: 'cafe', day: 'Friday', start: '19:00', end: '01:00' },
];
// Anderson is five hours behind UTC in January.
const at = (iso: string) => describe(week, new Date(`${iso}-05:00`));

test('points to the next service on an ordinary Saturday', () => {
  assert.deepEqual(at('2027-01-09T12:00:00'), { label: 'Next up', text: 'Servicio en español, Sunday 9:00 a.m.' });
});

test('says the cafe is open, past midnight too', () => {
  assert.deepEqual(at('2027-01-09T00:30:00'), { label: 'Open now', text: 'Cafe, until 1:00 a.m.' });
});

test('announces the combined service instead of the usual times on a fifth Sunday', () => {
  assert.deepEqual(at('2027-01-30T12:00:00'), { label: 'This Sunday', text: 'One combined service, January 31' });
  assert.deepEqual(at('2027-01-31T09:10:00'), { label: 'Today', text: 'One combined service, January 31' });
});

test('still points to the cafe earlier in a fifth-Sunday week', () => {
  assert.deepEqual(at('2027-01-27T12:00:00'), { label: 'Next up', text: 'Cafe, Friday 7:00 p.m.' });
  assert.deepEqual(at('2027-01-29T20:00:00'), { label: 'Open now', text: 'Cafe, until 1:00 a.m.' });
});
