'use client';

import { useEffect, useState } from 'react';
import { useLenisScroll } from '@/components/providers/LenisProvider';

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

export function ProgressRail({
  items,
  activeId: controlledActiveId,
  onSelect,
  ariaLabel = 'Page sections',
}: ProgressRailProps) {
  const { scrollTo } = useLenisScroll();
  const [observedId, setObservedId] = useState<string>(items[0]?.id ?? '');
  const [scrollPct, setScrollPct] = useState(0);

  const activeId = controlledActiveId ?? observedId;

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

    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top));
        if (visible[0]?.target.id) {
          setObservedId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-28% 0px -48% 0px',
        threshold: [0, 0.2, 0.6],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [controlledActiveId, items]);

  if (items.length === 0) return null;

  const activeIdx = Math.max(
    0,
    items.findIndex((item) => item.id === activeId),
  );
  const activeItem = items[activeIdx];

  const handleClick = (id: string) => {
    if (onSelect) {
      onSelect(id);
      return;
    }
    const target = document.getElementById(id);
    if (target) {
      scrollTo(target, { duration: 0.95 });
    }
  };

  return (
    <>
      {/* Below 1280px: ultra-slim hairline progress bar + compact scene indicator */}
      <div className="pointer-events-none fixed left-[var(--sidebar-w)] right-0 top-[var(--header-h)] z-30 h-[2px] bg-transparent xl:hidden">
        <div
          className="h-full origin-left bg-[var(--accent)] transition-transform duration-150"
          style={{ transform: `scaleX(${scrollPct})` }}
        />
      </div>
      {activeItem && (
        <div className="pointer-events-none fixed right-4 bottom-4 z-30 rounded-full border border-[var(--line)] bg-[var(--bg)]/85 px-3 py-1 font-meta text-[11px] text-[var(--ink)] backdrop-blur-md xl:hidden">
          <span className="text-[var(--accent-text)] tabular-nums">
            {String(activeIdx + 1).padStart(2, '0')}
          </span>
          <span className="mx-1.5 text-[var(--faint)]">/</span>
          <span>{activeItem.label}</span>
        </div>
      )}

      {/* 1280px and wider: vertical numbered side progress rail */}
      <aside
        aria-label={ariaLabel}
        className="fixed right-[var(--gutter)] top-1/2 z-30 hidden w-[148px] -translate-y-1/2 flex-col xl:flex"
      >
        <div className="relative pl-4">
          {/* Hairline background track */}
          <span
            className="absolute bottom-1 left-[3px] top-1 w-px bg-[var(--line)]"
            aria-hidden="true"
          />
          {/* Dynamic progress fill */}
          <span
            className="absolute left-[3px] top-1 w-px origin-top bg-[var(--accent)] transition-transform duration-300"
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
