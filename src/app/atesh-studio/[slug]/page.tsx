import { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { getStudioAppBySlug, STUDIO_APPS } from '@/data/studioApps';
import { buildHreflangMap, isSupportedLocale, type Locale } from '@/lib/i18n/config';
import { SITE_CONFIG } from '@/lib/seo';
import StudioAppDetailView from '@/components/StudioAppDetailView';

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const app = getStudioAppBySlug(slug);
  if (!app) return { title: 'App Not Found' };

  const reqHeaders = await headers();
  const rawLocale = reqHeaders.get('x-atesh-locale');
  const locale: Locale = isSupportedLocale(rawLocale) ? rawLocale : 'az';
  const desc = app.overview[locale] || app.overview.en;
  const canonicalUrl = `${SITE_CONFIG.url}/atesh-studio/${app.id}`;

  return {
    title: `${app.name} — Atesh Studio`,
    description: desc,
    alternates: {
      canonical: canonicalUrl,
      languages: buildHreflangMap(
        (l) => (l === 'az' ? `/atesh-studio/${app.id}` : `/${l}/atesh-studio/${app.id}`),
        SITE_CONFIG.url,
        `/atesh-studio/${app.id}`
      ),
    },
    openGraph: {
      title: `${app.name} | Atesh Studio`,
      description: desc,
      url: canonicalUrl,
    },
  };
}

export default async function StudioAppDetailPage({ params }: Props) {
  const { slug } = await params;
  const app = getStudioAppBySlug(slug);
  if (!app) notFound();

  const reqHeaders = await headers();
  const rawLocale = reqHeaders.get('x-atesh-locale');
  const locale: Locale = isSupportedLocale(rawLocale) ? rawLocale : 'az';
  const otherApps = STUDIO_APPS.filter((a) => a.id !== app.id);

  return <StudioAppDetailView app={app} otherApps={otherApps} locale={locale} />;
}
