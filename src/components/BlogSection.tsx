'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Post } from '@/types';
import {
  Newspaper,
  Clock,
  Calendar,
  ArrowRight,
  Search,
  X,
  Eye,
  Flame,
  Tag,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { slugifyTag } from '@/lib/seo';
import PostLikeButton from '@/components/PostLikeButton';

interface BlogSectionProps {
  posts: Post[];
  isStandalonePage?: boolean;
  initialTag?: string;
  initialQuery?: string;
  activeTagLabel?: string;
}

export default function BlogSection({
  posts,
  isStandalonePage = false,
  initialTag = '',
  initialQuery = '',
  activeTagLabel,
}: BlogSectionProps) {
  const { t, locale } = useLanguage();
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTag, setSelectedTag] = useState(initialTag);

  const visiblePosts = useMemo(
    () => posts.filter((p) => p.published !== false),
    [posts]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(visiblePosts.map((p) => p.category).filter(Boolean)));
    return ['all', ...unique];
  }, [visiblePosts]);

  const popularTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of visiblePosts) {
      for (const rawTag of post.tags || []) {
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
  }, [visiblePosts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const targetTagSlug = selectedTag ? slugifyTag(selectedTag) : '';

    return visiblePosts.filter((post) => {
      if (selectedCategory !== 'all' && post.category !== selectedCategory) {
        return false;
      }

      if (targetTagSlug) {
        const matchesTag = (post.tags || []).some(
          (tag) =>
            slugifyTag(tag) === targetTagSlug ||
            tag.toLowerCase() === selectedTag.toLowerCase()
        );
        if (!matchesTag) return false;
      }

      if (!q) return true;

      const haystack = [
        post.title,
        post.excerpt,
        post.content,
        post.category,
        ...(post.tags || []),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q.replace(/^#/, ''));
    });
  }, [visiblePosts, selectedCategory, selectedTag, searchQuery]);

  const dateLocale = locale === 'ru' ? 'ru-RU' : locale === 'en' ? 'en-US' : 'az-AZ';

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString(dateLocale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return '';
    }
  };

  const hasActiveFilter =
    searchQuery.trim() !== '' || selectedCategory !== 'all' || selectedTag !== '';

  const leadPost = !hasActiveFilter && filteredPosts.length > 0 ? filteredPosts[0] : null;
  const feedPosts = leadPost ? filteredPosts.slice(1) : filteredPosts;

  return (
    <section
      id="bloq"
      aria-label="News Portal and Blog Section"
      className={`${
        isStandalonePage ? 'py-10 sm:py-16' : 'py-16 sm:py-20'
      } relative bg-[#080a11] border-t border-b border-amber-500/10`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Portal Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-3">
              <Newspaper className="w-3.5 h-3.5" />
              <span>{t.blog.badge}</span>
            </div>
            {isStandalonePage ? (
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
                {activeTagLabel ? (
                  <>
                    <span className="gold-gradient-text">#{activeTagLabel}</span>
                  </>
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
              href="/bloq"
              prefetch={true}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/35 text-xs font-bold text-amber-300 hover:bg-amber-500/25 transition self-start md:self-auto shrink-0"
            >
              <span>{t.blog.allPostsBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        {/* Search & News Portal Filter Bar */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Live Search Box */}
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

          {/* Horizontal Scrollable Categories Strip (Mobile News Portal Style) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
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
                const tagSlug = slugifyTag(tag);
                const isSelected =
                  selectedTag && slugifyTag(selectedTag) === tagSlug;
                return (
                  <Link
                    key={tag}
                    href={`/bloq/etiket/${tagSlug}`}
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

        {/* Empty State */}
        {filteredPosts.length === 0 ? (
          <div className="card-luxury p-10 text-center space-y-3">
            <Newspaper className="w-10 h-10 text-slate-600 mx-auto" />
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
            {/* Lead Featured Story (News Portal Hero Card) */}
            {leadPost && (
              <article className="card-luxury overflow-hidden grid grid-cols-1 lg:grid-cols-12 group hover:border-amber-400/50 transition-all">
                <Link
                  href={`/bloq/${leadPost.slug}`}
                  prefetch={true}
                  className="relative aspect-video lg:aspect-auto lg:col-span-6 min-h-[220px] sm:min-h-[300px] overflow-hidden bg-slate-900 block"
                >
                  <Image
                    src={leadPost.coverImage}
                    alt={`${leadPost.title} - Atəş Balıyev`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080a11]/90 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500 text-black text-[10px] font-extrabold uppercase tracking-wide shadow-lg">
                      <Flame className="w-3 h-3" />
                      {t.blog.featuredBadge}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-black/75 border border-amber-500/30 text-amber-300 text-[10px] font-bold backdrop-blur-md">
                      {leadPost.category}
                    </span>
                  </div>
                </Link>

                <div className="p-5 sm:p-7 lg:col-span-6 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3 text-[11px] sm:text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-amber-400" />
                        {formatDate(leadPost.createdAt)}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        {leadPost.readTime}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5 text-slate-400" />
                        {leadPost.views || 0} {t.blog.viewsLabel}
                      </span>
                    </div>

                    <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white group-hover:text-amber-400 transition leading-snug">
                      <Link href={`/bloq/${leadPost.slug}`} prefetch={true}>
                        {leadPost.title}
                      </Link>
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-3">
                      {leadPost.excerpt}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(leadPost.tags || []).slice(0, 4).map((tag) => (
                        <Link
                          key={tag}
                          href={`/bloq/etiket/${slugifyTag(tag)}`}
                          className="text-[11px] px-2.5 py-0.5 rounded-md bg-slate-800/80 border border-slate-700/70 text-slate-300 hover:text-amber-300 hover:border-amber-500/40 transition"
                        >
                          #{tag}
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3">
                    <PostLikeButton postId={leadPost.id} initialLikes={leadPost.likes || 0} />

                    <Link
                      href={`/bloq/${leadPost.slug}`}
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

            {/* News Portal Feed Header */}
            {feedPosts.length > 0 && leadPost && (
              <div className="flex items-center gap-2 pt-2">
                <span className="w-1.5 h-5 rounded-full bg-amber-400" />
                <h3 className="text-sm sm:text-base font-bold text-white uppercase tracking-wider">
                  {t.blog.latestUpdates}
                </h3>
              </div>
            )}

            {/* Mobile News Portal Feed + Desktop 2-Column Editorial Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {feedPosts.map((post) => (
                <article
                  key={post.id}
                  className="card-luxury overflow-hidden flex flex-col justify-between group hover:border-amber-400/45 transition-all"
                >
                  {/* Top News Row: Thumbnail Left + Text Right (Compact on mobile, spacious on desktop) */}
                  <div className="flex flex-row gap-3.5 sm:gap-5 p-3.5 sm:p-5">
                    <Link
                      href={`/bloq/${post.slug}`}
                      prefetch={true}
                      className="relative w-28 h-28 sm:w-44 sm:h-40 rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-slate-800/80 block"
                    >
                      <Image
                        src={post.coverImage}
                        alt={`${post.title} - Atəş Balıyev`}
                        fill
                        sizes="(max-width: 640px) 112px, 180px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        unoptimized
                      />
                      <span className="hidden sm:inline-block absolute top-2 left-2 badge-gold text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {post.category}
                      </span>
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-400 mb-1">
                          <span className="sm:hidden text-amber-400 font-bold uppercase tracking-wide truncate max-w-[130px]">
                            {post.category}
                          </span>
                          <span className="sm:hidden">•</span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-amber-400/80" />
                            {formatDate(post.createdAt)}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-amber-400/80" />
                            {post.readTime}
                          </span>
                        </div>

                        <h3 className="text-sm sm:text-lg font-bold text-white group-hover:text-amber-400 transition leading-snug line-clamp-2 sm:line-clamp-2">
                          <Link href={`/bloq/${post.slug}`} prefetch={true}>
                            {post.title}
                          </Link>
                        </h3>

                        <p className="mt-1.5 text-xs sm:text-sm text-slate-300 line-clamp-2 leading-relaxed">
                          {post.excerpt}
                        </p>
                      </div>

                      {/* Tags row on desktop, concise below on mobile */}
                      <div className="hidden sm:flex flex-wrap gap-1.5 mt-3">
                        {(post.tags || []).slice(0, 3).map((tag) => (
                          <Link
                            key={tag}
                            href={`/bloq/etiket/${slugifyTag(tag)}`}
                            className="text-[10px] px-2 py-0.5 rounded bg-slate-800/80 text-slate-300 hover:text-amber-300 transition"
                          >
                            #{tag}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Portal Action Bar (Tags on mobile + Likes + Read More) */}
                  <div className="px-3.5 sm:px-5 py-2.5 sm:py-3 border-t border-slate-800/80 bg-[#070910]/60 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <PostLikeButton
                        postId={post.id}
                        initialLikes={post.likes || 0}
                        compact
                      />
                      <span className="text-[11px] text-slate-400 flex items-center gap-1 shrink-0">
                        <Eye className="w-3 h-3" />
                        {post.views || 0}
                      </span>
                      <div className="flex sm:hidden items-center gap-1 overflow-hidden">
                        {(post.tags || []).slice(0, 1).map((tag) => (
                          <Link
                            key={tag}
                            href={`/bloq/etiket/${slugifyTag(tag)}`}
                            className="text-[10px] px-2 py-0.5 rounded bg-slate-800/70 text-slate-300 truncate max-w-[90px]"
                          >
                            #{tag}
                          </Link>
                        ))}
                      </div>
                    </div>

                    <Link
                      href={`/bloq/${post.slug}`}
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
