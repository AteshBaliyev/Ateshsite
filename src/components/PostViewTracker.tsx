'use client';

import { useEffect } from 'react';

interface PostViewTrackerProps {
  postId: string;
}

export default function PostViewTracker({ postId }: PostViewTrackerProps) {
  useEffect(() => {
    if (!postId || typeof window === 'undefined') return;
    const key = `atesh_viewed_${postId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch {
      // Ignore sessionStorage restrictions
    }

    fetch(`/api/posts/${encodeURIComponent(postId)}/view`, {
      method: 'POST',
    }).catch(() => {
      // Non-critical analytics ping
    });
  }, [postId]);

  return null;
}
