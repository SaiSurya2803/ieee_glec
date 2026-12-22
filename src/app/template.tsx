'use client';

import { ViewTransition, useLayoutEffect, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { useLenisScroll } from '@/components/providers/LenisProvider';

/**
 * Comes before the page, so the scroll position is right by the time the page's own layout
 * effects measure it. An ordinary effect would wait until the wipe has finished.
 */
function StartAtTop() {
  const { stopScroll } = useLenisScroll();

  useLayoutEffect(() => {
    stopScroll();
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [stopScroll]);

  return null;
}

/**
 * Wipes from one page to the next. The animation is in globals.css, with a simpler one for
 * browsers without view transitions. React leaves out the browser's back and forward buttons.
 */
export default function Template({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { reducedMotion } = useLenisScroll();

  return (
    // The key makes pages in the same section, such as two events, count as different pages.
    <ViewTransition
      key={pathname}
      enter={reducedMotion ? 'none' : 'page-wipe-in'}
      exit={reducedMotion ? 'none' : 'page-wipe-out'}
      default="none"
    >
      <div className="route-enter">
        <StartAtTop />
        {children}
      </div>
    </ViewTransition>
  );
}
