import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import { Metadata } from 'next';
import { getProjectBySlug } from '@/lib/db';
import { SITE_CONFIG, toAbsoluteUrl } from '@/lib/seo';
import { buildHreflangMap, isSupportedLocale, type Locale } from '@/lib/i18n/config';
import ProjectDetailView from '@/components/ProjectDetailView';

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return {
      title: 'Layihə Tapılmadı',
    };
  }

  const ogImage = toAbsoluteUrl(project.imageUrl);

  return {
    title: `${project.title} - ${project.tagline}`,
    description: project.description,
    alternates: {
      canonical: `${SITE_CONFIG.url}/layiheler/${project.slug}`,
      languages: buildHreflangMap(
        (l) => (l === 'az' ? `/layiheler/${project.slug}` : `/${l}/layiheler/${project.slug}`),
        SITE_CONFIG.url,
        `/layiheler/${project.slug}`
      ),
    },
    openGraph: {
      title: `${project.title} | Atəş Balıyev Portfolio`,
      description: project.description,
      images: [{ url: ogImage }],
      url: `${SITE_CONFIG.url}/layiheler/${project.slug}`,
    },
    twitter: {
      card: 'summary_large_image',
      title: project.title,
      description: project.description,
      images: [ogImage],
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const reqHeaders = await headers();
  const rawLocale = reqHeaders.get('x-atesh-locale');
  const locale: Locale = isSupportedLocale(rawLocale) ? rawLocale : 'az';

  return <ProjectDetailView project={project} locale={locale} />;
}
