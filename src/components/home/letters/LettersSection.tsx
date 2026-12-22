'use client';

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { useLenisScroll } from '@/components/providers/LenisProvider';
import { useTheme } from '@/components/providers/ThemeProvider';
import { watchScene } from '../scene-turn';
import type { LettersHandle } from './Letters';
import { WORD } from './tuning';

const LettersScene = dynamic(() => import('./LettersScene'), { ssr: false });

/** Shows the word as plain text if WebGL, the font or the physics cannot start. */
class SceneBoundary extends Component<
  { children: ReactNode; onFail: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFail();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function LettersSection() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const lettersRef = useRef<LettersHandle | null>(null);
  const { theme } = useTheme();
  const { reducedMotion } = useLenisScroll();
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [onStage, setOnStage] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [round, setRound] = useState(0);

  // Load the 3D code only when the visitor is about to reach it.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || near) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: '50% 0px' },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, [near]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !ready || failed) return;
    return watchScene('letters', stage, setOnStage);
  }, [ready, failed]);

  useEffect(() => {
    const onVisibilityChange = () => setTabHidden(document.hidden);
    // Back and forward can bring the page back exactly as it was left, fallen letters included.
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setRound((current) => current + 1);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pageshow', onPageShow);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pageshow', onPageShow);
    };
  }, []);

  const handleReady = useCallback(() => setReady(true), []);
  const handleFail = useCallback(() => setFailed(true), []);

  return (
    <section
      id="letters"
      aria-labelledby="letters-heading"
      className="letters-section relative border-t border-[var(--line)]"
    >
      <h2 id="letters-heading" className={failed ? 'letters-fallback font-display' : 'sr-only'}>
        {WORD}
      </h2>

      <div ref={stageRef} className="absolute inset-0 select-none [-webkit-touch-callout:none]">
        {near && !failed && (
          <div
            className={`h-full w-full transition-opacity duration-500 ${ready ? '' : 'opacity-0'}`}
          >
            <SceneBoundary onFail={handleFail}>
              <LettersScene
                lettersRef={lettersRef}
                fontUrl={process.env.LETTERS_FONT_URL ?? ''}
                theme={theme}
                active={onStage && !tabHidden}
                reducedMotion={reducedMotion}
                round={round}
                onReady={handleReady}
              />
            </SceneBoundary>
          </div>
        )}
      </div>

      {ready && !failed && (
        <div className="container-page pointer-events-none absolute inset-x-0 bottom-0 pb-14 xl:pb-6">
          <p className="text-[15px] text-[var(--dim)]">
            <span className="[@media(hover:none)]:hidden">
              Swipe across a letter to knock it over, or hold and drag it
            </span>
            <span className="hidden [@media(hover:none)]:inline">
              Tap a letter to knock it over, or hold and drag it
            </span>
          </p>
          <button
            type="button"
            onClick={() => lettersRef.current?.knockNext()}
            className="pointer-events-auto sr-only focus-visible:not-sr-only focus-visible:mt-3 focus-visible:inline-block focus-visible:rounded-full focus-visible:bg-[var(--pill-bg)] focus-visible:px-5 focus-visible:py-2.5 focus-visible:text-sm focus-visible:font-semibold focus-visible:text-[var(--pill-ink)]"
          >
            Knock over the next letter
          </button>
        </div>
      )}
    </section>
  );
}
