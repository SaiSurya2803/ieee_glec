'use client';

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { useTheme } from '@/components/providers/ThemeProvider';
import { rememberSlowDevice, turnOffLetters, useLettersOff } from '../scene-support';
import type { LettersHandle } from './Letters';
import { WORD } from './tuning';
import type { Room } from './camera-fit';
import { loadScene } from './load-scene';

const LettersScene = dynamic(loadScene, { ssr: false });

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
  /** The letters are at least partly on the screen. */
  shown: boolean;
  /** The letters are what the visitor sees, rather than the map. */
  active: boolean;
}

/** The silver 3D letters to pick up and drop, which end the globe's journey. */
export function LettersStage({ load, shown, active }: LettersStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const ghostRef = useRef<HTMLDivElement | null>(null);
  const roomRef = useRef<HTMLDivElement | null>(null);
  const lettersRef = useRef<LettersHandle | null>(null);
  const { theme } = useTheme();
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [inView, setInView] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [room, setRoom] = useState<Room | null>(null);
  const still = useLettersOff() || failed;

  useEffect(() => {
    const stage = stageRef.current;
    const roomElement = roomRef.current;
    if (!stage || !roomElement) return;
    // The margin matters: a stage that only touches the edge of the screen would still count as seen.
    const viewObserver = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: '-8px',
    });
    viewObserver.observe(stage);
    // Follows the window, and the section list as it opens and closes.
    const sizeObserver = new ResizeObserver(() => {
      const { offsetWidth, offsetHeight, offsetTop } = roomElement;
      setRoom({ width: offsetWidth, top: offsetTop, bottom: offsetTop + offsetHeight });
    });
    sizeObserver.observe(roomElement);
    return () => {
      viewObserver.disconnect();
      sizeObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => setTabHidden(document.hidden);
    // Back and forward can bring the page back exactly as it was left, fallen letters included.
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) lettersRef.current?.standUp();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pageshow', onPageShow);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pageshow', onPageShow);
    };
  }, []);

  // Whoever comes back finds the word in one piece.
  const seen = shown && inView;
  useEffect(() => {
    if (!seen) lettersRef.current?.standUp();
  }, [seen]);

  const handleReady = useCallback(() => setReady(true), []);
  const handleFail = useCallback(() => setFailed(true), []);
  const handleSlow = useCallback(() => {
    rememberSlowDevice();
    turnOffLetters();
  }, []);

  return (
    <div ref={stageRef} className="letters-stage absolute inset-0 select-none [-webkit-touch-callout:none]">
      <div ref={roomRef} className="letters-room absolute inset-x-[var(--rail-space)] invisible" />

      {still ? (
        <div className="container-page flex h-full items-center pb-28">
          <div className="w-full px-[var(--rail-space)]">
            <StillWord />
          </div>
        </div>
      ) : (
        <>
          <h2 className="sr-only">{WORD}</h2>
          {load && room && (
            <div
              className={`h-full w-full transition-opacity duration-500 ${ready ? '' : 'opacity-0'}`}
            >
              <SceneBoundary onFail={handleFail}>
                <LettersScene
                  lettersRef={lettersRef}
                  areaRef={stageRef}
                  ghostRef={ghostRef}
                  fontUrl={process.env.LETTERS_FONT_URL ?? ''}
                  theme={theme}
                  room={room}
                  active={active && inView && !tabHidden}
                  onReady={handleReady}
                  onSlow={handleSlow}
                />
              </SceneBoundary>
            </div>
          )}
          {/* Keeps the section list readable over the edge of the disc */}
          <div className="letters-scrim absolute inset-y-0 right-0 w-[var(--rail-space)]" />
          <div ref={ghostRef} className="letters-ghost" aria-hidden="true" />
        </>
      )}

      {ready && !still && (
        <>
          <p
            className={`letters-hint pointer-events-none absolute inset-x-0 text-balance px-4 text-center text-[15px] text-[var(--dim)] transition-opacity duration-300 ${
              active ? '' : 'invisible opacity-0'
            }`}
          >
            <span className="[@media(hover:none)]:hidden">Hold and drag a letter</span>
            <span className="hidden [@media(hover:none)]:inline">Hold a letter, then drag it</span>
          </p>
          <div className="focus-keys">
            <button type="button" onClick={() => lettersRef.current?.tipNext()}>
              Tip over the next letter
            </button>
            <button type="button" onClick={() => lettersRef.current?.standUp()}>
              Stand the letters up
            </button>
          </div>
        </>
      )}
    </div>
  );
}
