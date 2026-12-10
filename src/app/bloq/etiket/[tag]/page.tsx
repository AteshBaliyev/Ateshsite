import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getAllPosts } from '@/lib/db';
import BlogSection from '@/components/BlogSection';
import JsonLd from '@/components/JsonLd';
import { generateBlogCollectionJsonLd, SITE_CONFIG, slugifyTag } from '@/lib/seo';

interface TagPageProps {
  params: Promise<{ tag: string }>;
}

export const dynamic = 'force-dynamic';

function findTagMatches(tagSlug: string, posts: Awaited<ReturnType<typeof getAllPosts>>) {
  const normalizedTarget = slugifyTag(decodeURIComponent(tagSlug));
  let resolvedDisplayTag = decodeURIComponent(tagSlug);

  const matchingPosts = posts.filter((post) => {
    if (post.published === false) return false;
    const candidateTags = [
      ...(post.tags || []),
      ...Object.values(post.translations || {}).flatMap((tr) => tr?.tags || []),
    ];
    for (const rawTag of candidateTags) {
      if (
        (normalizedTarget && slugifyTag(rawTag) === normalizedTarget) ||
        rawTag.toLowerCase() === resolvedDisplayTag.toLowerCase()
      ) {
        resolvedDisplayTag = rawTag;
        return true;
      }
    }
    return false;
  });

  return { matchingPosts, resolvedDisplayTag };
}

export async function generateMetadata({ params }: TagPageProps): Promise<Metadata> {
  const { tag } = await params;
  const posts = await getAllPosts();
  const { matchingPosts, resolvedDisplayTag } = findTagMatches(tag, posts);

  if (matchingPosts.length === 0) {
    return {
      title: 'Etiket Tapılmadı | Atəş Balıyev Bloq',
    };
  }

  const canonicalUrl = `${SITE_CONFIG.url}/bloq/etiket/${slugifyTag(resolvedDisplayTag)}`;
  const description = `#${resolvedDisplayTag} mövzusu üzrə Atəş Balıyev tərəfindən paylaşılan ${matchingPosts.length} məqalə, analiz və texnoloji bələdçi.`;

  return {
    title: `#${resolvedDisplayTag} — Yazılar | Atəş Bloq`,
    description,
    keywords: [resolvedDisplayTag, 'Atəş Balıyev', 'Atesh Baliyev', 'Atesh Studio', 'Bloq'],
    alternates: {
      canonical: canonicalUrl,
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
      title: `#${resolvedDisplayTag} | Atəş Balıyev Bloq`,
      description,
      url: canonicalUrl,
      images: matchingPosts[0]?.coverImage ? [{ url: matchingPosts[0].coverImage }] : undefined,
    },
  };
}

export default async function BlogTagPage({ params }: TagPageProps) {
  const { tag } = await params;
  const posts = await getAllPosts();
  const { matchingPosts, resolvedDisplayTag } = findTagMatches(tag, posts);

  if (matchingPosts.length === 0) {
    notFound();
  }

  const pageUrl = `${SITE_CONFIG.url}/bloq/etiket/${slugifyTag(resolvedDisplayTag)}`;
  const jsonLd = generateBlogCollectionJsonLd(
    matchingPosts,
    pageUrl,
    `#${resolvedDisplayTag} — Atəş Balıyev Bloq`
  );

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="pt-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/bloq"
          prefetch={true}
          className="inline-flex items-center gap-2 text-xs font-bold text-amber-400 hover:text-amber-300 transition bg-amber-500/10 border border-amber-500/20 px-3.5 py-1.5 rounded-xl"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Bütün Yazılara Qayıt</span>
        </Link>
      </div>
      <BlogSection
        posts={posts}
        isStandalonePage={true}
        initialTag={resolvedDisplayTag}
        activeTagLabel={resolvedDisplayTag}
      />
    </>
  );
}
