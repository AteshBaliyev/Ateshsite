'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, startTransition } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  LOCALE_OPTION_MAP,
  detectLocaleFromAcceptLanguage,
  isSupportedLocale,
  matchLanguageTagToLocale,
  type Locale,
} from '@/lib/i18n/config';
import { translations, type TranslationSchema } from '@/lib/translations';

export type LocalizedSlugMap = Partial<Record<Locale, string>>;

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: TranslationSchema;
  visitorCountry: string;
  isAzAudience: boolean;
  localizedSlugs: LocalizedSlugMap | null;
  setLocalizedSlugs: (slugs: LocalizedSlugMap | null) => void;
}

const LanguageContext = createContext<LanguageContextType>({
  locale: 'en',
  setLocale: () => {},
  t: translations.en,
  visitorCountry: '',
  isAzAudience: false,
  localizedSlugs: null,
  setLocalizedSlugs: () => {},
});

interface LanguageProviderProps {
  children: React.ReactNode;
  initialLocale?: Locale;
  initialCountry?: string;
  initialBrowserSupported?: boolean;
}

function readCookie(name: string): string {
  if (typeof document === 'undefined') return '';
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=')[1] || '') : '';
}

function applyHtmlTranslatePolicy(activeLocale: Locale, allowAutoTranslate: boolean) {
  if (typeof document === 'undefined') return;
  const option = LOCALE_OPTION_MAP[activeLocale];
  document.documentElement.lang = option.bcp47;
  document.documentElement.dir = option.dir;

  if (allowAutoTranslate) {
    document.documentElement.setAttribute('translate', 'yes');
    document.documentElement.classList.remove('notranslate');
  } else {
    document.documentElement.setAttribute('translate', 'no');
    document.documentElement.classList.add('notranslate');
  }
}

export function LanguageProvider({
  children,
  initialLocale = 'en',
  initialCountry = '',
  initialBrowserSupported = true,
}: LanguageProviderProps) {
  const pathname = usePathname();
  const router = useRouter();

  const pathFirstSegment = pathname?.split('/')[1];
  const pathLocale = isSupportedLocale(pathFirstSegment) ? pathFirstSegment : null;

  const [locale, setLocaleState] = useState<Locale>(pathLocale || initialLocale);
  const [visitorCountry, setVisitorCountry] = useState<string>(initialCountry);
  const [hasManualChoice, setHasManualChoice] = useState(false);
  const [localizedSlugs, setLocalizedSlugs] = useState<LocalizedSlugMap | null>(null);

  useEffect(() => {
    let active = true;
    const frameId = window.requestAnimationFrame(() => {
      if (!active) return;

      const cookieCountry = readCookie('atesh_country').toUpperCase();
      if (cookieCountry && cookieCountry !== visitorCountry) {
        setVisitorCountry(cookieCountry);
      }

      try {
        const manualFlag =
          localStorage.getItem('atesh_lang_manual') === '1' ||
          readCookie('atesh_lang_manual') === '1';
        setHasManualChoice((prev) => (prev === manualFlag ? prev : manualFlag));

        if (pathLocale) {
          setLocaleState((prev) => (prev === pathLocale ? prev : pathLocale));
          applyHtmlTranslatePolicy(pathLocale, false);
          return;
        }

        const saved = (localStorage.getItem('atesh_lang') || readCookie('atesh_lang')) as
          | Locale
          | '';

        if (manualFlag && saved && isSupportedLocale(saved)) {
          setLocaleState((prev) => (prev === saved ? prev : saved));
          applyHtmlTranslatePolicy(saved, false);
          return;
        }

        const browserLangs =
          typeof navigator !== 'undefined'
            ? [...(navigator.languages || []), navigator.language].filter(Boolean)
            : [];
        const primaryTag = browserLangs[0] || '';
        const primarySupported = matchLanguageTagToLocale(primaryTag);
        const anySupported = detectLocaleFromAcceptLanguage(browserLangs.join(','));

        if (anySupported) {
          setLocaleState((prev) => (prev === anySupported ? prev : anySupported));
          const allowChromeTranslate =
            Boolean(primaryTag) && primarySupported === null && !manualFlag;
          applyHtmlTranslatePolicy(
            anySupported,
            allowChromeTranslate && !initialBrowserSupported
          );
        } else {
          setLocaleState((prev) => (prev === initialLocale ? prev : initialLocale));
          // Visitor's phone language is outside our 10 languages: permit normal Chrome auto-translation
          applyHtmlTranslatePolicy(initialLocale, !manualFlag);
        }
      } catch {
        applyHtmlTranslatePolicy(initialLocale, false);
      }
    });

    return () => {
      active = false;
      window.cancelAnimationFrame(frameId);
    };
  }, [pathLocale, initialLocale, initialBrowserSupported, visitorCountry]);

  const setLocale = useCallback(
    (newLocale: Locale) => {
      setLocaleState(newLocale);
      setHasManualChoice(true);

      try {
        localStorage.setItem('atesh_lang', newLocale);
        localStorage.setItem('atesh_lang_manual', '1');
        document.cookie = `atesh_lang=${encodeURIComponent(newLocale)}; path=/; max-age=31536000; samesite=lax`;
        document.cookie = `atesh_lang_manual=1; path=/; max-age=31536000; samesite=lax`;
        applyHtmlTranslatePolicy(newLocale, false);
      } catch {
        // storage unavailable
      }

      // If user is currently on a localized page or blog article, navigate to the exact translated route/slug
      if (pathname) {
        const segments = pathname.split('/').filter(Boolean);
        const currentPrefixLocale = isSupportedLocale(segments[0]) ? segments[0] : null;
        const cleanSegments = currentPrefixLocale ? segments.slice(1) : segments;

        if (cleanSegments[0] === 'bloq' && cleanSegments[1] && cleanSegments[1] !== 'etiket') {
          const nextSlug = localizedSlugs?.[newLocale] || cleanSegments[1];
          router.push(newLocale === 'az' ? `/bloq/${nextSlug}` : `/${newLocale}/bloq/${nextSlug}`);
          return;
        }

        const localizedSectionHeads = new Set([
          'bloq',
          'atesh-studio',
          'haqqimda',
          'layiheler',
          'elaqe',
        ]);
        if (cleanSegments[0] && localizedSectionHeads.has(cleanSegments[0])) {
          const restPath = `/${cleanSegments.join('/')}`;
          router.push(newLocale === 'az' ? restPath : `/${newLocale}${restPath}`);
          return;
        }

        if (currentPrefixLocale && cleanSegments.length === 0) {
          router.push(`/${newLocale}`);
          return;
        }
      }

      startTransition(() => {
        router.refresh();
      });
    },
    [pathname, localizedSlugs, router]
  );

  const activeTranslations = translations[locale] || translations.en;
  const isAzAudience =
    locale === 'az' || (visitorCountry === 'AZ' && !pathLocale && !hasManualChoice);

  return (
    <LanguageContext.Provider
      value={{
        locale,
        setLocale,
        t: activeTranslations,
        visitorCountry,
        isAzAudience,
        localizedSlugs,
        setLocalizedSlugs,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
