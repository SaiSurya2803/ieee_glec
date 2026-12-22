'use client';

import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { useTheme } from '@/components/providers/ThemeProvider';

interface TurnstileApi {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      theme: 'light' | 'dark';
      size: 'flexible' | 'compact';
      callback: (token: string) => void;
      'expired-callback': () => void;
      'error-callback': () => boolean;
    },
  ): string;
  reset(id: string): void;
  remove(id: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let loading: Promise<TurnstileApi> | undefined;

function loadTurnstile(): Promise<TurnstileApi> {
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject());
    script.onerror = () => {
      script.remove();
      loading = undefined; // Try again when the visitor next opens the page.
      reject();
    };
    document.head.append(script);
  });
  return loading;
}

export interface TurnstileHandle {
  /** Asks for a new token, because each one works only once. */
  reset: () => void;
}

interface TurnstileProps {
  siteKey: string;
  /** Gets the token, or null when there is no valid one any more. */
  onToken: (token: string | null) => void;
  onError: () => void;
  ref?: Ref<TurnstileHandle>;
}

/** Cloudflare's bot check. Most visitors only see a tick. */
export function Turnstile({ siteKey, onToken, onError, ref }: TurnstileProps) {
  const { theme } = useTheme();
  const boxRef = useRef<HTMLDivElement | null>(null);
  const resetRef = useRef<() => void>(() => {});

  useImperativeHandle(ref, () => ({ reset: () => resetRef.current() }), []);

  useEffect(() => {
    let removed = false;
    let cleanUp = () => {};
    loadTurnstile()
      .then((turnstile) => {
        if (removed || !boxRef.current) return;
        const id = turnstile.render(boxRef.current, {
          sitekey: siteKey,
          theme,
          // The flexible one needs at least 300px, more than small phones have here.
          size: boxRef.current.clientWidth < 300 ? 'compact' : 'flexible',
          callback: onToken,
          'expired-callback': () => onToken(null),
          'error-callback': () => {
            onToken(null);
            onError();
            return true;
          },
        });
        resetRef.current = () => {
          onToken(null);
          turnstile.reset(id);
        };
        cleanUp = () => turnstile.remove(id);
      })
      .catch(() => {
        if (!removed) onError();
      });
    return () => {
      removed = true;
      resetRef.current = () => {};
      onToken(null);
      cleanUp();
    };
  }, [siteKey, theme, onToken, onError]);

  return <div ref={boxRef} className="min-h-[65px]" />;
}
