import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import { Metadata } from 'next';
import { getAllPosts, getPostByAnySlug, savePost } from '@/lib/db';
import { buildAutoPostSeo, SITE_CONFIG } from '@/lib/seo';
import { buildHreflangMap, isSupportedLocale, type Locale } from '@/lib/i18n/config';
import {
  getAllPostSlugsMap,
  translatePostToLocale,
} from '@/lib/blog-translator';
import BlogPostArticleView from '@/components/BlogPostArticleView';

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = 'force-dynamic';

async function resolveRootBlogLocale(postSlug: string, requestedSlug: string): Promise<Locale> {
  const reqHeaders = await headers();
  const hasManualCookie = reqHeaders.get('cookie')?.includes('atesh_lang=');
  const rawLocale = reqHeaders.get('x-atesh-locale');
  // Preserve native Azerbaijani canonical SEO when visiting canonical AZ URL directly without language cookie
  if (!hasManualCookie && postSlug === requestedSlug) {
    return 'az';
  }
  return isSupportedLocale(rawLocale) ? rawLocale : 'az';
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostByAnySlug(slug);

  if (!post) {
    return {
      title: 'Məqalə Tapılmadı',
    };
  }

  const locale = await resolveRootBlogLocale(post.slug, slug);
  const seo = buildAutoPostSeo(post, locale);
  const loc = seo.loc;
  const slugsMap = getAllPostSlugsMap(post);
  const canonicalUrl =
    locale === 'az'
      ? `${SITE_CONFIG.url}/bloq/${post.slug}`
      : `${SITE_CONFIG.url}/${locale}/bloq/${loc.slug}`;
  const ogImages = [
    {
      url: seo.coverImageUrl,
      width: 1200,
      height: 630,
      alt: seo.coverImageAlt,
    },
    ...(seo.secondaryImageUrl
      ? [
          {
            url: seo.secondaryImageUrl,
            width: 1200,
            height: 630,
            alt: seo.secondaryImageAlt,
          },
        ]
      : []),
  ];

  return {
    title: `${seo.seoTitle} | Atəş Bloq`,
    description: seo.seoDescription,
    keywords: seo.seoKeywords,
    authors: [{ name: 'Atəş Balıyev (Atesh Baliyev)', url: SITE_CONFIG.url }],
    alternates: {
      canonical: canonicalUrl,
      languages: buildHreflangMap(
        (l) => (l === 'az' ? `/bloq/${post.slug}` : `/${l}/bloq/${slugsMap[l]}`),
        SITE_CONFIG.url,
        `/bloq/${post.slug}`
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
      title: seo.seoTitle,
      description: seo.seoDescription,
      images: ogImages,
      type: 'article',
      publishedTime: post.createdAt,
      modifiedTime: post.updatedAt || post.createdAt,
      section: loc.category,
      tags: seo.seoKeywords,
      authors: [SITE_CONFIG.author],
      url: canonicalUrl,
      siteName: 'Atəş Balıyev — Atəş Bloq',
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.seoTitle,
      description: seo.seoDescription,
      images: [{ url: seo.coverImageUrl, alt: seo.coverImageAlt }],
      creator: '@Baliyews',
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([getPostByAnySlug(slug), getAllPosts()]);

  if (!post) {
    notFound();
  }

  let activeLocale = await resolveRootBlogLocale(post.slug, slug);
  // If user directly accessed a specific translated slug (e.g. from another language link), render that locale
  for (const [locKey, tr] of Object.entries(post.translations || {})) {
    if (tr?.slug === slug && isSupportedLocale(locKey)) {
      activeLocale = locKey;
      break;
    }
  }

  let hydratedPost = post;
  if (activeLocale !== 'az' && !post.translations?.[activeLocale]?.content) {
    try {
      const translated = await translatePostToLocale(post, activeLocale, post.translations?.en?.title);
      hydratedPost = {
        ...post,
        translations: {
          ...(post.translations || {}),
          [activeLocale]: translated,
        },
      };
      savePost(hydratedPost).catch(() => {});
    } catch {
      // Fallback cleanly to AZ source
    }
  }

  return <BlogPostArticleView post={hydratedPost} allPosts={allPosts} locale={activeLocale} />;
}
