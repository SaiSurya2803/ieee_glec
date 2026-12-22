'use client';

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { useTheme } from '@/components/providers/ThemeProvider';
import { rememberSlowDevice, turnOffLetters, useLettersOff } from '../scene-support';
import type { LettersHandle } from './Letters';
import { WORD } from './tuning';
import { warmUpGraphics } from './warm-up';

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

/** Plain text in place of the 3D letters. */
export function StillWord() {
  return (
    <div className="letters-still-frame py-[clamp(4rem,10vw,8rem)]">
      <h2 className="letters-still-word font-display">{WORD}</h2>
    </div>
  );
}

interface LettersStageProps {
  /** Start loading the 3D code. */
  load: boolean;
  /** The letters are what the visitor sees, rather than the map. */
  active: boolean;
}

/** The 3D letters to knock over and throw, which end the globe's journey. */
export function LettersStage({ load, active }: LettersStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const lettersRef = useRef<LettersHandle | null>(null);
  const { theme } = useTheme();
  const [warm, setWarm] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [inView, setInView] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [round, setRound] = useState(0);
  const [railWidth, setRailWidth] = useState(0);
  const still = useLettersOff() || failed;

  useEffect(() => {
    if (!load || still) return;
    let cancelled = false;
    warmUpGraphics().then(() => {
      if (!cancelled) setWarm(true);
    });
    return () => {
      cancelled = true;
    };
  }, [load, still]);

  useEffect(() => {
    const stage = stageRef.current;
    const rail = railRef.current;
    if (!stage || !rail) return;
    const viewObserver = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    viewObserver.observe(stage);
    // Follows the section list as it opens and closes, so that the word stays centred beside it.
    const sizeObserver = new ResizeObserver(() => setRailWidth(rail.offsetWidth));
    sizeObserver.observe(rail);
    return () => {
      viewObserver.disconnect();
      sizeObserver.disconnect();
    };
  }, []);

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
    turnOffLetters();
  }, []);

  return (
    <div ref={stageRef} className="letters-stage absolute inset-0 select-none [-webkit-touch-callout:none]">
      <div ref={railRef} className="absolute right-0 top-0 h-px w-[var(--rail-space)]" />

      {still ? (
        <div className="container-page has-side-rail flex h-full items-center pb-28">
          <div className="w-full">
            <StillWord />
          </div>
        </div>
      ) : (
        <>
          <h2 className="sr-only">{WORD}</h2>
          {warm && (
            <div
              className={`h-full w-full transition-opacity duration-500 ${ready ? '' : 'opacity-0'}`}
            >
              <SceneBoundary onFail={handleFail}>
                <LettersScene
                  lettersRef={lettersRef}
                  fontUrl={process.env.LETTERS_FONT_URL ?? ''}
                  theme={theme}
                  active={active && inView && !tabHidden}
                  round={round}
                  railWidth={railWidth}
                  onReady={handleReady}
                  onSlow={handleSlow}
                />
              </SceneBoundary>
            </div>
          )}
        </>
      )}

      {ready && !still && (
        <div
          className={`letters-hint pointer-events-none absolute inset-x-0 pr-[var(--rail-space)] text-center transition-opacity duration-300 ${
            active ? '' : 'invisible opacity-0'
          }`}
        >
          <p className="text-balance px-4 text-[15px] text-[var(--dim)]">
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
    </div>
  );
}
