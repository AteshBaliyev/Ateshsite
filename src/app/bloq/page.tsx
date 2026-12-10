import { Metadata } from 'next';
import { headers } from 'next/headers';
import { getAllPosts } from '@/lib/db';
import BlogSection from '@/components/BlogSection';
import JsonLd from '@/components/JsonLd';
import { generateBlogCollectionJsonLd, SITE_CONFIG } from '@/lib/seo';
import { buildHreflangMap, isSupportedLocale, type Locale } from '@/lib/i18n/config';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Atəş Bloq | Məqalələr & Texnologiya',
  description:
    'Atəş Balıyevdən süni intellekt agentləri, mobil tətbiqlər, n8n avtomatlaşdırması, Vibe Coding, sistem düşüncəsi və AI SEO haqqında məqalələr.',
  keywords: [
    'Atəş Bloq',
    'Atəş Balıyev bloq',
    'Atesh Baliyev blog',
    'Süni İntellekt məqalələri',
    'n8n avtomatlaşdırma',
    'AI SEO Azərbaycan',
    'Vibe Coding',
    'Atesh Studio',
  ],
  alternates: {
    canonical: `${SITE_CONFIG.url}/bloq`,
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
    title: 'Atəş Bloq | Atəş Balıyev',
    description:
      'Süni intellekt agentləri, n8n avtomatlaşdırması, sistem düşüncəsi və AI SEO analizləri.',
    url: `${SITE_CONFIG.url}/bloq`,
    type: 'website',
    images: [
      {
        url: '/images/atesh-baliyev.png',
        width: 800,
        height: 1000,
        alt: 'Atəş Bloq — Atəş Balıyev',
      },
    ],
  },
};

interface BlogPageProps {
  searchParams: Promise<{ q?: string; tag?: string }>;
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const reqHeaders = await headers();
  const rawLocale = reqHeaders.get('x-atesh-locale');
  const activeLocale: Locale = isSupportedLocale(rawLocale) ? rawLocale : 'az';

  const [posts, resolvedParams] = await Promise.all([getAllPosts(), searchParams]);
  const blogJsonLd = generateBlogCollectionJsonLd(
    posts,
    `${SITE_CONFIG.url}/bloq`,
    'Atəş Bloq — Məqalələr və Texnologiya',
    activeLocale
  );

  return (
    <>
      <JsonLd data={blogJsonLd} />
      <div className="pt-2 sm:pt-4">
        <BlogSection
          posts={posts}
          isStandalonePage={true}
          initialQuery={resolvedParams?.q || ''}
          initialTag={resolvedParams?.tag || ''}
        />
      </div>
    </>
  );
}
