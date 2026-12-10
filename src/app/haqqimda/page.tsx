import { Metadata } from 'next';
import { headers } from 'next/headers';
import AboutSection from '@/components/AboutSection';
import { buildHreflangMap, isSupportedLocale, type Locale } from '@/lib/i18n/config';
import { translations } from '@/lib/translations';
import { SITE_CONFIG } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const reqHeaders = await headers();
  const rawLocale = reqHeaders.get('x-atesh-locale');
  const locale: Locale = isSupportedLocale(rawLocale) ? rawLocale : 'az';
  const t = translations[locale] || translations.az;

  return {
    title: `${t.nav.about} — Atəş Balıyev (Atesh Baliyev)`,
    description: t.about.bioIntro,
    alternates: {
      canonical: `${SITE_CONFIG.url}/haqqimda`,
      languages: buildHreflangMap(
        (l) => (l === 'az' ? '/haqqimda' : `/${l}/haqqimda`),
        SITE_CONFIG.url,
        '/haqqimda'
      ),
    },
    openGraph: {
      title: `${t.nav.about} | Atəş Balıyev`,
      description: t.about.bioIntro,
      url: `${SITE_CONFIG.url}/haqqimda`,
    },
  };
}

export default function AboutPage() {
  return <AboutSection isStandalonePage={true} />;
}
