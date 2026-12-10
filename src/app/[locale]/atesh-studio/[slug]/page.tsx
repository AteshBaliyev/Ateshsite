import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getStudioAppBySlug, STUDIO_APPS } from '@/data/studioApps';
import {
  buildHreflangMap,
  isSupportedLocale,
  LOCALE_OPTION_MAP,
  type Locale,
} from '@/lib/i18n/config';
import { SITE_CONFIG } from '@/lib/seo';
import StudioAppDetailView from '@/components/StudioAppDetailView';

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  if (!isSupportedLocale(raw)) return {};
  const locale: Locale = raw;
  const app = getStudioAppBySlug(slug);
  if (!app) return { title: 'App Not Found' };

  const desc = app.overview[locale] || app.overview.en;
  const url = `${SITE_CONFIG.url}/${locale}/atesh-studio/${app.id}`;

  return {
    title: `${app.name} — Atesh Studio`,
    description: desc,
    alternates: {
      canonical: url,
      languages: buildHreflangMap(
        (l) => (l === 'az' ? `/atesh-studio/${app.id}` : `/${l}/atesh-studio/${app.id}`),
        SITE_CONFIG.url,
        `/atesh-studio/${app.id}`
      ),
    },
    openGraph: {
      title: `${app.name} | Atesh Studio`,
      description: desc,
      url,
      locale: LOCALE_OPTION_MAP[locale].bcp47,
    },
  };
}

export default async function LocaleStudioAppDetailPage({ params }: Props) {
  const { locale: raw, slug } = await params;
  if (!isSupportedLocale(raw)) notFound();
  const locale: Locale = raw;
  const app = getStudioAppBySlug(slug);
  if (!app) notFound();

  const otherApps = STUDIO_APPS.filter((a) => a.id !== app.id);
  return <StudioAppDetailView app={app} otherApps={otherApps} locale={locale} />;
}
