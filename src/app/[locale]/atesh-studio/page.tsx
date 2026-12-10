import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AteshStudioSection from '@/components/AteshStudioSection';
import {
  buildHreflangMap,
  isSupportedLocale,
  LOCALE_OPTION_MAP,
  type Locale,
} from '@/lib/i18n/config';
import { translations } from '@/lib/translations';
import { SITE_CONFIG } from '@/lib/seo';

interface Props {
  params: Promise<{ locale: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  if (!isSupportedLocale(raw)) return {};
  const locale: Locale = raw;
  const t = translations[locale] || translations.en;
  const url = `${SITE_CONFIG.url}/${locale}/atesh-studio`;

  return {
    title: `${t.studio.devEntityName} — ${t.studio.title}`,
    description: t.studio.descriptionEn,
    alternates: {
      canonical: url,
      languages: buildHreflangMap(
        (l) => (l === 'az' ? '/atesh-studio' : `/${l}/atesh-studio`),
        SITE_CONFIG.url,
        '/atesh-studio'
      ),
    },
    openGraph: {
      title: `${t.studio.devEntityName} | Atəş Balıyev`,
      description: t.studio.descriptionEn,
      url,
      locale: LOCALE_OPTION_MAP[locale].bcp47,
    },
  };
}

export default async function LocaleAteshStudioPage({ params }: Props) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) notFound();
  return <AteshStudioSection isStandalonePage={true} />;
}
