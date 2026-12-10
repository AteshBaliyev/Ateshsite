'use client';

import { useEffect } from 'react';
import { useLanguage, type LocalizedSlugMap } from '@/context/LanguageContext';

export default function BlogLocaleSync({ slugsMap }: { slugsMap: LocalizedSlugMap }) {
  const { setLocalizedSlugs } = useLanguage();

  useEffect(() => {
    setLocalizedSlugs(slugsMap);
    return () => setLocalizedSlugs(null);
  }, [slugsMap, setLocalizedSlugs]);

  return null;
}
