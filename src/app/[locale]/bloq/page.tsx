import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllPosts } from '@/lib/db';
import BlogSection from '@/components/BlogSection';
import JsonLd from '@/components/JsonLd';
import { generateBlogCollectionJsonLd, SITE_CONFIG } from '@/lib/seo';
import {
  buildHreflangMap,
  isSupportedLocale,
  LOCALE_OPTION_MAP,
  type Locale,
} from '@/lib/i18n/config';
import { translations } from '@/lib/translations';

interface LocaleBlogPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; tag?: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: LocaleBlogPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  if (!isSupportedLocale(rawLocale)) {
    return {};
  }
  const locale: Locale = rawLocale;
  const t = translations[locale] || translations.en;
  const canonicalUrl = `${SITE_CONFIG.url}/${locale}/bloq`;

  return {
    title: `${t.blog.portalHeading} | ${t.blog.title}`,
    description: t.blog.subtitle,
    alternates: {
      canonical: canonicalUrl,
      languages: buildHreflangMap(
        (l) => (l === 'az' ? '/bloq' : `/${l}/bloq`),
        SITE_CONFIG.url,
        '/bloq'
      ),
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      title: `${t.blog.portalHeading} | Atəş Balıyev`,
      description: t.blog.subtitle,
      url: canonicalUrl,
      locale: LOCALE_OPTION_MAP[locale].bcp47,
      type: 'website',
      images: [
        {
          url: '/images/atesh-baliyev.png',
          width: 800,
          height: 1000,
          alt: t.blog.portalHeading,
        },
      ],
    },
  };
}

export default async function LocaleBlogPage({ params, searchParams }: LocaleBlogPageProps) {
  const { locale: rawLocale } = await params;
  if (!isSupportedLocale(rawLocale)) {
    notFound();
  }
  const locale: Locale = rawLocale;
  const t = translations[locale] || translations.en;

  const [posts, resolvedParams] = await Promise.all([getAllPosts(), searchParams]);
  const pageUrl = `${SITE_CONFIG.url}/${locale}/bloq`;
  const blogJsonLd = generateBlogCollectionJsonLd(
    posts,
    pageUrl,
    `${t.blog.portalHeading} — ${t.blog.title}`,
    locale
  );

  return (
    <>
      <JsonLd data={blogJsonLd} />
      <div className="pt-2 sm:pt-4">
        <BlogSection
          posts={posts}
          isStandalonePage={true}
          forcedLocale={locale}
          initialQuery={resolvedParams?.q || ''}
          initialTag={resolvedParams?.tag || ''}
        />
      </div>
    </>
  );
}
