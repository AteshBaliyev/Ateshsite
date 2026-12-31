'use client';

import { useEffect, useRef } from 'react';
import Script from 'next/script';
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
    // Cold direct ad landings may mount child effects slightly before afterInteractive script executes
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

  // Track SPA client-side route transitions without double-firing initial PageView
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
    <>
      <Script id="meta-pixel" strategy="afterInteractive">
        {`
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${META_PIXEL_ID}');
          fbq('track', 'PageView');
        `}
      </Script>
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
    </>
  );
}
