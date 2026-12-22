'use client';

import { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';

export function ShareLinks({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures.
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title, url: window.location.href });
      } catch {
        // User dismissed share sheet.
      }
    } else {
      await handleCopy();
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 font-meta text-[11px] text-[var(--ink)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--accent-text)]"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
            <span>Link copied</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Copy link</span>
          </>
        )}
      </button>
      <button
        type="button"
        onClick={handleNativeShare}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 font-meta text-[11px] text-[var(--ink)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--accent-text)]"
      >
        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Share</span>
      </button>
    </div>
  );
}
