'use client';

import { useEffect, useRef, useState } from 'react';
import { PanelRightClose, PanelRightOpen } from 'lucide-react';
import { useLenisScroll } from '@/components/providers/LenisProvider';
import { toggleSideBar } from './side-bars';

export interface RailItem {
  id: string;
  label: string;
  sublabel?: string;
}

interface ProgressRailProps {
  items: RailItem[];
  activeId?: string;
  onSelect?: (id: string) => void;
  ariaLabel?: string;
}

/** A section becomes the current one once its top passes this share of the screen. */
const READING_LINE = 0.4;

/** Whatever the visitor does to scroll by themselves. */
const SCROLL_EVENTS = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const;

export function ProgressRail({
  items,
  activeId: controlledActiveId,
  onSelect,
  ariaLabel = 'Page sections',
}: ProgressRailProps) {
  const { scrollTo } = useLenisScroll();
  const [observedId, setObservedId] = useState<string>(items[0]?.id ?? '');
  const [scrollPct, setScrollPct] = useState(0);

  /** The item just clicked. It stays current until the visitor scrolls away by themselves. */
  const [pickedId, setPickedId] = useState<string | null>(null);
  const railRef = useRef<HTMLElement | null>(null);
  const hideRef = useRef<HTMLButtonElement | null>(null);
  const showRef = useRef<HTMLButtonElement | null>(null);

  const activeId = pickedId ?? controlledActiveId ?? observedId;

  useEffect(() => {
    const updateScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) {
        setScrollPct(0);
        return;
      }
      setScrollPct(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll);
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  useEffect(() => {
    if (controlledActiveId !== undefined || items.length === 0) return;

    // Works out the current section from all of them each time, instead of from whichever one just
    // came into view, so it is right in both directions and after a jump.
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * READING_LINE;
      const atEnd =
        window.scrollY > 0 &&
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      let current = items[0].id;
      for (const { id } of items) {
        const element = document.getElementById(id);
        if (element && (atEnd || element.getBoundingClientRect().top <= line)) current = id;
      }
      setObservedId(current);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [controlledActiveId, items]);

  useEffect(() => {
    if (!pickedId) return;
    const release = (event: Event) => {
      if (railRef.current?.contains(event.target as Node)) return;
      setPickedId(null);
    };
    for (const name of SCROLL_EVENTS) window.addEventListener(name, release, { passive: true });
    return () => {
      for (const name of SCROLL_EVENTS) window.removeEventListener(name, release);
    };
  }, [pickedId]);

  if (items.length === 0) return null;

  const activeIdx = Math.max(
    0,
    items.findIndex((item) => item.id === activeId),
  );
  const activeItem = items[activeIdx];

  const handleClick = (id: string) => {
    setPickedId(id);
    if (onSelect) {
      onSelect(id);
      return;
    }
    const target = document.getElementById(id);
    if (target) {
      scrollTo(target, { duration: 0.95 });
    }
  };

  const label = (
    <>
      <span className="text-[var(--accent-text)] tabular-nums">
        {String(activeIdx + 1).padStart(2, '0')}
      </span>
      <span className="mx-1.5 text-[var(--faint)]">/</span>
      <span>{activeItem.label}</span>
    </>
  );

  return (
    <>
      {/* Below 1280px: ultra-slim hairline progress bar + compact scene indicator */}
      <div className="pointer-events-none fixed left-[var(--sidebar-w)] right-0 top-[var(--header-h)] z-30 h-[2px] bg-transparent xl:hidden">
        <div
          className="h-full origin-left bg-[var(--accent)] transition-transform duration-150"
          style={{ transform: `scaleX(${scrollPct})` }}
        />
      </div>
      <div className="pointer-events-none fixed right-4 bottom-4 z-30 rounded-full border border-[var(--line)] bg-[var(--bg)]/85 px-3 py-1 font-meta text-[11px] text-[var(--ink)] backdrop-blur-md xl:hidden">
        {label}
      </div>

      {/* 1280px and wider, with the list hidden */}
      <button
        ref={showRef}
        type="button"
        title="Show the section list"
        onClick={() => {
          toggleSideBar('rail');
          hideRef.current?.focus({ preventScroll: true });
        }}
        className="side-rail-pill fixed right-[var(--gutter)] bottom-6 z-30 min-h-11 items-center rounded-full border border-[var(--line)] bg-[var(--bg)]/85 px-4 font-meta text-[11px] text-[var(--ink)] backdrop-blur-md transition-colors hover:border-[var(--accent-text)]"
      >
        <PanelRightOpen className="mr-2.5 h-4 w-4" aria-hidden="true" />
        <span className="sr-only">Show the section list. Now at: </span>
        {label}
      </button>

      {/* 1280px and wider: vertical numbered side progress rail */}
      <aside
        ref={railRef}
        aria-label={ariaLabel}
        className="side-rail fixed bottom-4 right-[var(--gutter)] top-[calc(var(--header-h)+1rem)] z-30 hidden w-[148px] flex-col justify-center xl:flex"
      >
        <button
          ref={hideRef}
          type="button"
          onClick={() => {
            toggleSideBar('rail');
            showRef.current?.focus({ preventScroll: true });
          }}
          className="tap-area mb-4 inline-flex shrink-0 items-center gap-2 self-start font-meta text-[11px] text-[var(--dim)] transition-colors hover:text-[var(--ink)]"
        >
          <PanelRightClose className="h-4 w-4" aria-hidden="true" />
          <span>Hide list</span>
        </button>
        <div className="relative min-h-0 overflow-y-auto pl-5">
          {/* Hairline background track */}
          <span
            className="absolute bottom-1 left-[7px] top-1 w-px bg-[var(--line)]"
            aria-hidden="true"
          />
          {/* Dynamic progress fill */}
          <span
            className="absolute left-[7px] top-1 w-px origin-top bg-[var(--accent)] transition-transform duration-300"
            style={{
              height: 'calc(100% - 8px)',
              transform: `scaleY(${items.length > 1 ? Math.max(scrollPct, activeIdx / (items.length - 1)) : 1})`,
            }}
            aria-hidden="true"
          />

          <ol className="space-y-2.5 pointer-coarse:space-y-0">
            {items.map((item, idx) => {
              const isActive = item.id === activeId;
              return (
                <li key={item.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[16px] top-[6px] h-[7px] w-[7px] rounded-full border transition-all duration-300 ${
                      isActive
                        ? 'scale-125 border-[var(--accent)] bg-[var(--accent)]'
                        : 'border-[var(--line)] bg-[var(--bg)]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => handleClick(item.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`group flex w-full flex-col text-left pointer-coarse:min-h-11 font-meta text-[11px] leading-tight transition-colors ${
                      isActive
                        ? 'text-[var(--ink)] font-semibold'
                        : 'text-[var(--dim)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <span className="flex items-baseline gap-1.5">
                      <span
                        className={`tabular-nums text-[10px] ${
                          isActive ? 'text-[var(--accent-text)]' : 'text-[var(--faint)]'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.sublabel && (
                      <span className="ml-[18px] mt-0.5 truncate text-[10px] font-normal text-[var(--faint)]">
                        {item.sublabel}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </aside>
    </>
  );
}
