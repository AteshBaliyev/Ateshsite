import { NextResponse } from 'next/server';
import {
  extractCountryFromRequest,
  parseDeviceFromUserAgent,
  parseTrafficSource,
  recordAnalyticsEvent,
} from '@/lib/analytics';
import { isSupportedLocale } from '@/lib/i18n/config';
import { checkRateLimit, getClientIp } from '@/lib/security';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`visit:${ip}`, 20, 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json({ success: true });
    }

    const body = await request.json().catch(() => ({}));
    const rawLocale = typeof body?.locale === 'string' ? body.locale : undefined;
    const rawReferrer =
      typeof body?.referrer === 'string' && body.referrer
        ? body.referrer
        : request.headers.get('referer');

    const country = extractCountryFromRequest(request);
    const device = parseDeviceFromUserAgent(request.headers.get('user-agent'));
    const source = parseTrafficSource(rawReferrer);

    await recordAnalyticsEvent({
      country,
      eventType: 'visit',
      device,
      source,
      locale: isSupportedLocale(rawLocale) ? rawLocale : undefined,
    });

    return NextResponse.json({ success: true, country });
  } catch {
    return NextResponse.json({ success: false }, { status: 200 });
  }
}
