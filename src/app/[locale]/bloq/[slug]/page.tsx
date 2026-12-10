import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { getAllPosts, getPostByAnySlug, savePost } from '@/lib/db';
import { SITE_CONFIG, toAbsoluteUrl } from '@/lib/seo';
import {
  buildHreflangMap,
  isSupportedLocale,
  LOCALE_OPTION_MAP,
  type Locale,
} from '@/lib/i18n/config';
import {
  getAllPostSlugsMap,
  getLocalizedPostFields,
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

  const loc = getLocalizedPostFields(hydratedPost, locale);
  const slugsMap = getAllPostSlugsMap(hydratedPost);
  const canonicalUrl = `${SITE_CONFIG.url}/${locale}/bloq/${loc.slug}`;
  const ogImage = toAbsoluteUrl(hydratedPost.coverImage);

  return {
    title: `${loc.title} | Atesh Blog`,
    description: loc.excerpt,
    keywords: [
      ...(loc.tags || []),
      loc.category,
      'Atəş Balıyev',
      'Atesh Baliyev',
      'Atesh Studio',
    ],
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
      title: loc.title,
      description: loc.excerpt,
      locale: LOCALE_OPTION_MAP[locale].bcp47,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${loc.title} — Atesh Studio`,
        },
      ],
      type: 'article',
      publishedTime: hydratedPost.createdAt,
      modifiedTime: hydratedPost.updatedAt || hydratedPost.createdAt,
      section: loc.category,
      tags: loc.tags,
      authors: [SITE_CONFIG.author],
      url: canonicalUrl,
      siteName: 'Atəş Balıyev — Atesh Studio',
    },
    twitter: {
      card: 'summary_large_image',
      title: loc.title,
      description: loc.excerpt,
      images: [ogImage],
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
