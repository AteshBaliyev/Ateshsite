import { Metadata } from 'next';
import { headers } from 'next/headers';
import AteshStudioSection from '@/components/AteshStudioSection';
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
    title: `${t.studio.devEntityName} — ${t.studio.title}`,
    description: t.studio.descriptionEn,
    alternates: {
      canonical: `${SITE_CONFIG.url}/atesh-studio`,
      languages: buildHreflangMap(
        (l) => (l === 'az' ? '/atesh-studio' : `/${l}/atesh-studio`),
        SITE_CONFIG.url,
        '/atesh-studio'
      ),
    },
    openGraph: {
      title: `${t.studio.devEntityName} | Atəş Balıyev`,
      description: t.studio.descriptionEn,
      url: `${SITE_CONFIG.url}/atesh-studio`,
    },
  };
}

export default function AteshStudioPage() {
  return <AteshStudioSection isStandalonePage={true} />;
}
