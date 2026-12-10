import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllProjects } from '@/lib/db';
import ProjectsSection from '@/components/ProjectsSection';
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
  const url = `${SITE_CONFIG.url}/${locale}/layiheler`;

  return {
    title: `${t.projects.title} | Atəş Balıyev`,
    description: t.projects.subtitle,
    alternates: {
      canonical: url,
      languages: buildHreflangMap(
        (l) => (l === 'az' ? '/layiheler' : `/${l}/layiheler`),
        SITE_CONFIG.url,
        '/layiheler'
      ),
    },
    openGraph: {
      title: `${t.projects.title} | Atəş Balıyev`,
      description: t.projects.subtitle,
      url,
      locale: LOCALE_OPTION_MAP[locale].bcp47,
    },
  };
}

export default async function LocaleProjectsPage({ params }: Props) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) notFound();
  const projects = await getAllProjects();

  return (
    <div className="pt-4">
      <ProjectsSection projects={projects} isStandalonePage={true} />
    </div>
  );
}
