import { NextResponse } from 'next/server';
import { extractCountryFromRequest, recordCountryAnalytics } from '@/lib/analytics';
import { checkRateLimit, getClientIp } from '@/lib/security';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`visit:${ip}`, 20, 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json({ success: true });
    }

    const country = extractCountryFromRequest(request);
    await recordCountryAnalytics(country, 'visit');
    return NextResponse.json({ success: true, country });
  } catch {
    return NextResponse.json({ success: false }, { status: 200 });
  }
}
