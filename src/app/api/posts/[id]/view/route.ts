import { NextResponse } from 'next/server';
import { incrementPostRealView } from '@/lib/db';
import { extractCountryFromRequest, recordCountryAnalytics } from '@/lib/analytics';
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

    const country = extractCountryFromRequest(request);
    const [realViews] = await Promise.all([
      incrementPostRealView(id),
      recordCountryAnalytics(country, 'article_read'),
    ]);

    return NextResponse.json({ success: true, realViews });
  } catch (err) {
    console.error('View tracking error:', err);
    return NextResponse.json({ error: 'Baxış qeydə alına bilmədi' }, { status: 500 });
  }
}
