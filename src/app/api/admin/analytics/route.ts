import { NextResponse } from 'next/server';
import { verifyAdminSession } from '@/lib/auth';
import { getAllPosts } from '@/lib/db';
import { getDetailedAnalytics } from '@/lib/analytics';
import type { AnalyticsPeriod } from '@/types';

export const dynamic = 'force-dynamic';

const VALID_PERIODS = new Set<AnalyticsPeriod>([
  'today',
  'yesterday',
  'week',
  'month',
  'day',
  'range',
  'all',
]);

export async function GET(request: Request) {
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ error: 'İcazə verilmədi' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const rawPeriod = searchParams.get('period') as AnalyticsPeriod | null;
  const period: AnalyticsPeriod =
    rawPeriod && VALID_PERIODS.has(rawPeriod) ? rawPeriod : 'week';

  const posts = await getAllPosts();
  const report = await getDetailedAnalytics({
    period,
    date: searchParams.get('date'),
    from: searchParams.get('from'),
    to: searchParams.get('to'),
    posts,
  });

  return NextResponse.json(
    {
      ...report,
      countries: report.countries,
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    }
  );
}
