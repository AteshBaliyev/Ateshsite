import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AboutSection from '@/components/AboutSection';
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
  const url = `${SITE_CONFIG.url}/${locale}/haqqimda`;

  return {
    title: `${t.nav.about} — Atəş Balıyev (Atesh Baliyev)`,
    description: t.about.bioIntro,
    alternates: {
      canonical: url,
      languages: buildHreflangMap(
        (l) => (l === 'az' ? '/haqqimda' : `/${l}/haqqimda`),
        SITE_CONFIG.url,
        '/haqqimda'
      ),
    },
    openGraph: {
      title: `${t.nav.about} | Atəş Balıyev`,
      description: t.about.bioIntro,
      url,
      locale: LOCALE_OPTION_MAP[locale].bcp47,
    },
  };
}

export default async function LocaleAboutPage({ params }: Props) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) notFound();
  return <AboutSection isStandalonePage={true} />;
}
