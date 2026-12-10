'use client';

import { ExternalLink, Play } from 'lucide-react';
import { YouTubeIcon } from '@/components/Icons';
import { useLanguage } from '@/context/LanguageContext';
import { extractYouTubeVideoId } from '@/lib/youtube';

interface BlogYouTubeCardProps {
  youtubeUrl?: string;
  articleTitle: string;
}

/**
 * Displays an embedded YouTube recommendation card strictly for Azerbaijan visitors/audience.
 */
export default function BlogYouTubeCard({
  youtubeUrl,
  articleTitle,
}: BlogYouTubeCardProps) {
  const { isAzAudience, t } = useLanguage();
  const videoId = extractYouTubeVideoId(youtubeUrl);

  if (!isAzAudience || !videoId) {
    return null;
  }

  return (
    <aside
      aria-label="Mövzu üzrə YouTube Video Tövsiyəsi"
      className="my-8 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#160a10] via-[#0e101c] to-[#0b0d16] border border-red-500/30 shadow-xl space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-red-600/20 border border-red-500/35 text-red-400 flex items-center justify-center">
            <YouTubeIcon className="w-4 h-4" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-red-400">
              Video İzah (Azərbaycan)
            </p>
            <h3 className="text-sm sm:text-base font-bold text-white line-clamp-1">
              {articleTitle}
            </h3>
          </div>
        </div>

        <a
          href={`https://www.youtube.com/watch?v=${videoId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition"
        >
          <Play className="w-3.5 h-3.5 fill-white" />
          <span>{t.blog.watchVideo}</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-slate-800 bg-black">
        <iframe
          src={`https://www.youtube.com/embed/${videoId}`}
          title={`${articleTitle} — YouTube Video`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
          className="w-full h-full border-0"
        />
      </div>
    </aside>
  );
}
