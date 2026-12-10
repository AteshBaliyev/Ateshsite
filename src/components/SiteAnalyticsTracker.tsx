'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function SiteAnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (pathname?.startsWith('/admin')) return;

    const sessionKey = 'atesh_site_visit_tracked';
    try {
      if (sessionStorage.getItem(sessionKey)) return;
      sessionStorage.setItem(sessionKey, '1');
    } catch {
      // Ignore storage failures
    }

    fetch('/api/analytics/track', {
      method: 'POST',
    }).catch(() => {
      // Ignore background analytics failure
    });
  }, [pathname]);

  return null;
}
