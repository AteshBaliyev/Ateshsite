import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { getProjectBySlug } from '@/lib/db';
import { SITE_CONFIG, toAbsoluteUrl } from '@/lib/seo';
import {
  buildHreflangMap,
  isSupportedLocale,
  LOCALE_OPTION_MAP,
  type Locale,
} from '@/lib/i18n/config';
import ProjectDetailView from '@/components/ProjectDetailView';

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  if (!isSupportedLocale(raw)) return {};
  const locale: Locale = raw;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: 'Project Not Found' };

  const ogImage = toAbsoluteUrl(project.imageUrl);
  const url = `${SITE_CONFIG.url}/${locale}/layiheler/${project.slug}`;

  return {
    title: `${project.title} — ${project.tagline}`,
    description: project.description,
    alternates: {
      canonical: url,
      languages: buildHreflangMap(
        (l) => (l === 'az' ? `/layiheler/${project.slug}` : `/${l}/layiheler/${project.slug}`),
        SITE_CONFIG.url,
        `/layiheler/${project.slug}`
      ),
    },
    openGraph: {
      title: `${project.title} | Atəş Balıyev`,
      description: project.description,
      images: [{ url: ogImage }],
      url,
      locale: LOCALE_OPTION_MAP[locale].bcp47,
    },
  };
}

export default async function LocaleProjectDetailPage({ params }: Props) {
  const { locale: raw, slug } = await params;
  if (!isSupportedLocale(raw)) notFound();
  const locale: Locale = raw;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  return <ProjectDetailView project={project} locale={locale} />;
}
