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

// The same protections as public/_headers, which only covers plain files. Answers here are never stored.
const securityHeaders = {
  'Cache-Control': 'no-store',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

/** Reads what was sent, giving up as soon as it's too big rather than holding all of it. */
async function readUpTo(request: Request, max: number): Promise<Uint8Array<ArrayBuffer> | null> {
  const all = new Uint8Array(max);
  let size = 0;
  if (!request.body) return all.slice(0, 0);
  const reader = request.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return all.slice(0, size);
    if (size + value.byteLength > max) {
      await reader.cancel();
      return null;
    }
    all.set(value, size);
    size += value.byteLength;
  }
}

/** Who to count messages against. One home or phone has a huge block of IPv6 addresses, so the block counts as one. */
export function visitorKey(ip: string): string {
  if (!ip.includes(':') || ip.includes('.')) return ip;
  const [start = '', end] = ip.toLowerCase().split('::');
  const left = start ? start.split(':') : [];
  const right = end ? end.split(':') : [];
  const groups = end === undefined ? left : [...left, ...Array<string>(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right];
  return groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, '')).join(':');
}

export async function handleContact(request: Request, env: Env, send: typeof fetch = fetch): Promise<Response> {
  const wantsJson = (request.headers.get('Accept') ?? '').includes('application/json');
  const answer = (status: number, result: { ok: boolean; problem?: string }) => {
    if (wantsJson) return Response.json(result, { status, headers: securityHeaders });
    // For browsers without JavaScript.
    if (result.ok) return new Response(null, { status: 303, headers: { ...securityHeaders, Location: '/message-sent' } });
    return new Response('Your message was not sent. Please go back, check the form and try again, or call us.', {
      status,
      headers: { ...securityHeaders, 'Content-Type': 'text/plain; charset=utf-8' },
    });
  };

  if (request.method !== 'POST') return new Response('Not allowed', { status: 405, headers: { ...securityHeaders, Allow: 'POST' } });
  if (request.headers.get('Origin') !== new URL(request.url).origin) return answer(403, { ok: false });

  const visitor = visitorKey(request.headers.get('CF-Connecting-IP') ?? 'unknown');
  if (env.CONTACT_LIMIT && !(await env.CONTACT_LIMIT.limit({ key: visitor })).success) {
    return answer(429, { ok: false, problem: 'busy' });
  }

  const body = await readUpTo(request, MAX_BYTES);
  if (!body) return answer(413, { ok: false, problem: 'message' });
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
