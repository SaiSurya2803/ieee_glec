import { getSiteConfig } from './content';

export interface ContactSettings {
  turnstileSiteKey: string;
  turnstileSecretKey: string;
  resendApiKey: string;
  /** Sender, such as "IEEE GLEC website <website@your-domain>". */
  from: string;
  /** The club's email from the site settings. */
  to: string;
}

/** Sample addresses such as club@example.edu do not reach anyone. */
const SAMPLE_ADDRESS = /@([^@]+\.)?example\.[a-z]+$/i;

/**
 * Everything the contact form needs, or null while something is missing. Server only: it holds
 * secrets. Pass nothing but `turnstileSiteKey` to the browser.
 */
export function getContactSettings(): ContactSettings | null {
  const to = getSiteConfig().email;
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const turnstileSecretKey = process.env.TURNSTILE_SECRET_KEY;
  const resendApiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!turnstileSiteKey || !turnstileSecretKey || !resendApiKey || !from) return null;
  if (!to || SAMPLE_ADDRESS.test(to)) return null;
  return { turnstileSiteKey, turnstileSecretKey, resendApiKey, from, to };
}
