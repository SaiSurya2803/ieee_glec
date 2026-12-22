'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ScrollOptions {
  duration?: number;
  easing?: (t: number) => number;
  /** Not called when the visitor interrupts the scroll. */
  onComplete?: () => void;
}

interface LenisContextValue {
  /** Elements land below the mobile header, using scroll-padding-top from globals.css. */
  scrollTo: (target: string | number | HTMLElement, options?: ScrollOptions) => void;
  /** Ends a scrollTo that is still running, leaving the page where it is. */
  stopScroll: () => void;
  /** Stops the page scrolling behind an overlay. Returns a function that undoes it. */
  lockScroll: () => () => void;
  reducedMotion: boolean;
}

const LenisContext = createContext<LenisContextValue>({
  scrollTo: () => {},
  stopScroll: () => {},
  lockScroll: () => () => {},
  reducedMotion: false,
});

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function subscribeToMotion(listener: () => void): () => void {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
}

export function LenisProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
  const pathname = usePathname();

  useEffect(() => {
    if (reducedMotion) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      // Fingers scroll the page natively, with the phone's own momentum. On touchscreens Lenis
      // only runs scrollTo, such as the globe's automatic journey.
      syncTouch: false,
    });

    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  // The page template puts a new page at the top (src/app/template.tsx).
  useEffect(() => {
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  const scrollTo = useCallback(
    (
      target: string | number | HTMLElement,
      options?: ScrollOptions,
    ) => {
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(target, {
          duration: options?.duration ?? 1.0,
          easing: options?.easing,
          onComplete: options?.onComplete,
        });
        return;
      }

      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: 'auto' });
        return;
      }
      const el =
        typeof target === 'string'
          ? document.querySelector<HTMLElement>(target)
          : target;
      el?.scrollIntoView({ block: 'start', behavior: 'auto' });
    },
    [reducedMotion],
  );

  const stopScroll = useCallback(() => lenisRef.current?.reset(), []);

  const lockScroll = useCallback(() => {
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    lenisRef.current?.stop();
    return () => {
      root.style.overflow = previous;
      lenisRef.current?.start();
    };
  }, []);

  return (
    <LenisContext.Provider value={{ scrollTo, stopScroll, lockScroll, reducedMotion }}>
      {children}
    </LenisContext.Provider>
  );
}

export function useLenisScroll() {
  return useContext(LenisContext);
}
