import {
  findContactErrors,
  readContactValues,
  type ContactErrors,
  type ContactValues,
} from '@/lib/contact-message';
import { getContactSettings, type ContactSettings } from '@/lib/contact-settings';
import { createRateLimiter } from '@/lib/rate-limit';

const TIMEOUT_MS = 8000;

const secondsToWait = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

function fail(status: number, message: string, errors?: ContactErrors, headers?: HeadersInit) {
  return Response.json({ message, errors }, { status, headers });
}

export async function POST(request: Request) {
  // Other websites cannot send JSON here from a visitor's browser.
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return fail(415, 'This form can only be sent from the website.');
  }
  const settings = getContactSettings();
  if (!settings) return fail(503, 'The contact form is not set up yet. Please email us instead.');

  // Vercel sets this header itself, so a visitor cannot fake it there.
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  const wait = secondsToWait(ip);
  if (wait > 0) {
    const minutes = Math.ceil(wait / 60);
    return fail(
      429,
      `Too many messages. Please try again in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`,
      undefined,
      { 'Retry-After': String(wait) },
    );
  }

  const body: unknown = await request.json().catch(() => null);
  const values = readContactValues(body);
  const errors = findContactErrors(values);
  if (Object.keys(errors).length > 0) return fail(400, 'Please check the marked fields.', errors);

  const token = (body as { token?: unknown }).token;
  if (typeof token !== 'string' || !(await isHuman(token, ip, settings))) {
    return fail(403, 'We could not confirm that you are not a bot. Please try again.');
  }
  if (!(await sendEmail(values, settings))) {
    return fail(502, 'Your message could not be sent. Please try again, or email us instead.');
  }
  return Response.json({ message: 'Sent' });
}

/** Asks Cloudflare whether the token is real. Each token works only once. */
async function isHuman(token: string, ip: string, { turnstileSecretKey }: ContactSettings) {
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: turnstileSecretKey,
        response: token,
        ...(ip !== 'unknown' && { remoteip: ip }),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const result = (await response.json()) as { success?: boolean; 'error-codes'?: string[] };
    if (!result.success) console.warn('Contact form: Turnstile said no', result['error-codes']);
    return result.success === true;
  } catch (error) {
    console.error('Contact form: Turnstile did not answer', error);
    return false;
  }
}

/** Sends plain text, so nothing in a message can act as HTML. */
async function sendEmail({ name, email, message }: ContactValues, settings: ContactSettings) {
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${settings.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: settings.from,
        to: [settings.to],
        reply_to: email,
        subject: `Website message from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\n${message}\n\n--\nSent from the contact form on the website. Reply to this email to answer ${name}.`,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) console.error('Contact form: Resend', response.status, await response.text());
    return response.ok;
  } catch (error) {
    console.error('Contact form: Resend did not answer', error);
    return false;
  }
}
