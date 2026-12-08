import type { Post } from '@/types';

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Computes consistent public-facing metrics for a blog post:
 * - Views displayed between 500 and 5000 (+ realViews above baseline if needed)
 * - Likes proportional to views in the 50-300 range (+ realLikes user interactions)
 * Admin Panel separately reads `post.realViews` and `post.realLikes` directly.
 */
export function getPublicPostMetrics(post: Pick<Post, 'id' | 'slug' | 'views' | 'likes' | 'realViews' | 'realLikes'>): {
  publicViews: number;
  publicLikes: number;
  realViews: number;
  realLikes: number;
} {
  const realViews = Math.max(0, post.realViews ?? 0);
  const realLikes = Math.max(0, post.realLikes ?? 0);

  const seed = hashString(post.slug || post.id || 'atesh-bloq');

  // If the post already carries a curated baseline in 500..5000 (like initial seed posts), keep it
  const hasCuratedViews = typeof post.views === 'number' && post.views >= 500 && post.views <= 5000;
  const baseViews = hasCuratedViews
    ? post.views
    : 650 + (seed % 3950); // deterministic value in [650 .. 4599]

  // Keep public display views within 500..5000 range cleanly, factoring in realViews
  const publicViews = Math.min(5000, Math.max(500, baseViews + realViews));

  // Compute proportional base likes in [55 .. 275] correlated with views (500..5000 -> 55..275)
  const ratio = Math.max(0, Math.min(1, (baseViews - 500) / 4500));
  const variance = ((seed >> 4) % 21) - 10; // small natural variation -10..+10
  const baseLikes = Math.min(280, Math.max(50, Math.round(58 + ratio * 210 + variance)));

  const publicLikes = baseLikes + realLikes;

  return {
    publicViews,
    publicLikes,
    realViews,
    realLikes,
  };
}
