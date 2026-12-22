'use client';

import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import dynamic from 'next/dynamic';
import { useTheme } from '@/components/providers/ThemeProvider';
import { rememberSlowDevice, turnOffLetters, useLettersOff } from '../scene-support';
import type { LettersHandle } from './Letters';
import { StillLetters } from './StillLetters';
import { controlsHeight } from './stage-box';
import { WORD } from './tuning';
import { loadScene } from './load-scene';

const LettersScene = dynamic(loadScene, { ssr: false });

/** Falls back to the still picture if WebGL, the font or the physics cannot start. */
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

interface LettersStageProps {
  /** Hears the pointer for the letters, before the map does. */
  areaRef: RefObject<HTMLElement | null>;
  /** Start loading the 3D code. */
  load: boolean;
  /** One letter lifts by itself now and then, to show that they can be moved. */
  demo: boolean;
  /** Reports whether there are letters to move. */
  onMovable: (movable: boolean) => void;
}

/** The silver letters that stand on the table, in front of the globe. */
export function LettersStage({ areaRef, load, demo, onMovable }: LettersStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const ghostRef = useRef<HTMLDivElement | null>(null);
  const lettersRef = useRef<LettersHandle | null>(null);
  const { theme } = useTheme();
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [inView, setInView] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const still = useLettersOff() || failed;
  const movable = ready && !still;

  useEffect(() => onMovable(movable), [movable, onMovable]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
      // Whoever comes back finds the word in one piece.
      if (!entry.isIntersecting) lettersRef.current?.standUp();
    });
    observer.observe(stage);
    return () => observer.disconnect();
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

  const handleReady = useCallback(() => setReady(true), []);
  const handleFail = useCallback(() => setFailed(true), []);
  const handleSlow = useCallback(() => {
    rememberSlowDevice();
    turnOffLetters();
  }, []);

  return (
    <>
      <div
        ref={stageRef}
        className="pointer-events-none absolute inset-0 select-none [-webkit-touch-callout:none]"
      >
        {still ? (
          <StillLetters below={controlsHeight} />
        ) : (
          <>
            <h2 className="sr-only">{WORD}</h2>
            {load && (
              <div className="letters-rise h-full w-full" data-ready={ready || undefined}>
                <SceneBoundary onFail={handleFail}>
                  <LettersScene
                    lettersRef={lettersRef}
                    areaRef={areaRef}
                    ghostRef={ghostRef}
                    fontUrl={process.env.LETTERS_FONT_URL ?? ''}
                    theme={theme}
                    active={inView && !tabHidden}
                    demo={demo}
                    onReady={handleReady}
                    onSlow={handleSlow}
                  />
                </SceneBoundary>
              </div>
            )}
            <div ref={ghostRef} className="letters-ghost" aria-hidden="true" />
          </>
        )}
      </div>

      {movable && (
        <div className="focus-keys">
          <button type="button" onClick={() => lettersRef.current?.tipNext()}>
            Tip over the next letter
          </button>
          <button type="button" onClick={() => lettersRef.current?.standUp()}>
            Stand the letters up
          </button>
        </div>
      )}
    </>
  );
}
