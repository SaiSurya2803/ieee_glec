import { useSyncExternalStore } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SIDE_BAR_KEYS, type SideBar } from './side-bars-script';

/**
 * The menu on the left and the section list on the right can each be hidden on wide screens.
 * The <html> element holds the state (data-menu and data-rail), and globals.css does the rest.
 */

/** A little longer than the transition in globals.css. */
const MOVE_MS = 420;

const listeners = new Set<() => void>();
let settle: number | undefined;

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function isOpen(bar: SideBar): boolean {
  const value = document.documentElement.getAttribute(`data-${bar}`);
  return bar === 'rail' ? value === 'on' : value !== 'off';
}

export function useSideBarOpen(bar: SideBar): boolean {
  return useSyncExternalStore(
    subscribe,
    () => isOpen(bar),
    () => bar !== 'rail',
  );
}

export function toggleSideBar(bar: SideBar) {
  const root = document.documentElement;
  const open = !isOpen(bar);
  // Only while a bar moves, or resizing the window would animate the whole page too.
  root.setAttribute('data-bars-moving', '');
  if (bar === 'rail') {
    if (open) root.setAttribute('data-rail', 'on');
    else root.removeAttribute('data-rail');
  } else {
    if (open) root.removeAttribute('data-menu');
    else root.setAttribute('data-menu', 'off');
  }
  try {
    if (bar === 'rail') {
      if (open) window.localStorage.setItem(SIDE_BAR_KEYS.rail, 'on');
      else window.localStorage.removeItem(SIDE_BAR_KEYS.rail);
    } else {
      if (open) window.localStorage.removeItem(SIDE_BAR_KEYS.menu);
      else window.localStorage.setItem(SIDE_BAR_KEYS.menu, 'off');
    }
  } catch {
    // Ignore storage failures in restricted browsing modes.
  }
  for (const listener of listeners) listener();

  window.clearTimeout(settle);
  settle = window.setTimeout(() => {
    root.removeAttribute('data-bars-moving');
    // The page is wider or narrower now, so everything that starts at a scroll position moved.
    ScrollTrigger.refresh();
  }, MOVE_MS);
}
