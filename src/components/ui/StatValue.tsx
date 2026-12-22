import type { StatNumber } from '@/lib/types';

interface StatValueProps {
  value: StatNumber;
  suffix?: string;
  /** Hook for the scroll count-up. Only applied to real numbers. */
  countUpClassName?: string;
}

/** Shows a dash until the real figure replaces [PLACEHOLDER] in /content. */
export function StatValue({ value, suffix, countUpClassName }: StatValueProps) {
  if (typeof value !== 'number') {
    return (
      <>
        <span aria-hidden="true">—</span>
        <span className="sr-only">To be announced</span>
      </>
    );
  }
  return (
    <>
      <span className={countUpClassName} data-target={value}>
        {value}
      </span>
      {suffix && <span className="text-[var(--accent-text)]">{suffix}</span>}
    </>
  );
}
