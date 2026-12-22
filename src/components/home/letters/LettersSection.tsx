'use client';

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { useLenisScroll } from '@/components/providers/LenisProvider';
import { useTheme } from '@/components/providers/ThemeProvider';
import { rememberSlowDevice, turnOffScenes, useSceneOff } from '../scene-support';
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
  const lettersOff = useSceneOff('letters');
  /** Plain text in place of the 3D letters. */
  const still = reducedMotion || lettersOff || failed;
  const [onStage, setOnStage] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [round, setRound] = useState(0);

  // Load the 3D code only when the visitor is about to reach it.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || near || still) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: '50% 0px' },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, [near, still]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !ready || still) return;
    return watchScene('letters', stage, setOnStage);
  }, [ready, still]);

  // The scene has to load again if reduced motion is switched on and then off.
  useEffect(() => {
    if (still) setReady(false);
  }, [still]);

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
  const handleSlow = useCallback(() => {
    rememberSlowDevice();
    turnOffScenes('letters');
  }, []);

  return (
    <section
      id="letters"
      aria-labelledby="letters-heading"
      className={`letters-section relative border-t border-[var(--line)] ${
        still ? 'letters-still dotted-stage container-page has-side-rail' : ''
      }`}
    >
      {still ? (
        <div className="letters-still-frame">
          <h2 id="letters-heading" className="letters-still-word font-display">
            {WORD}
          </h2>
        </div>
      ) : (
        <h2 id="letters-heading" className="sr-only">
          {WORD}
        </h2>
      )}

      {!still && (
        <div ref={stageRef} className="absolute inset-0 select-none [-webkit-touch-callout:none]">
          {near && (
            <div
              className={`h-full w-full transition-opacity duration-500 ${ready ? '' : 'opacity-0'}`}
            >
              <SceneBoundary onFail={handleFail}>
                <LettersScene
                  lettersRef={lettersRef}
                  fontUrl={process.env.LETTERS_FONT_URL ?? ''}
                  theme={theme}
                  active={onStage && !tabHidden}
                  round={round}
                  onReady={handleReady}
                  onSlow={handleSlow}
                />
              </SceneBoundary>
            </div>
          )}
        </div>
      )}

      {ready && !still && (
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
