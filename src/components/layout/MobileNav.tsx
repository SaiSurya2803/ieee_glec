'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useLenisScroll } from '@/components/providers/LenisProvider';
import { ClubLogo } from './ClubLogo';
import { GlecLogo } from './GlecLogo';
import { NavLinks } from './NavLinks';
import { ThemeToggle } from './ThemeToggle';

/** Matches the drawer-out animations in globals.css. */
const CLOSE_MS = 200;

const ICON_BUTTON =
  'inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] text-[var(--ink)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--accent-text)]';

/** Slim bar and slide-in drawer for screens under 1024px. */
export function MobileNav() {
  const pathname = usePathname();
  const { lockScroll, reducedMotion } = useLenisScroll();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const openDrawer = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    // A modal dialog makes the page behind it inert and returns focus to the button on close.
    dialog.showModal();
    closeBtnRef.current?.focus();
    setOpen(true);
  };

  const closeDrawer = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open || dialog.dataset.closing) return;
    dialog.dataset.closing = 'true';
    closeTimer.current = window.setTimeout(() => dialog.close(), reducedMotion ? 0 : CLOSE_MS);
  }, [reducedMotion]);

  // Runs however the dialog closes, including the browser closing it directly.
  const handleClosed = () => {
    window.clearTimeout(closeTimer.current);
    delete dialogRef.current?.dataset.closing;
    setOpen(false);
  };

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  // Close at once on a new page, because the page wipe fades the open drawer out itself.
  useLayoutEffect(() => {
    dialogRef.current?.close();
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const unlock = lockScroll();
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onChange = () => {
      if (desktop.matches) dialogRef.current?.close();
    };
    desktop.addEventListener('change', onChange);
    return () => {
      desktop.removeEventListener('change', onChange);
      unlock();
    };
  }, [open, lockScroll]);

  // Keep Tab inside the drawer instead of letting it move on to the browser toolbar.
  const trapFocus = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== 'Tab') return;
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('a[href], button'));
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <>
      <header
        className={`site-header fixed inset-x-0 top-0 z-40 h-[var(--header-h)] border-b transition-colors duration-300 lg:hidden ${
          scrolled
            ? 'border-[var(--line)] bg-[var(--bg)]/90 backdrop-blur-md'
            : 'border-transparent bg-transparent'
        }`}
      >
        <div className="container-page flex h-full items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openDrawer}
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls="nav-drawer"
              aria-label="Open navigation menu"
              className={ICON_BUTTON}
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <ClubLogo variant="compact" />
          </div>
          <GlecLogo variant="seal" className="scale-90" />
        </div>
      </header>

      <dialog
        ref={dialogRef}
        id="nav-drawer"
        aria-label="Site navigation"
        className="nav-drawer"
        onKeyDown={trapFocus}
        onCancel={(e) => {
          e.preventDefault();
          closeDrawer();
        }}
        onClose={handleClosed}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeDrawer();
        }}
      >
        <div className="nav-drawer-panel" data-lenis-prevent>
          <div className="flex items-center justify-between px-4">
            <ThemeToggle />
            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeDrawer}
              aria-label="Close navigation menu"
              className={ICON_BUTTON}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="px-4">
            <ClubLogo onNavigate={closeDrawer} />
          </div>
          <nav aria-label="Primary">
            <NavLinks onNavigate={closeDrawer} />
          </nav>
        </div>
      </dialog>
    </>
  );
}
