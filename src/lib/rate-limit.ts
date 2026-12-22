/**
 * Lets each visitor make `limit` requests per `windowMs`. The count lives in this server's
 * memory, so it starts again after a deploy and each running copy of the site keeps its own.
 * It slows down repeated sending; the Turnstile check is what stops bots.
 */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const visits = new Map<string, number[]>();

  /** Seconds to wait, or 0 when the request may go ahead. */
  return function secondsToWait(visitor: string, now = Date.now()): number {
    for (const [key, times] of visits) {
      if (times[times.length - 1] <= now - windowMs) visits.delete(key);
    }
    const recent = (visits.get(visitor) ?? []).filter((time) => time > now - windowMs);
    if (recent.length >= limit) return Math.ceil((recent[0] + windowMs - now) / 1000);
    visits.set(visitor, [...recent, now]);
    return 0;
  };
}
