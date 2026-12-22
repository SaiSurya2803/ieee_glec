import type { EventSociety } from '@/lib/types';

export const societyLabel = (society: EventSociety) =>
  society === 'All' ? 'All societies' : society;
