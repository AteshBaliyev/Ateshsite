import { NextResponse } from 'next/server';
import { incrementPostRealView } from '@/lib/db';
import {
  extractCountryFromRequest,
  parseDeviceFromUserAgent,
  parseTrafficSource,
  recordAnalyticsEvent,
} from '@/lib/analytics';
import { isSupportedLocale } from '@/lib/i18n/config';
import { checkRateLimit, getClientIp } from '@/lib/security';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`view:${ip}`, 30, 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json({ success: true });
    }

    const { id } = await params;
    if (!id || id.length > 120) {
      return NextResponse.json({ error: 'Post ID tələb olunur' }, { status: 400 });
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

    const [realViews] = await Promise.all([
      incrementPostRealView(id),
      recordAnalyticsEvent({
        country,
        eventType: 'article_read',
        postId: id,
        device,
        source,
        locale: isSupportedLocale(rawLocale) ? rawLocale : undefined,
      }),
    ]);

    return NextResponse.json({ success: true, realViews });
  } catch (err) {
    console.error('View tracking error:', err);
    return NextResponse.json({ error: 'Baxış qeydə alına bilmədi' }, { status: 500 });
  }
}
