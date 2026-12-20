import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  detectLocaleFromAcceptLanguage,
  detectLocaleFromCountry,
  isSupportedLocale,
  matchLanguageTagToLocale,
  type Locale,
} from '@/lib/i18n/config';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const visitorCountry = (
    request.headers.get('x-vercel-ip-country') ||
    request.headers.get('cf-ipcountry') ||
    ''
  )
    .trim()
    .toUpperCase();

  const firstSegment = pathname.split('/')[1];
  const pathLocale = isSupportedLocale(firstSegment) ? firstSegment : null;

  const cookieLocaleRaw = request.cookies.get('atesh_lang')?.value;
  const cookieLocale = isSupportedLocale(cookieLocaleRaw) ? cookieLocaleRaw : null;

  const acceptLanguageHeader = request.headers.get('accept-language');
  const primaryAcceptTag = acceptLanguageHeader?.split(',')[0]?.split(';')[0]?.trim() || '';
  const primarySupportedLocale = matchLanguageTagToLocale(primaryAcceptTag);
  const acceptLocale = detectLocaleFromAcceptLanguage(acceptLanguageHeader);
  const countryLocale = detectLocaleFromCountry(visitorCountry);

  const resolvedLocale: Locale =
    pathLocale || cookieLocale || acceptLocale || countryLocale || 'en';

  const hasExplicitUnsupportedPrimary =
    Boolean(primaryAcceptTag) && primaryAcceptTag !== '*' && primarySupportedLocale === null;

  const requestHeaders = new Headers(request.headers);
  const isPrivateRoute = pathname === '/0112' || pathname.startsWith('/0112/');
  requestHeaders.set('x-atesh-locale', resolvedLocale);
  requestHeaders.set('x-visitor-country', visitorCountry);
  requestHeaders.set('x-browser-supported', hasExplicitUnsupportedPrimary ? '0' : '1');
  if (isPrivateRoute) {
    requestHeaders.set('x-atesh-private', '1');
  }

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  if (isPrivateRoute) {
    response.headers.set(
      'X-Robots-Tag',
      'noindex, nofollow, noarchive, nosnippet, noimageindex'
    );
    return response;
  }

  if (visitorCountry && request.cookies.get('atesh_country')?.value !== visitorCountry) {
    response.cookies.set('atesh_country', visitorCountry, {
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
      sameSite: 'lax',
    });
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|images/|api/|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|html|txt|xml)$).*)',
  ],
};
