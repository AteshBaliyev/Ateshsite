import { Metadata } from 'next';
import { getAllPosts } from '@/lib/db';
import BlogSection from '@/components/BlogSection';
import JsonLd from '@/components/JsonLd';
import { generateBlogCollectionJsonLd, SITE_CONFIG } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Bloq & Texnologiya Xəbər Portalı | Atəş Balıyev',
  description:
    'Atəş Balıyevdən süni intellekt agentləri, mobil tətbiqlər, n8n avtomatlaşdırması, Vibe Coding, sistem düşüncəsi və AI SEO haqqında məqalələr və texnoloji xəbərlər.',
  keywords: [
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
    title: 'Bloq & Texnologiya Xəbər Portalı | Atəş Balıyev',
    description:
      'Süni intellekt agentləri, n8n avtomatlaşdırması, sistem düşüncəsi və AI SEO analizləri.',
    url: `${SITE_CONFIG.url}/bloq`,
    type: 'website',
    images: [
      {
        url: '/images/atesh-baliyev.png',
        width: 800,
        height: 1000,
        alt: 'Atəş Balıyev — Bloq və Texnologiya Xəbər Portalı',
      },
    ],
  },
};

interface BlogPageProps {
  searchParams: Promise<{ q?: string; tag?: string }>;
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const [posts, resolvedParams] = await Promise.all([getAllPosts(), searchParams]);
  const blogJsonLd = generateBlogCollectionJsonLd(posts);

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
