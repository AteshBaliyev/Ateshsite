'use client';

import { useState } from 'react';
import { Heart } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface PostLikeButtonProps {
  postId: string;
  initialLikes: number;
  compact?: boolean;
}

const STORAGE_KEY = 'atesh_liked_posts';

function readInitialLiked(postId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const ids = JSON.parse(raw) as string[];
    return Array.isArray(ids) && ids.includes(postId);
  } catch {
    return false;
  }
}

export default function PostLikeButton({
  postId,
  initialLikes,
  compact = false,
}: PostLikeButtonProps) {
  const { t } = useLanguage();
  const [liked, setLiked] = useState<boolean>(() => readInitialLiked(postId));
  const [likes, setLikes] = useState<number>(initialLikes || 0);
  const [busy, setBusy] = useState(false);

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;

    const nextLiked = !liked;
    const optimisticCount = Math.max(0, likes + (nextLiked ? 1 : -1));
    setLiked(nextLiked);
    setLikes(optimisticCount);
    setBusy(true);

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const currentIds: string[] = raw ? JSON.parse(raw) : [];
      const updatedIds = nextLiked
        ? Array.from(new Set([...currentIds, postId]))
        : currentIds.filter((id) => id !== postId);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedIds));
    } catch {
      // Ignore localStorage unavailability
    }

    try {
      const res = await fetch(`/api/posts/${encodeURIComponent(postId)}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: nextLiked ? 'like' : 'unlike' }),
      });

      if (res.ok) {
        const data = (await res.json()) as { publicLikes?: number; realLikes?: number };
        if (typeof data.publicLikes === 'number') {
          setLikes(data.publicLikes);
        }
      }
    } catch {
      // Keep optimistic count on transient error
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={liked}
      aria-label={liked ? t.blog.liked : t.blog.like}
      className={`inline-flex items-center gap-1.5 rounded-xl border transition-all active:scale-95 ${
        compact ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-1.5 text-xs'
      } font-semibold ${
        liked
          ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.25)]'
          : 'bg-[#121628] border-slate-700/80 text-slate-300 hover:border-rose-400/50 hover:text-rose-300'
      }`}
    >
      <Heart
        className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} transition-transform ${
          liked ? 'fill-rose-500 text-rose-500 scale-110' : 'text-slate-400'
        }`}
      />
      <span>{likes}</span>
      {!compact && <span className="hidden sm:inline">{liked ? t.blog.liked : t.blog.like}</span>}
    </button>
  );
}
