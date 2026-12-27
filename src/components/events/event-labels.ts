import type { EventSociety } from '@/lib/types';

/** Shown for events that the whole branch runs, rather than one society. */
export const WHOLE_BRANCH = 'IEEE GLEC Student Branch';

export const societyLabel = (society: EventSociety) =>
  society === 'All' ? WHOLE_BRANCH : society;
