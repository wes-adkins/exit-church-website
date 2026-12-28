import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleContact, visitorKey, type Env } from '../worker/index.ts';

const env: Env = {
  ASSETS: { fetch: async () => new Response('page') },
  CONTACT_TO: 'inbox@example.org',
  CONTACT_FROM: 'Site <site@example.org>',
  RESEND_API_KEY: 'test-key',
};
const good = { name: 'Ana Cruz', email: 'ana@example.com', phone: '', topic: 'visit', message: 'Hola.\nSee you soon.' };

async function post(fields: Record<string, string>, options: { env?: Partial<Env>; status?: number; headers?: Record<string, string>; down?: boolean } = {}) {
  const sent: { url: string; body: Record<string, unknown>; auth: string | null }[] = [];
  const send = (async (url: string, init: RequestInit) => {
    if (options.down) throw new Error('down');
    sent.push({ url, body: JSON.parse(String(init.body)), auth: new Headers(init.headers).get('Authorization') });
    return new Response('{}', { status: options.status ?? 200 });
  }) as typeof fetch;
  const request = new Request('https://church.example/api/contact', {
    method: 'POST',
    headers: { Origin: 'https://church.example', Accept: 'application/json', ...options.headers },
    body: new URLSearchParams(fields),
  });
  const response = await handleContact(request, { ...env, ...options.env }, send);
  return { response, sent };
}

test('emails a good message to the church, ready to reply to', async () => {
  const { response, sent } = await post(good);
  assert.deepEqual([response.status, await response.json()], [200, { ok: true }]);
  assert.equal(sent.length, 1);
  assert.equal(sent[0]?.auth, 'Bearer test-key');
  assert.deepEqual(sent[0]?.body.to, ['inbox@example.org']);
  assert.equal(sent[0]?.body.reply_to, 'ana@example.com');
  assert.equal(sent[0]?.body.subject, 'I’m planning a visit: Ana Cruz');
  assert.match(String(sent[0]?.body.text), /^Hola\.\nSee you soon\./);
});

test('names the field that needs fixing and sends nothing', async () => {
  for (const [field, value] of [['name', ' '], ['email', 'ana@'], ['email', 'a@b.com, c@d.com'], ['topic', 'constructor'], ['message', ''], ['message', 'x'.repeat(5001)]] as const) {
    const { response, sent } = await post({ ...good, [field]: value });
    assert.deepEqual([response.status, await response.json(), sent.length], [400, { ok: false, problem: field }, 0]);
  }
});

test('line breaks in a name can’t reach the subject', async () => {
  const { sent } = await post({ ...good, name: 'Ana\r\nBcc: x@example.com' });
  assert.equal(sent[0]?.body.subject, 'I’m planning a visit: Ana Bcc: x@example.com');
});

test('drops automated spam, other websites and floods', async () => {
  const spam = await post({ ...good, website: 'http://spam.example' });
  assert.deepEqual([spam.response.status, spam.sent.length], [200, 0]);
  const other = await post(good, { headers: { Origin: 'https://elsewhere.example' } });
  assert.deepEqual([other.response.status, other.sent.length], [403, 0]);
  const flood = await post(good, { env: { CONTACT_LIMIT: { limit: async () => ({ success: false }) } } });
  assert.deepEqual([flood.response.status, flood.sent.length], [429, 0]);
  const huge = await post({ ...good, extra: 'x'.repeat(50_000) });
  assert.deepEqual([huge.response.status, huge.sent.length], [413, 0]);
});

test('never claims to have sent a message that didn’t go', async () => {
  assert.equal((await post(good, { status: 422 })).response.status, 502);
  assert.equal((await post(good, { down: true })).response.status, 502);
  assert.equal((await post(good, { env: { RESEND_API_KEY: undefined } })).response.status, 500);
});

test('without JavaScript, goes to a thank-you page', async () => {
  const { response } = await post(good, { headers: { Accept: 'text/html' } });
  assert.deepEqual([response.status, response.headers.get('Location')], [303, '/message-sent']);
});

test('hidden characters can’t disguise a name', async () => {
  const { sent } = await post({ ...good, name: 'Ana\u202e Cruz\0' });
  assert.equal(sent[0]?.body.subject, 'I’m planning a visit: Ana Cruz');
});

test('stops reading a message that is far too big', async () => {
  let chunks = 0;
  const endless = new ReadableStream({
    pull(controller) {
      chunks++;
      controller.enqueue(new Uint8Array(10_000));
    },
  });
  const request = new Request('https://church.example/api/contact', {
    method: 'POST', headers: { Origin: 'https://church.example', Accept: 'application/json' }, body: endless, duplex: 'half',
  } as RequestInit);
  assert.equal((await handleContact(request, env)).status, 413);
  assert.ok(chunks < 10);
});

test('counts one connection as one visitor', () => {
  assert.equal(visitorKey('203.0.113.7'), '203.0.113.7');
  assert.equal(visitorKey('2001:db8:1:2:3:4:5:6'), '2001:db8:1:2');
  assert.equal(visitorKey('2001:db8:1:2::9'), visitorKey('2001:0db8:1:2:ffff::1'));
  assert.equal(visitorKey('2001:db8::1'), '2001:db8:0:0');
  assert.notEqual(visitorKey('2001:db8:1:2::1'), visitorKey('2001:db8:1:3::1'));
});

test('every answer carries the security headers', async () => {
  const answers = [
    (await post(good)).response,
    (await post(good, { headers: { Accept: 'text/html' } })).response,
    (await post({ ...good, name: '' }, { headers: { Accept: 'text/html' } })).response,
    await handleContact(new Request('https://church.example/api/contact'), env),
  ];
  assert.deepEqual(answers.map((a) => a.status), [200, 303, 400, 405]);
  for (const { headers } of answers) {
    assert.equal(headers.get('X-Content-Type-Options'), 'nosniff');
    assert.equal(headers.get('Cache-Control'), 'no-store');
    assert.match(headers.get('Content-Security-Policy') ?? '', /frame-ancestors 'none'/);
  }
});
