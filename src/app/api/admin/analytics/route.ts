import { NextResponse } from 'next/server';
import { verifyAdminSession } from '@/lib/auth';
import { getCountryAnalytics } from '@/lib/analytics';

export const dynamic = 'force-dynamic';

export async function GET() {
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ error: 'İcazə verilmədi' }, { status: 401 });
  }

  const countries = await getCountryAnalytics();
  return NextResponse.json(
    { countries },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    }
  );
}
