'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export const META_PIXEL_ID = '30022069207389474';

type FbqFn = ((
  command: 'init' | 'track' | 'trackCustom',
  eventOrPixelId: string,
  params?: Record<string, unknown>
) => void) & {
  queue?: unknown[][];
};

declare global {
  interface Window {
    fbq?: FbqFn;
  }
}

export function trackMetaEvent(
  eventName: string,
  params?: Record<string, unknown>,
  attempt = 0
): void {
  try {
    if (typeof window === 'undefined') return;
    if (typeof window.fbq === 'function') {
      window.fbq('track', eventName, params);
      return;
    }
    if (attempt < 10) {
      window.setTimeout(() => trackMetaEvent(eventName, params, attempt + 1), 150);
    }
  } catch {
    // Non-blocking
  }
}

export default function MetaPixel() {
  const pathname = usePathname();
  const isFirstLoadRef = useRef(true);
  const isExcludedRoute = Boolean(
    pathname && (pathname.startsWith('/admin') || pathname === '/0112' || pathname.startsWith('/0112/'))
  );

  // Track SPA client-side route transitions without double-firing initial PageView (handled by <head> script)
  useEffect(() => {
    if (isExcludedRoute) return;
    if (isFirstLoadRef.current) {
      isFirstLoadRef.current = false;
      return;
    }
    trackMetaEvent('PageView');
  }, [pathname, isExcludedRoute]);

  if (isExcludedRoute) {
    return null;
  }

  return (
    <noscript>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        height="1"
        width="1"
        style={{ display: 'none' }}
        src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
        alt=""
      />
    </noscript>
  );
}
