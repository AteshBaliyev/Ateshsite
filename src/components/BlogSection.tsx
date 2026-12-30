'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Post } from '@/types';
import type { Locale } from '@/lib/i18n/config';
import { translations } from '@/lib/translations';
import { getLocalizedPostFields } from '@/lib/blog-translator';
import { PAGE_DETAIL_LABELS, localizeRoute } from '@/lib/i18n/page-labels';
import {
  BookOpen,
  Clock,
  Calendar,
  ArrowLeft,
  ArrowRight,
  Search,
  X,
  Eye,
  Flame,
  Tag,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { slugifyTag } from '@/lib/seo';
import { formatBlogDate } from '@/lib/date';
import { getPublicPostMetrics } from '@/lib/postMetrics';
import PostLikeButton from '@/components/PostLikeButton';
import PostShareButton from '@/components/PostShareButton';

interface BlogSectionProps {
  posts: Post[];
  isStandalonePage?: boolean;
  initialTag?: string;
  initialQuery?: string;
  activeTagLabel?: string;
  forcedLocale?: Locale;
}

export default function BlogSection({
  posts,
  isStandalonePage = false,
  initialTag = '',
  initialQuery = '',
  activeTagLabel,
  forcedLocale,
}: BlogSectionProps) {
  const { t: contextT, locale: contextLocale } = useLanguage();
  const activeLocale = forcedLocale || contextLocale;
  const t = forcedLocale ? translations[forcedLocale] || contextT : contextT;

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTag, setSelectedTag] = useState(initialTag);

  const visiblePosts = useMemo(
    () => posts.filter((p) => p.published !== false),
    [posts]
  );

  const localizedEntries = useMemo(
    () =>
      visiblePosts.map((raw) => ({
        raw,
        loc: getLocalizedPostFields(raw, activeLocale),
        metrics: getPublicPostMetrics(raw),
      })),
    [visiblePosts, activeLocale]
  );

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(localizedEntries.map((entry) => entry.loc.category).filter(Boolean))
    );
    return ['all', ...unique];
  }, [localizedEntries]);

  const effectiveSelectedCategory =
    selectedCategory === 'all' || categories.includes(selectedCategory)
      ? selectedCategory
      : 'all';

  const popularTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of localizedEntries) {
      for (const rawTag of entry.loc.tags || []) {
        const tag = rawTag.trim();
        if (tag) {
          counts.set(tag, (counts.get(tag) || 0) + 1);
        }
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([tag]) => tag);
  }, [localizedEntries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase().replace(/^#/, '');
    const targetTagSlug = selectedTag ? slugifyTag(selectedTag) : '';

    return localizedEntries.filter(({ raw, loc }) => {
      if (effectiveSelectedCategory !== 'all' && loc.category !== effectiveSelectedCategory) {
        return false;
      }

      if (targetTagSlug) {
        const allTags = [
          ...(loc.tags || []),
          ...(raw.tags || []),
          ...Object.values(raw.translations || {}).flatMap((tr) => tr?.tags || []),
        ];
        const matchesTag = allTags.some(
          (tag) =>
            slugifyTag(tag) === targetTagSlug ||
            tag.toLowerCase() === selectedTag.toLowerCase()
        );
        if (!matchesTag) return false;
      }

      if (!q) return true;

      const haystack = [
        loc.title,
        loc.excerpt,
        loc.content,
        loc.category,
        ...(loc.tags || []),
        raw.title,
        raw.excerpt,
        raw.category,
        ...(raw.tags || []),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [localizedEntries, effectiveSelectedCategory, selectedTag, searchQuery]);

  const hasActiveFilter =
    searchQuery.trim() !== '' || effectiveSelectedCategory !== 'all' || selectedTag !== '';

  const leadEntry = !hasActiveFilter && filteredEntries.length > 0 ? filteredEntries[0] : null;
  const allFeedEntries = leadEntry ? filteredEntries.slice(1) : filteredEntries;
  const feedEntries = isStandalonePage ? allFeedEntries : allFeedEntries.slice(0, 2);
  const labels = PAGE_DETAIL_LABELS[activeLocale] || PAGE_DETAIL_LABELS.en;
  const homeHref = localizeRoute(activeLocale, '/');

  const postHref = (slug: string) =>
    activeLocale === 'az' && !forcedLocale ? `/bloq/${slug}` : `/${activeLocale}/bloq/${slug}`;
  const blogPortalHref =
    activeLocale === 'az' && !forcedLocale ? '/bloq' : `/${activeLocale}/bloq`;

  return (
    <section
      id="bloq"
      aria-label="Atesh Blog Section"
      className={`${
        isStandalonePage ? 'py-10 sm:py-16' : 'py-16 sm:py-20'
      } relative bg-[#080a11] border-t border-b border-amber-500/10`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {isStandalonePage && (
          <nav aria-label="Breadcrumb" className="mb-6">
            <Link
              href={homeHref}
              prefetch={true}
              className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400 hover:text-amber-300 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{labels.backToHome}</span>
            </Link>
          </nav>
        )}

        {/* Blog Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-3">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{t.blog.badge}</span>
            </div>
            {isStandalonePage ? (
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
                {activeTagLabel ? (
                  <span className="gold-gradient-text">#{activeTagLabel}</span>
                ) : (
                  t.blog.portalHeading
                )}
              </h1>
            ) : (
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
                {t.blog.title}
              </h2>
            )}
            <p className="mt-2 text-slate-400 max-w-2xl text-xs sm:text-base">
              {t.blog.subtitle}
            </p>
          </div>

          {!isStandalonePage && (
            <Link
              href={blogPortalHref}
              prefetch={true}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/35 text-xs font-bold text-amber-300 hover:bg-amber-500 hover:text-black transition self-start md:self-auto shrink-0"
            >
              <span>{labels.allPostsBtn} ({visiblePosts.length})</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        {/* Full Search, Category & Tag Filters rendered cleanly on standalone /bloq pages */}
        {isStandalonePage && (
          <div className="mb-8 space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-amber-400/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.blog.searchPlaceholder}
                  aria-label={t.blog.searchPlaceholder}
                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-[#0e1220] border border-amber-500/25 text-white placeholder-slate-400 text-xs sm:text-sm focus:outline-none focus:border-amber-400 transition shadow-inner"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                    setSelectedTag('');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs font-semibold text-slate-200 hover:text-amber-300 transition flex items-center justify-center gap-1.5 shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{t.blog.clearFilters}</span>
                </button>
              )}
            </div>

            {/* Horizontal Scrollable Categories */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
              {categories.map((cat) => {
                const active = effectiveSelectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition shrink-0 border ${
                      active
                        ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-black border-amber-400 shadow-[0_2px_12px_rgba(245,158,11,0.35)]'
                        : 'bg-[#0e1220] text-slate-300 border-slate-800 hover:border-amber-500/40 hover:text-white'
                    }`}
                  >
                    {cat === 'all' ? t.blog.allCategories : cat}
                  </button>
                );
              })}
            </div>

            {/* Clickable SEO Tag Cloud */}
            {popularTags.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 shrink-0 mr-1">
                  <Tag className="w-3 h-3 text-amber-400" />
                  <span className="hidden sm:inline">{t.blog.tagsLabel}:</span>
                </span>
                {popularTags.map((tag) => {
                  const tagSlug = slugifyTag(tag) || tag.toLowerCase();
                  const isSelected =
                    selectedTag &&
                    (slugifyTag(selectedTag) === tagSlug ||
                      selectedTag.toLowerCase() === tag.toLowerCase());
                  return (
                    <Link
                      key={tag}
                      href={`/bloq/etiket/${encodeURIComponent(tagSlug)}`}
                      prefetch={true}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition shrink-0 border ${
                        isSelected
                          ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                          : 'bg-[#0c0f1b] border-slate-800/90 text-slate-300 hover:border-amber-500/40 hover:text-amber-300'
                      }`}
                    >
                      #{tag}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {filteredEntries.length === 0 ? (
          <div className="card-luxury p-10 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-slate-600 mx-auto" />
            <p className="text-slate-300 text-sm font-medium">{t.blog.noResults}</p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setSelectedTag('');
                }}
                className="gold-button px-4 py-2 rounded-xl text-xs font-bold"
              >
                {t.blog.clearFilters}
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Lead Featured Post */}
            {leadEntry && (
              <article className="card-luxury overflow-hidden grid grid-cols-1 lg:grid-cols-12 group hover:border-amber-400/50 transition-all">
                <Link
                  href={postHref(leadEntry.loc.slug)}
                  prefetch={true}
                  className="relative aspect-video lg:aspect-auto lg:col-span-6 min-h-[220px] sm:min-h-[300px] overflow-hidden bg-slate-900 block"
                >
                  <Image
                    src={leadEntry.raw.coverImage}
                    alt={`${leadEntry.loc.title} — ${leadEntry.loc.category} | Atəş Balıyev`}
                    title={`${leadEntry.loc.title} — ${leadEntry.loc.category}`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    unoptimized
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080a11]/90 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500 text-black text-[10px] font-extrabold uppercase tracking-wide shadow-lg">
                      <Flame className="w-3 h-3" />
                      {t.blog.featuredBadge}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-black/75 border border-amber-500/30 text-amber-300 text-[10px] font-bold backdrop-blur-md">
                      {leadEntry.loc.category}
                    </span>
                  </div>
                </Link>

                <div className="p-5 sm:p-7 lg:col-span-6 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3 text-[11px] sm:text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-amber-400" />
                        {formatBlogDate(leadEntry.raw.createdAt, activeLocale, 'short')}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        {leadEntry.loc.readTime || leadEntry.raw.readTime}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5 text-slate-400" />
                        {leadEntry.metrics.publicViews.toLocaleString()} {t.blog.viewsLabel}
                      </span>
                    </div>

                    <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white group-hover:text-amber-400 transition leading-snug">
                      <Link href={postHref(leadEntry.loc.slug)} prefetch={true}>
                        {leadEntry.loc.title}
                      </Link>
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-3">
                      {leadEntry.loc.excerpt}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(leadEntry.loc.tags || []).slice(0, 4).map((tag) => (
                        <Link
                          key={tag}
                          href={`/bloq/etiket/${encodeURIComponent(slugifyTag(tag) || tag.toLowerCase())}`}
                          className="text-[11px] px-2.5 py-0.5 rounded-md bg-slate-800/80 border border-slate-700/70 text-slate-300 hover:text-amber-300 hover:border-amber-500/40 transition"
                        >
                          #{tag}
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2">
                      <PostLikeButton
                        postId={leadEntry.raw.id}
                        initialLikes={leadEntry.metrics.publicLikes}
                      />
                      <PostShareButton
                        slug={leadEntry.loc.slug}
                        title={leadEntry.loc.title}
                        compact
                      />
                    </div>

                    <Link
                      href={postHref(leadEntry.loc.slug)}
                      prefetch={true}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/15 border border-amber-500/35 text-xs font-bold text-amber-300 hover:bg-amber-500/25 transition"
                    >
                      <span>{t.blog.readArticle}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            )}

            {/* Latest Articles Header */}
            {feedEntries.length > 0 && leadEntry && (
              <div className="flex items-center gap-2 pt-2">
                <span className="w-1.5 h-5 rounded-full bg-amber-400" />
                <h3 className="text-sm sm:text-base font-bold text-white uppercase tracking-wider">
                  {t.blog.latestUpdates}
                </h3>
              </div>
            )}

            {/* Mobile Feed Cards + Desktop 2-Column Editorial Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {feedEntries.map(({ raw, loc, metrics }) => (
                <article
                  key={raw.id}
                  className="card-luxury overflow-hidden flex flex-col justify-between group hover:border-amber-400/45 transition-all"
                >
                  <div className="flex flex-row gap-3.5 sm:gap-5 p-3.5 sm:p-5">
                    <Link
                      href={postHref(loc.slug)}
                      prefetch={true}
                      className="relative w-28 h-28 sm:w-44 sm:h-40 rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-slate-800/80 block"
                    >
                      <Image
                        src={raw.coverImage}
                        alt={`${loc.title} — ${loc.category} | Atəş Balıyev`}
                        title={`${loc.title} — ${loc.category}`}
                        fill
                        sizes="(max-width: 640px) 112px, 180px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        unoptimized
                      />
                      <span className="hidden sm:inline-block absolute top-2 left-2 badge-gold text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {loc.category}
                      </span>
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-400 mb-1">
                          <span className="sm:hidden text-amber-400 font-bold uppercase tracking-wide truncate max-w-[130px]">
                            {loc.category}
                          </span>
                          <span className="sm:hidden">•</span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-amber-400/80" />
                            {formatBlogDate(raw.createdAt, activeLocale, 'short')}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-amber-400/80" />
                            {loc.readTime || raw.readTime}
                          </span>
                        </div>

                        <h3 className="text-sm sm:text-lg font-bold text-white group-hover:text-amber-400 transition leading-snug line-clamp-2">
                          <Link href={postHref(loc.slug)} prefetch={true}>
                            {loc.title}
                          </Link>
                        </h3>

                        <p className="mt-1.5 text-xs sm:text-sm text-slate-300 line-clamp-2 leading-relaxed">
                          {loc.excerpt}
                        </p>
                      </div>

                      <div className="hidden sm:flex flex-wrap gap-1.5 mt-3">
                        {(loc.tags || []).slice(0, 3).map((tag) => (
                          <Link
                            key={tag}
                            href={`/bloq/etiket/${encodeURIComponent(slugifyTag(tag) || tag.toLowerCase())}`}
                            className="text-[10px] px-2 py-0.5 rounded bg-slate-800/80 text-slate-300 hover:text-amber-300 transition"
                          >
                            #{tag}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Action Bar */}
                  <div className="px-3.5 sm:px-5 py-2.5 sm:py-3 border-t border-slate-800/80 bg-[#070910]/60 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <PostLikeButton
                        postId={raw.id}
                        initialLikes={metrics.publicLikes}
                        compact
                      />
                      <PostShareButton slug={loc.slug} title={loc.title} compact />
                      <span className="text-[11px] text-slate-400 flex items-center gap-1 shrink-0">
                        <Eye className="w-3 h-3" />
                        {metrics.publicViews.toLocaleString()}
                      </span>
                    </div>

                    <Link
                      href={postHref(loc.slug)}
                      prefetch={true}
                      className="inline-flex items-center gap-1 text-xs font-bold text-amber-400 hover:text-amber-300 transition shrink-0"
                    >
                      <span>{t.blog.readArticle}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
