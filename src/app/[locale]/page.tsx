import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllPosts, getAllProjects, getAllVideos } from '@/lib/db';
import {
  buildHreflangMap,
  isSupportedLocale,
  LOCALE_OPTION_MAP,
  type Locale,
} from '@/lib/i18n/config';
import { translations } from '@/lib/translations';
import { SITE_CONFIG } from '@/lib/seo';
import Hero from '@/components/Hero';
import CoursesHomeSection from '@/components/CoursesHomeSection';
import AteshStudioSection from '@/components/AteshStudioSection';
import AboutSection from '@/components/AboutSection';
import ProjectsSection from '@/components/ProjectsSection';
import YouTubeSection from '@/components/YouTubeSection';
import BlogSection from '@/components/BlogSection';
import ContactSection from '@/components/ContactSection';

interface LocaleHomeProps {
  params: Promise<{ locale: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: LocaleHomeProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  if (!isSupportedLocale(rawLocale)) {
    return {};
  }
  const locale: Locale = rawLocale;
  const t = translations[locale] || translations.en;
  const canonicalUrl = `${SITE_CONFIG.url}/${locale}`;

  return {
    title: t.meta.siteTitle,
    description: t.meta.siteDescription,
    alternates: {
      canonical: canonicalUrl,
      languages: buildHreflangMap((l) => `/${l}`, SITE_CONFIG.url, '/'),
    },
    openGraph: {
      title: t.meta.siteTitle,
      description: t.meta.siteDescription,
      url: canonicalUrl,
      locale: LOCALE_OPTION_MAP[locale].bcp47,
      type: 'website',
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function LocaleHomePage({ params }: LocaleHomeProps) {
  const { locale: rawLocale } = await params;
  if (!isSupportedLocale(rawLocale)) {
    notFound();
  }
  const locale: Locale = rawLocale;

  const [posts, projects, videos] = await Promise.all([
    getAllPosts(),
    getAllProjects(),
    getAllVideos(),
  ]);

  return (
    <>
      <Hero />
      <CoursesHomeSection />
      <AteshStudioSection />
      <AboutSection />
      <ProjectsSection projects={projects} />
      <YouTubeSection videos={videos} />
      <BlogSection posts={posts} forcedLocale={locale} />
      <ContactSection />
    </>
  );
}
