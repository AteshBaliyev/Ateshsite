'use client';

import { useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';

interface PostViewTrackerProps {
  postId: string;
}

export default function PostViewTracker({ postId }: PostViewTrackerProps) {
  const { locale } = useLanguage();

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
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        locale,
        referrer: document.referrer || '',
      }),
    }).catch(() => {
      // Non-critical analytics ping
    });
  }, [postId, locale]);

  return null;
}
