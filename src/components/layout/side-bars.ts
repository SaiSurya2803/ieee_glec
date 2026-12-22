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
  return document.documentElement.getAttribute(`data-${bar}`) !== 'off';
}

export function useSideBarOpen(bar: SideBar): boolean {
  return useSyncExternalStore(
    subscribe,
    () => isOpen(bar),
    () => true,
  );
}

export function toggleSideBar(bar: SideBar) {
  const root = document.documentElement;
  const open = !isOpen(bar);
  // Only while a bar moves, or resizing the window would animate the whole page too.
  root.setAttribute('data-bars-moving', '');
  if (open) root.removeAttribute(`data-${bar}`);
  else root.setAttribute(`data-${bar}`, 'off');
  try {
    if (open) window.localStorage.removeItem(SIDE_BAR_KEYS[bar]);
    else window.localStorage.setItem(SIDE_BAR_KEYS[bar], 'off');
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
