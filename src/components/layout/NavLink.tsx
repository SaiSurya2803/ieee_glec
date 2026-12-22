'use client';

import type { ComponentProps, MouseEvent } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavLinkProps extends Omit<ComponentProps<typeof Link>, 'href' | 'onClick'> {
  href: string;
  onNavigate?: () => void;
}

/** A site link that goes back to the top when it points at the page you are already on. */
export function NavLink({ href, onNavigate, ...props }: NavLinkProps) {
  const pathname = usePathname();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    // Leave "open in a new tab" clicks alone.
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    // Not a route change, so LenisProvider won't reset the scroll. Native scrolling also works
    // while the drawer has Lenis stopped.
    if (pathname === href) window.scrollTo(0, 0);
    onNavigate?.();
  };

  return <Link href={href} onClick={handleClick} {...props} />;
}
