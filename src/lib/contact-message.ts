/** Checks for the contact form. The browser and the server both use them. */

export type ContactField = 'name' | 'email' | 'message';
export type ContactValues = Record<ContactField, string>;
export type ContactErrors = Partial<Record<ContactField, string>>;

export const MAX_LENGTH: Record<ContactField, number> = { name: 100, email: 254, message: 5000 };

const EMAIL = /^[^\s@<>,;:"()]+@[^\s@<>,;:"()]+\.[^\s@<>,;:"()]+$/;

/** Picks the three fields out of anything, and tidies the spaces. */
export function readContactValues(input: unknown): ContactValues {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>;
  const text = (field: ContactField) => {
    const value = source[field];
    return typeof value === 'string' ? value.trim() : '';
  };
  // A name on one line, because it goes into the subject of the email.
  return { name: text('name').replace(/\s+/g, ' '), email: text('email'), message: text('message') };
}

export function findContactErrors({ name, email, message }: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  if (!name) errors.name = 'Enter your name.';
  else if (name.length > MAX_LENGTH.name) errors.name = `Use at most ${MAX_LENGTH.name} characters.`;

  if (!email) errors.email = 'Enter your email address, so that we can reply.';
  else if (!EMAIL.test(email) || email.length > MAX_LENGTH.email)
    errors.email = 'Enter an address like name@example.com.';

  if (!message) errors.message = 'Write your message.';
  else if (message.length > MAX_LENGTH.message)
    errors.message = `Use at most ${MAX_LENGTH.message} characters.`;
  return errors;
}
