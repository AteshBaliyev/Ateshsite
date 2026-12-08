import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Metadata } from 'next';
import { getAllPosts, getPostBySlug } from '@/lib/db';
import { generateArticleJsonLd, SITE_CONFIG, slugifyTag, toAbsoluteUrl } from '@/lib/seo';
import { formatBlogDate } from '@/lib/date';
import { getPublicPostMetrics } from '@/lib/postMetrics';
import JsonLd from '@/components/JsonLd';
import PostLikeButton from '@/components/PostLikeButton';
import PostShareButton from '@/components/PostShareButton';
import PostViewTracker from '@/components/PostViewTracker';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Calendar,
  MessageSquare,
  Send,
  Sparkles,
  Tag,
  Eye,
} from 'lucide-react';

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return {
      title: 'Məqalə Tapılmadı',
    };
  }

  const canonicalUrl = `${SITE_CONFIG.url}/bloq/${post.slug}`;
  const ogImage = toAbsoluteUrl(post.coverImage);

  return {
    title: `${post.title} | Atəş Bloq`,
    description: post.excerpt,
    keywords: [...(post.tags || []), post.category, 'Atəş Balıyev', 'Atəş Bloq', 'Atesh Baliyev', 'Atesh Studio'],
    authors: [{ name: 'Atəş Balıyev (Atesh Baliyev)', url: SITE_CONFIG.url }],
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
      title: post.title,
      description: post.excerpt,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${post.title} — Atəş Balıyev`,
        },
      ],
      type: 'article',
      publishedTime: post.createdAt,
      modifiedTime: post.updatedAt || post.createdAt,
      section: post.category,
      tags: post.tags,
      authors: [SITE_CONFIG.author],
      url: canonicalUrl,
      siteName: 'Atəş Balıyev — Atəş Bloq',
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      images: [ogImage],
      creator: '@Baliyews',
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([getPostBySlug(slug), getAllPosts()]);

  if (!post) {
    notFound();
  }

  const articleJsonLd = generateArticleJsonLd(post);
  const articleUrl = `${SITE_CONFIG.url}/bloq/${post.slug}`;
  const encodedTitle = encodeURIComponent(`${post.title} - Atəş Balıyev`);
  const encodedUrl = encodeURIComponent(articleUrl);
  const metrics = getPublicPostMetrics(post);

  const postTagsLower = new Set((post.tags || []).map((t) => t.toLowerCase()));
  const relatedPosts = allPosts
    .filter((p) => p.slug !== post.slug && p.published !== false)
    .sort((a, b) => {
      const aScore =
        (a.category === post.category ? 2 : 0) +
        (a.tags || []).filter((t) => postTagsLower.has(t.toLowerCase())).length;
      const bScore =
        (b.category === post.category ? 2 : 0) +
        (b.tags || []).filter((t) => postTagsLower.has(t.toLowerCase())).length;
      return bScore - aScore;
    })
    .slice(0, 2);

  return (
    <>
      <JsonLd data={articleJsonLd} />
      <PostViewTracker postId={post.id} />

      <article className="py-10 sm:py-16 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb & Back */}
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <Link
              href="/bloq"
              prefetch={true}
              className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400 hover:text-amber-300 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Atəş Bloq — Bütün Yazılar</span>
            </Link>

            <span className="text-[11px] text-slate-500 font-mono truncate max-w-[240px]">
              /bloq/{post.slug}
            </span>
          </nav>

          {/* Header */}
          <header className="space-y-4 mb-8">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-400">
              <span className="badge-gold text-xs px-3 py-1 rounded-full font-bold">
                {post.category}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                {post.readTime}
              </span>
              <span>•</span>
              <time dateTime={post.createdAt} className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {formatBlogDate(post.createdAt, 'az', 'long')}
              </time>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" />
                {metrics.publicViews.toLocaleString()} baxış
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-[1.2]">
              {post.title}
            </h1>

            <p className="text-sm sm:text-lg text-slate-300 leading-relaxed font-normal">
              {post.excerpt}
            </p>
          </header>

          {/* Featured Image with Semantic Figcaption for Google Images */}
          <figure className="mb-8">
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-amber-500/25 shadow-2xl bg-slate-900">
              <Image
                src={post.coverImage}
                alt={`${post.title} — ${post.category} | Atəş Balıyev`}
                fill
                priority
                sizes="(max-width: 1000px) 100vw, 1000px"
                className="object-cover"
                unoptimized
              />
            </div>
            <figcaption className="mt-2.5 text-[11px] sm:text-xs text-slate-400 text-center">
              {post.title} • Müəllif: Atəş Balıyev (Atesh Studio)
            </figcaption>
          </figure>

          {/* Like, Share & Quick CTAs Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 sm:p-4 rounded-xl bg-[#0e111d] border border-amber-500/20 mb-10">
            <div className="flex flex-wrap items-center gap-2">
              <PostLikeButton postId={post.id} initialLikes={metrics.publicLikes} />
              <PostShareButton slug={post.slug} title={post.title} />
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp-da paylaş"
                className="px-3 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-xs font-semibold hover:bg-emerald-900/40 transition flex items-center gap-1.5"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>

              <a
                href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Telegram-da paylaş"
                className="px-3 py-1.5 rounded-lg bg-sky-950/40 border border-sky-500/30 text-sky-400 text-xs font-semibold hover:bg-sky-900/40 transition flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Telegram</span>
              </a>
            </div>
          </div>

          {/* Post Content Body */}
          <div className="prose prose-invert max-w-none text-slate-200 leading-relaxed text-sm sm:text-lg space-y-6">
            <div className="whitespace-pre-line leading-relaxed">{post.content}</div>
          </div>

          {/* Clickable SEO Tags linking to dedicated Tag Pages */}
          <div className="mt-12 pt-6 border-t border-slate-800 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 font-semibold mr-2 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-amber-400" />
              Etiketlər:
            </span>
            {(post.tags || []).map((tag) => (
              <Link
                key={tag}
                href={`/bloq/etiket/${slugifyTag(tag)}`}
                prefetch={true}
                className="text-xs px-3 py-1 rounded-lg bg-[#111422] border border-amber-500/20 text-slate-300 hover:border-amber-400 hover:text-amber-300 transition"
              >
                #{tag}
              </Link>
            ))}
          </div>

          {/* Related Articles (Internal SEO Linking) */}
          {relatedPosts.length > 0 && (
            <section aria-label="Oxşar Məqalələr" className="mt-12 pt-8 border-t border-slate-800">
              <h2 className="text-lg sm:text-xl font-bold text-white mb-5 flex items-center gap-2">
                <span className="w-1.5 h-5 rounded-full bg-amber-400" />
                <span>Oxşar Yazılar və Mövzular</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedPosts.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/bloq/${rel.slug}`}
                    prefetch={true}
                    className="card-luxury p-3.5 flex items-center gap-3.5 group hover:border-amber-400/50 transition"
                  >
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-slate-800">
                      <Image
                        src={rel.coverImage}
                        alt={rel.title}
                        fill
                        sizes="80px"
                        className="object-cover group-hover:scale-105 transition"
                        unoptimized
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <span className="text-[10px] font-bold text-amber-400 uppercase">
                        {rel.category}
                      </span>
                      <h3 className="text-xs sm:text-sm font-bold text-white line-clamp-2 group-hover:text-amber-300 transition">
                        {rel.title}
                      </h3>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <span>Oxu</span>
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Author Card Box */}
          <aside className="mt-12 p-6 sm:p-8 rounded-2xl bg-gradient-to-tr from-[#0d0f1a] to-[#121626] border border-amber-500/25 shadow-xl flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-amber-500/40 shrink-0 shadow-[0_0_20px_rgba(212,175,55,0.3)] bg-slate-950">
              <Image
                src="/images/atesh-baliyev.png"
                alt="Atəş Balıyev - AI Developer və Prime Media Group Rəhbəri"
                fill
                sizes="80px"
                className="object-cover object-top"
              />
            </div>

            <div className="space-y-3 text-center sm:text-left flex-1">
              <div>
                <h3 className="text-xl font-bold text-white flex items-center justify-center sm:justify-start gap-2">
                  Atəş Balıyev
                  <Sparkles className="w-4 h-4 text-amber-400" />
                </h3>
                <p className="text-xs text-amber-400 font-semibold uppercase tracking-wider">
                  AI Developer • Atesh Studio & Prime Media Group
                </p>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                İKT tələbəsi, süni intellekt sistemləri mühəndisi və rəqəmsal media qurucusu. Atesh Studio, AzMoney və The Systemic Mind platformalarının təsisçisidir.
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-3">
                <a
                  href="https://wa.me/994556422545"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition flex items-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  WhatsApp
                </a>

                <a
                  href="https://t.me/Baliyews"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Telegram: @Baliyews
                </a>
              </div>
            </div>
          </aside>
        </div>
      </article>
    </>
  );
}
