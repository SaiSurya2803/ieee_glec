'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type InputHTMLAttributes,
} from 'react';
import {
  MAX_LENGTH,
  findContactErrors,
  readContactValues,
  type ContactErrors,
  type ContactField,
} from '@/lib/contact-message';
import { Turnstile, type TurnstileHandle } from './Turnstile';

const FIELD_ORDER: ContactField[] = ['name', 'email', 'message'];

export function ContactForm({ siteKey, email }: { siteKey: string; email: string }) {
  const formRef = useRef<HTMLFormElement | null>(null);
  const sentRef = useRef<HTMLHeadingElement | null>(null);
  const turnstileRef = useRef<TurnstileHandle | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<'editing' | 'sending' | 'sent'>('editing');
  const [problem, setProblem] = useState('');
  const [errors, setErrors] = useState<ContactErrors>({});

  const handleCheckError = useCallback(() => {
    setProblem(
      'The bot check could not load. Turn off any ad blocker for this page and reload it, or email us instead.',
    );
  }, []);

  // The form is gone after sending, so move screen readers and the keyboard to the message.
  useEffect(() => {
    if (status === 'sent') sentRef.current?.focus();
  }, [status]);

  const showErrors = (found: ContactErrors) => {
    setErrors(found);
    const first = FIELD_ORDER.find((field) => found[field]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'sending') return;
    const values = readContactValues(Object.fromEntries(new FormData(event.currentTarget)));
    const found = findContactErrors(values);
    setProblem('');
    showErrors(found);
    if (Object.keys(found).length > 0) return;
    if (!token) {
      setProblem('The bot check has not finished yet. Wait for the tick, then send again.');
      return;
    }

    setStatus('sending');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, token }),
      });
      if (response.ok) {
        setStatus('sent');
        return;
      }
      const reply = (await response.json().catch(() => ({}))) as {
        message?: string;
        errors?: ContactErrors;
      };
      setProblem(reply.message ?? 'Your message could not be sent. Please try again.');
      showErrors(reply.errors ?? {});
    } catch {
      setProblem('Your message could not be sent. Check your connection and try again.');
    }
    setStatus('editing');
    turnstileRef.current?.reset();
  };

  if (status === 'sent') {
    return (
      <div className="border border-[var(--accent-text)] bg-[var(--surface)] p-6 md:p-8">
        <h2
          ref={sentRef}
          tabIndex={-1}
          className="font-display text-3xl uppercase text-[var(--ink)] focus:outline-none"
        >
          Message sent
        </h2>
        <p className="mt-3 text-base text-[var(--dim)]">
          Thank you for writing. We will reply to the email address you gave.
        </p>
        <button
          type="button"
          onClick={() => setStatus('editing')}
          className="mt-6 rounded-full border border-[var(--line)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--accent-text)]"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      aria-label="Contact form"
      className="grid gap-5 border border-[var(--line)] bg-[var(--surface)] p-5 md:p-8"
    >
      <Field name="name" label="Name" autoComplete="name" error={errors.name} />
      <Field name="email" label="Email" type="email" autoComplete="email" error={errors.email} />
      <Field name="message" label="Message" multiline error={errors.message} />

      <Turnstile
        ref={turnstileRef}
        siteKey={siteKey}
        onToken={setToken}
        onError={handleCheckError}
      />

      {/* Always present, so that screen readers notice when the text appears. */}
      <p role="alert" className="text-sm font-medium text-[var(--danger)] empty:hidden">
        {problem}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[var(--dim)]">
          Or email{' '}
          <a href={`mailto:${email}`} className="text-[var(--ink)] underline underline-offset-4">
            {email}
          </a>
        </p>
        <button
          type="submit"
          aria-disabled={status === 'sending'}
          className="rounded-full bg-[var(--accent)] px-7 py-3 text-sm font-semibold text-white transition-transform hover:scale-[1.02] aria-disabled:opacity-60"
        >
          {status === 'sending' ? 'Sending…' : 'Send message'}
        </button>
      </div>
    </form>
  );
}

interface FieldProps {
  name: ContactField;
  label: string;
  type?: InputHTMLAttributes<HTMLInputElement>['type'];
  autoComplete?: string;
  multiline?: boolean;
  error?: string;
}

function Field({ name, label, type = 'text', autoComplete, multiline, error }: FieldProps) {
  const id = `contact-${name}`;
  const shared = {
    id,
    name,
    required: true,
    maxLength: MAX_LENGTH[name],
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${id}-error` : undefined,
    // 16px text, because iPhones zoom in on anything smaller.
    className:
      'w-full border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-base text-[var(--ink)] focus:border-[var(--accent-text)] focus:outline-2 focus:outline-offset-2 focus:outline-[var(--accent-text)] aria-invalid:border-[var(--danger)]',
  };
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-[var(--ink)]">
        {label}
      </label>
      {multiline ? (
        <textarea rows={6} {...shared} />
      ) : (
        <input type={type} autoComplete={autoComplete} {...shared} />
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-[var(--danger)]">
          {error}
        </p>
      )}
    </div>
  );
}
