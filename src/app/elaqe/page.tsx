import { Metadata } from 'next';
import { headers } from 'next/headers';
import ContactSection from '@/components/ContactSection';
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
    title: `${t.contact.title} | Atəş Balıyev`,
    description: t.contact.subtitle,
    alternates: {
      canonical: `${SITE_CONFIG.url}/elaqe`,
      languages: buildHreflangMap(
        (l) => (l === 'az' ? '/elaqe' : `/${l}/elaqe`),
        SITE_CONFIG.url,
        '/elaqe'
      ),
    },
    openGraph: {
      title: `${t.contact.title} | Atəş Balıyev`,
      description: t.contact.subtitle,
      url: `${SITE_CONFIG.url}/elaqe`,
    },
  };
}

export default function ContactPage() {
  return <ContactSection isStandalonePage={true} />;
}
