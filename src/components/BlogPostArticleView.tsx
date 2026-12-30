import Image from 'next/image';
import Link from 'next/link';
import { Post } from '@/types';
import type { Locale } from '@/lib/i18n/config';
import { translations } from '@/lib/translations';
import { getAllPostSlugsMap, getLocalizedPostFields } from '@/lib/blog-translator';
import { buildAutoPostSeo, generateArticleJsonLd, SITE_CONFIG, slugifyTag } from '@/lib/seo';
import { formatBlogDate } from '@/lib/date';
import { getPublicPostMetrics } from '@/lib/postMetrics';
import JsonLd from '@/components/JsonLd';
import PostLikeButton from '@/components/PostLikeButton';
import PostShareButton from '@/components/PostShareButton';
import PostViewTracker from '@/components/PostViewTracker';
import RichContent from '@/components/RichContent';
import BlogYouTubeCard from '@/components/BlogYouTubeCard';
import BlogLocaleSync from '@/components/BlogLocaleSync';
import CoursePromoBanner from '@/components/CoursePromoBanner';
import { PAGE_DETAIL_LABELS } from '@/lib/i18n/page-labels';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Calendar,
  MessageSquare,
  Send,
  Tag,
  Eye,
  ExternalLink,
  Lightbulb,
} from 'lucide-react';

interface BlogPostArticleViewProps {
  post: Post;
  allPosts: Post[];
  locale: Locale;
}

function splitContentAtRatio(content: string, ratio = 0.5): [string, string] | null {
  const blocks = content.split(/\n{2,}/);
  if (blocks.length < 3) return null;
  const idx = Math.max(1, Math.min(blocks.length - 1, Math.round(blocks.length * ratio)));
  const first = blocks.slice(0, idx).join('\n\n').trim();
  const second = blocks.slice(idx).join('\n\n').trim();
  if (!first || !second) return null;
  return [first, second];
}

function splitContentInThree(content: string): [string, string, string] | null {
  const blocks = content.split(/\n{2,}/);
  if (blocks.length < 4) return null;
  const firstEnd = Math.max(1, Math.round(blocks.length * 0.35));
  const secondEnd = Math.max(firstEnd + 1, Math.round(blocks.length * 0.7));
  const p1 = blocks.slice(0, firstEnd).join('\n\n').trim();
  const p2 = blocks.slice(firstEnd, secondEnd).join('\n\n').trim();
  const p3 = blocks.slice(secondEnd).join('\n\n').trim();
  if (!p1 || !p2 || !p3) return null;
  return [p1, p2, p3];
}

