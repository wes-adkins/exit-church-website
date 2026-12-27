// The only server code on the site: it takes the contact form and emails it to the church.
// Everything else is served as plain files.
import { readMessage, topics } from '../src/lib/contact.ts';

export interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  CONTACT_LIMIT?: { limit(options: { key: string }): Promise<{ success: boolean }> };
  /** Where messages go, and the address they come from. Set in wrangler.jsonc. */
  CONTACT_TO: string;
  CONTACT_FROM: string;
  /** A secret, set in Cloudflare and never in this repository. */
  RESEND_API_KEY?: string;
}

const MAX_BYTES = 40_000;

export async function handleContact(request: Request, env: Env, send: typeof fetch = fetch): Promise<Response> {
  const wantsJson = (request.headers.get('Accept') ?? '').includes('application/json');
  const answer = (status: number, result: { ok: boolean; problem?: string }) => {
    if (wantsJson) return Response.json(result, { status });
    // For browsers without JavaScript.
    if (result.ok) return new Response(null, { status: 303, headers: { Location: '/message-sent' } });
    return new Response('Your message was not sent. Please go back, check the form and try again, or call us.', {
      status,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  };

  if (request.method !== 'POST') return new Response('Not allowed', { status: 405, headers: { Allow: 'POST' } });
  if (request.headers.get('Origin') !== new URL(request.url).origin) return answer(403, { ok: false });

  const visitor = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (env.CONTACT_LIMIT && !(await env.CONTACT_LIMIT.limit({ key: visitor })).success) {
    return answer(429, { ok: false, problem: 'busy' });
  }

  const body = await request.arrayBuffer();
  if (body.byteLength > MAX_BYTES) return answer(413, { ok: false, problem: 'message' });
  let data: FormData;
  try {
    data = await new Response(body, { headers: { 'Content-Type': request.headers.get('Content-Type') ?? '' } }).formData();
  } catch {
    return answer(400, { ok: false });
  }

  // People can't see this field, so only automated spam fills it in. Say it worked and drop it.
  if (data.get('website')) return answer(200, { ok: true });

  const read = readMessage(data);
  if ('problem' in read) return answer(400, { ok: false, problem: read.problem });
  const { name, email, phone, topic, message } = read.message;

  if (!env.RESEND_API_KEY) {
    console.error('Contact form: RESEND_API_KEY is not set');
    return answer(500, { ok: false });
  }
  try {
    const response = await send('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        'User-Agent': 'exit-church-website',
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM,
        to: [env.CONTACT_TO],
        reply_to: email,
        subject: `${topics[topic].en}: ${name}`,
        text: `${message}\n\n${name}\n${email}${phone ? `\n${phone}` : ''}\n\nSent from the contact form on the church website. Reply to this email to answer ${name}.`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      // The status only: the message itself is private and stays out of the logs.
      console.error(`Contact form: the email service answered ${response.status}`);
      return answer(502, { ok: false });
    }
  } catch {
    console.error('Contact form: the email service could not be reached');
    return answer(502, { ok: false });
  }
  return answer(200, { ok: true });
}

export default {
  fetch(request: Request, env: Env): Promise<Response> {
    if (new URL(request.url).pathname === '/api/contact') return handleContact(request, env);
    return env.ASSETS.fetch(request);
  },
};
