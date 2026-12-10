import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ContactSection from '@/components/ContactSection';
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
  const url = `${SITE_CONFIG.url}/${locale}/elaqe`;

  return {
    title: `${t.contact.title} | Atəş Balıyev`,
    description: t.contact.subtitle,
    alternates: {
      canonical: url,
      languages: buildHreflangMap(
        (l) => (l === 'az' ? '/elaqe' : `/${l}/elaqe`),
        SITE_CONFIG.url,
        '/elaqe'
      ),
    },
    openGraph: {
      title: `${t.contact.title} | Atəş Balıyev`,
      description: t.contact.subtitle,
      url,
      locale: LOCALE_OPTION_MAP[locale].bcp47,
    },
  };
}

export default async function LocaleContactPage({ params }: Props) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) notFound();
  return <ContactSection isStandalonePage={true} />;
}