export default function BlogPostArticleView({
  post,
  allPosts,
  locale,
}: BlogPostArticleViewProps) {
  const t = translations[locale] || translations.en;
  const seo = buildAutoPostSeo(post, locale);
  const loc = seo.loc;
  const slugsMap = getAllPostSlugsMap(post);

  const blogIndexUrl = locale === 'az' ? '/bloq' : `/${locale}/bloq`;
  const postHref = (slug: string) => (locale === 'az' ? `/bloq/${slug}` : `/${locale}/bloq/${slug}`);
  const articleUrl = `${SITE_CONFIG.url}${postHref(loc.slug)}`;
  const encodedTitle = encodeURIComponent(`${loc.title} - Atəş Balıyev`);
  const encodedUrl = encodeURIComponent(articleUrl);
  const metrics = getPublicPostMetrics(post);
  const articleJsonLd = generateArticleJsonLd(post, locale);

  const postTagsLower = new Set((loc.tags || []).map((tag) => tag.toLowerCase()));
  const relatedPosts = allPosts
    .filter((p) => p.id !== post.id && p.published !== false)
    .sort((a, b) => {
      const aLoc = getLocalizedPostFields(a, locale);
      const bLoc = getLocalizedPostFields(b, locale);
      const aScore =
        (aLoc.category === loc.category ? 2 : 0) +
        (aLoc.tags || []).filter((tag) => postTagsLower.has(tag.toLowerCase())).length;
      const bScore =
        (bLoc.category === loc.category ? 2 : 0) +
        (bLoc.tags || []).filter((tag) => postTagsLower.has(tag.toLowerCase())).length;
      return bScore - aScore;
    })
    .slice(0, 2);

  const hasMiddleVideo = Boolean(post.youtubeUrl && post.youtubePlacement === 'middle');
  const hasSecondaryImg = Boolean(post.secondaryImage?.trim());
  const hasMiddleImage = hasSecondaryImg && post.secondaryImagePlacement !== 'end';
  const labels = PAGE_DETAIL_LABELS[locale] || PAGE_DETAIL_LABELS.en;

  const threeWaySplit =
    hasMiddleImage && hasMiddleVideo ? splitContentInThree(loc.content) : null;
  const singleMiddleSplit =
    !threeWaySplit && (hasMiddleImage || hasMiddleVideo)
      ? splitContentAtRatio(loc.content, 0.5)
      : null;

  const renderSecondaryFigure = () => {
    if (!hasSecondaryImg || !post.secondaryImage) return null;
    const caption = loc.secondaryImageCaption || post.secondaryImageCaption;
    return (
      <figure className="my-8">
        <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-amber-500/25 shadow-xl bg-slate-900">
          <Image
            src={post.secondaryImage}
            alt={seo.secondaryImageAlt}
            title={seo.secondaryImageAlt}
            fill
            sizes="(max-width: 1000px) 100vw, 1000px"
            className="object-cover"
            unoptimized
          />
        </div>
        {caption && (
          <figcaption className="mt-2.5 text-xs text-slate-400 text-center italic">
            {caption}
          </figcaption>
        )}
      </figure>
    );
  };

  return (
    <>
      <JsonLd data={articleJsonLd} />
      <PostViewTracker postId={post.id} />
      <BlogLocaleSync slugsMap={slugsMap} />

      <article className="py-10 sm:py-16 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb & Back */}
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <Link
              href={blogIndexUrl}
              prefetch={true}
              className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400 hover:text-amber-300 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.blog.backToBlog}</span>
            </Link>

            <span className="text-[11px] text-slate-500 font-mono truncate max-w-[260px]">
              {postHref(loc.slug)}
            </span>
          </nav>

          {/* Header */}
          <header className="space-y-4 mb-8">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-400">
              <span className="badge-gold text-xs px-3 py-1 rounded-full font-bold">
                {loc.category}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                {loc.readTime || post.readTime}
              </span>
              <span>•</span>
              <time dateTime={post.createdAt} className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {formatBlogDate(post.createdAt, locale, 'long')}
              </time>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" />
                {metrics.publicViews.toLocaleString()} {t.blog.viewsLabel}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-[1.2]">
              {loc.title}
            </h1>

            <p className="text-sm sm:text-lg text-slate-300 leading-relaxed font-normal">
              {loc.excerpt}
            </p>
          </header>

          {/* Featured Image with Semantic Figcaption */}
          <figure className="mb-8">
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-amber-500/25 shadow-2xl bg-slate-900">
              <Image
                src={post.coverImage}
                alt={seo.coverImageAlt}
                title={seo.coverImageAlt}
                fill
                priority
                sizes="(max-width: 1000px) 100vw, 1000px"
                className="object-cover"
                unoptimized
              />
            </div>
            <figcaption className="mt-2.5 text-[11px] sm:text-xs text-slate-400 text-center">
              {loc.title} • <span className="notranslate" translate="no">Atəş Balıyev (Atesh Studio)</span>
            </figcaption>
          </figure>

          {/* Like, Share & Quick CTAs Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 sm:p-4 rounded-xl bg-[#0e111d] border border-amber-500/20 mb-10">
            <div className="flex flex-wrap items-center gap-2">
              <PostLikeButton postId={post.id} initialLikes={metrics.publicLikes} />
              <PostShareButton slug={loc.slug} title={loc.title} />
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="px-3 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-xs font-semibold hover:bg-emerald-900/40 transition flex items-center gap-1.5"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>

              <a
                href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Telegram"
                className="px-3 py-1.5 rounded-lg bg-sky-950/40 border border-sky-500/30 text-sky-400 text-xs font-semibold hover:bg-sky-900/40 transition flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Telegram</span>
              </a>
            </div>
          </div>

          {/* Post Content Body + Optional Middle/End Image, Callout & AZ-Only YouTube Embed */}
          <div className="max-w-none text-slate-200 leading-relaxed text-sm sm:text-lg">
            {threeWaySplit ? (
              <>
                <RichContent content={threeWaySplit[0]} />
                {renderSecondaryFigure()}
                <RichContent content={threeWaySplit[1]} />
                <BlogYouTubeCard youtubeUrl={post.youtubeUrl} articleTitle={loc.title} />
                <RichContent content={threeWaySplit[2]} />
              </>
            ) : singleMiddleSplit ? (
              <>
                <RichContent content={singleMiddleSplit[0]} />
                {hasMiddleImage && renderSecondaryFigure()}
                {hasMiddleVideo && (
                  <BlogYouTubeCard youtubeUrl={post.youtubeUrl} articleTitle={loc.title} />
                )}
                <RichContent content={singleMiddleSplit[1]} />
                {hasSecondaryImg && !hasMiddleImage && renderSecondaryFigure()}
                {post.youtubeUrl && !hasMiddleVideo && (
                  <BlogYouTubeCard youtubeUrl={post.youtubeUrl} articleTitle={loc.title} />
                )}
              </>
            ) : (
              <>
                <RichContent content={loc.content} />
                {hasSecondaryImg && renderSecondaryFigure()}
                {post.youtubeUrl && (
                  <BlogYouTubeCard youtubeUrl={post.youtubeUrl} articleTitle={loc.title} />
                )}
              </>
            )}
          </div>

          {/* Optional Callout / Key Takeaway Note */}
          {(loc.calloutBody || loc.calloutTitle) && (
            <aside className="mt-8 p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-[#0e111d] to-[#0b0d17] border border-amber-500/35 shadow-lg">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/35 flex items-center justify-center text-amber-300 shrink-0 mt-0.5">
                  <Lightbulb className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm sm:text-base font-bold text-amber-300">
                    {loc.calloutTitle || labels.keyTakeawayDefault}
                  </h3>
                  {loc.calloutBody && (
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                      {loc.calloutBody}
                    </p>
                  )}
                </div>
              </div>
            </aside>
          )}

          {/* Optional External Reference / Source Link */}
          {post.sourceUrl && (
            <div className="mt-6 p-4 rounded-xl bg-[#0b0e18] border border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-400">
                <span className="font-semibold text-slate-200">{labels.sourceLabel}:</span>{' '}
                <span className="font-mono text-[11px] text-slate-400 break-all">{post.sourceUrl}</span>
              </div>
              <a
                href={post.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold hover:bg-amber-500 hover:text-black transition shrink-0"
              >
                <span>{labels.readSource}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          <CoursePromoBanner />

          {/* Clickable SEO Tags */}
          <div className="mt-12 pt-6 border-t border-slate-800 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 font-semibold mr-2 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-amber-400" />
              {t.blog.tagsLabel}:
            </span>
            {(loc.tags || []).map((tag) => (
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

          {/* Related Articles */}
          {relatedPosts.length > 0 && (
            <section aria-label={t.blog.relatedTitle} className="mt-12 pt-8 border-t border-slate-800">
              <h2 className="text-lg sm:text-xl font-bold text-white mb-5 flex items-center gap-2">
                <span className="w-1.5 h-5 rounded-full bg-amber-400" />
                <span>{t.blog.relatedTitle}</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {relatedPosts.map((rel) => {
                  const relLoc = getLocalizedPostFields(rel, locale);
                  return (
                    <Link
                      key={rel.id}
                      href={postHref(relLoc.slug)}
                      prefetch={true}
                      className="card-luxury p-3.5 flex flex-col gap-3.5 group hover:border-amber-400/50 transition"
                    >
                      <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-800">
                        <Image
                          src={rel.coverImage}
                          alt={`${relLoc.title} — ${relLoc.category} | Atəş Balıyev`}
                          title={`${relLoc.title} — ${relLoc.category}`}
                          fill
                          sizes="(max-width: 768px) 100vw, 420px"
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                          unoptimized
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1.5 px-0.5 pb-1">
                        <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                          {relLoc.category}
                        </span>
                        <h3 className="text-sm sm:text-base font-bold text-white line-clamp-2 group-hover:text-amber-300 transition leading-snug">
                          {relLoc.title}
                        </h3>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 group-hover:text-amber-300 transition pt-0.5">
                          <span>{t.blog.readArticle}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Author Card Box */}
          <aside className="mt-12 p-6 sm:p-8 rounded-2xl bg-gradient-to-tr from-[#0d0f1a] to-[#121626] border border-amber-500/25 shadow-xl flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-amber-500/40 shrink-0 shadow-[0_0_20px_rgba(212,175,55,0.3)] bg-slate-950">
              <Image
                src="/images/atesh-baliyev.png"
                alt="Atəş Balıyev - AI Developer"
                fill
                sizes="80px"
                className="object-cover object-top"
              />
            </div>

            <div className="space-y-3 text-center sm:text-left flex-1">
              <div>
                <h3 className="text-xl font-bold text-white notranslate" translate="no">
                  Atəş Balıyev
                </h3>
                <p className="text-xs text-amber-400 font-semibold uppercase tracking-wider notranslate" translate="no">
                  AI Developer • Atesh Studio & Prime Media Group
                </p>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {t.footer.description}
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
