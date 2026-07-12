'use client';

// Fires a page-view beacon to the backend whenever the route changes.
// Purely fire-and-forget — never blocks rendering.

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { trackPageView } from '@/lib/api';

export function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname) trackPageView(pathname);
  }, [pathname]);

  return null;
}
