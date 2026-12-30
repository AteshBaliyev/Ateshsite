import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { getAllPosts, getPostByAnySlug, savePost } from '@/lib/db';
import { buildAutoPostSeo, SITE_CONFIG } from '@/lib/seo';
import {
  buildHreflangMap,
  isSupportedLocale,
  LOCALE_OPTION_MAP,
  type Locale,
} from '@/lib/i18n/config';
import {
  getAllPostSlugsMap,
  translatePostToLocale,
} from '@/lib/blog-translator';
import BlogPostArticleView from '@/components/BlogPostArticleView';

interface LocaleBlogPostPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: LocaleBlogPostPageProps): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  if (!isSupportedLocale(rawLocale)) {
    return {};
  }
  const locale: Locale = rawLocale;
  const post = await getPostByAnySlug(slug);

  if (!post) {
    return {
      title: 'Article Not Found',
    };
  }

  let hydratedPost = post;
  if (locale !== 'az' && !post.translations?.[locale]?.slug) {
    try {
      const translated = await translatePostToLocale(post, locale, post.translations?.en?.title);
      hydratedPost = {
        ...post,
        translations: {
          ...(post.translations || {}),
          [locale]: translated,
        },
      };
    } catch {
      // Fallback safely
    }
  }

  const seo = buildAutoPostSeo(hydratedPost, locale);
  const loc = seo.loc;
  const slugsMap = getAllPostSlugsMap(hydratedPost);
  const canonicalUrl = `${SITE_CONFIG.url}/${locale}/bloq/${loc.slug}`;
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
    title: `${seo.seoTitle} | Atesh Blog`,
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
      locale: LOCALE_OPTION_MAP[locale].bcp47,
      images: ogImages,
      type: 'article',
      publishedTime: hydratedPost.createdAt,
      modifiedTime: hydratedPost.updatedAt || hydratedPost.createdAt,
      section: loc.category,
      tags: seo.seoKeywords,
      authors: [SITE_CONFIG.author],
      url: canonicalUrl,
      siteName: 'Atəş Balıyev — Atesh Studio',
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

export default async function LocaleBlogPostPage({ params }: LocaleBlogPostPageProps) {
  const { locale: rawLocale, slug } = await params;
  if (!isSupportedLocale(rawLocale)) {
    notFound();
  }
  const locale: Locale = rawLocale;

  const [post, allPosts] = await Promise.all([getPostByAnySlug(slug), getAllPosts()]);
  if (!post) {
    notFound();
  }

  let hydratedPost = post;
  if (locale !== 'az' && !post.translations?.[locale]?.content) {
    try {
      const translated = await translatePostToLocale(post, locale, post.translations?.en?.title);
      hydratedPost = {
        ...post,
        translations: {
          ...(post.translations || {}),
          [locale]: translated,
        },
      };
      savePost(hydratedPost).catch(() => {});
    } catch {
      // Render fallback cleanly
    }
  }

  return <BlogPostArticleView post={hydratedPost} allPosts={allPosts} locale={locale} />;
}
