export const SUPPORTED_LOCALES = [
  'en',
  'az',
  'zh',
  'ru',
  'tr',
  'es',
  'hi',
  'ar',
  'fr',
  'de',
] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export interface LocaleOption {
  id: Locale;
  shortLabel: string;
  nativeName: string;
  flag: string;
  bcp47: string;
  googleTranslateCode: string;
  dir: 'ltr' | 'rtl';
}

export const LOCALE_OPTIONS: LocaleOption[] = [
  { id: 'en', shortLabel: 'EN', nativeName: 'English', flag: '🇺🇸', bcp47: 'en', googleTranslateCode: 'en', dir: 'ltr' },
  { id: 'az', shortLabel: 'AZ', nativeName: 'Azərbaycan', flag: '🇦🇿', bcp47: 'az', googleTranslateCode: 'az', dir: 'ltr' },
  { id: 'zh', shortLabel: 'ZH', nativeName: '中文', flag: '🇨🇳', bcp47: 'zh-CN', googleTranslateCode: 'zh-CN', dir: 'ltr' },
  { id: 'ru', shortLabel: 'RU', nativeName: 'Русский', flag: '🇷🇺', bcp47: 'ru', googleTranslateCode: 'ru', dir: 'ltr' },
  { id: 'tr', shortLabel: 'TR', nativeName: 'Türkçe', flag: '🇹🇷', bcp47: 'tr', googleTranslateCode: 'tr', dir: 'ltr' },
  { id: 'es', shortLabel: 'ES', nativeName: 'Español', flag: '🇪🇸', bcp47: 'es', googleTranslateCode: 'es', dir: 'ltr' },
  { id: 'hi', shortLabel: 'HI', nativeName: 'हिन्दी', flag: '🇮🇳', bcp47: 'hi', googleTranslateCode: 'hi', dir: 'ltr' },
  { id: 'ar', shortLabel: 'AR', nativeName: 'العربية', flag: '🇸🇦', bcp47: 'ar', googleTranslateCode: 'ar', dir: 'rtl' },
  { id: 'fr', shortLabel: 'FR', nativeName: 'Français', flag: '🇫🇷', bcp47: 'fr', googleTranslateCode: 'fr', dir: 'ltr' },
  { id: 'de', shortLabel: 'DE', nativeName: 'Deutsch', flag: '🇩🇪', bcp47: 'de', googleTranslateCode: 'de', dir: 'ltr' },
];

export const LOCALE_OPTION_MAP: Record<Locale, LocaleOption> = Object.fromEntries(
  LOCALE_OPTIONS.map((opt) => [opt.id, opt])
) as Record<Locale, LocaleOption>;

export interface TranslationSchema {
  meta: {
    siteTitle: string;
    siteDescription: string;
  };
  nav: {
    home: string;
    studio: string;
    about: string;
    projects: string;
    videos: string;
    blog: string;
    contact: string;
    whatsapp: string;
    telegram: string;
    instagram: string;
    tagline: string;
  };
  hero: {
    typewriterPre: string;
    typewriterName: string;
    subtitles: readonly string[] | string[];
    bio: string;
    badgeRobotics: string;
    badgeHackathon: string;
    badgeStudio: string;
    ctaStudio: string;
    ctaProjects: string;
    ctaWhatsApp: string;
    ctaTelegram: string;
    ctaInstagram: string;
    metrics: {
      safTitle: string;
      safValue: string;
      safDesc: string;
      ttTitle: string;
      ttValue: string;
      ttDesc: string;
      socialTitle: string;
      socialValue: string;
      socialDesc: string;
      ecomTitle: string;
      ecomValue: string;
      ecomDesc: string;
    };
  };
  studio: {
    badge: string;
    title: string;
    descriptionAz: string;
    descriptionEn: string;
    devEntityTitle: string;
    devEntityName: string;
    devEntityStatus: string;
    leadTitle: string;
    leadName: string;
    leadSubtitle: string;
    emailTitle: string;
    appSecTitle: string;
    appSecStatus: string;
    viewPrivacyPolicy: string;
    dataDeletionSla: string;
    appsTitle: string;
    appsSubtitle: string;
    exploreApp: string;
    liveWeb: string;
    playStoreStatus: string;
    taglineBondify: string;
    taglineTrendim: string;
    taglineTelebeX: string;
    taglineGames: string;
  };
  about: {
    badge: string;
    title: string;
    bioIntro: string;
    bioVibe: string;
    cardStudioTitle: string;
    cardStudioDesc: string;
    cardHackathonTitle: string;
    cardHackathonDesc: string;
    toggleShowBio: string;
    toggleHideBio: string;
    officialProfile: string;
    location: string;
    highSchool: string;
    mediaGroup: string;
    robotics: string;
    appSec: string;
    fullBioTitle: string;
    eduTitle: string;
    eduText: string;
    venturesTitle: string;
    venturesList: readonly string[] | string[];
    appSecTitle: string;
    appSecText: string;
  };
  projects: {
    badge: string;
    title: string;
    subtitle: string;
    all: string;
    robotics: string;
    social: string;
    ecommerce: string;
    agtech: string;
    viewDetails: string;
    achievements: string;
    techStack: string;
  };
  youtube: {
    badge: string;
    title: string;
    subtitle: string;
    subscribe: string;
    views: string;
    subscribers: string;
    published: string;
  };
  blog: {
    badge: string;
    title: string;
    subtitle: string;
    readArticle: string;
    minRead: string;
    searchPlaceholder: string;
    allCategories: string;
    featuredBadge: string;
    latestUpdates: string;
    like: string;
    liked: string;
    noResults: string;
    clearFilters: string;
    portalHeading: string;
    viewsLabel: string;
    tagsLabel: string;
    relatedTitle: string;
    allPostsBtn: string;
    copyLink: string;
    copied: string;
    share: string;
    backToBlog: string;
    watchVideo: string;
  };
  contact: {
    badge: string;
    title: string;
    subtitle: string;
    formTitle: string;
    formSubtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    contactInfoLabel: string;
    contactInfoPlaceholder: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    sendButton: string;
    sending: string;
    successTitle: string;
    successDesc: string;
    officialEmailTitle: string;
    officialEmailNote: string;
    telegramTitle: string;
    telegramNote: string;
    whatsappTitle: string;
    whatsappNote: string;
    instagramTitle: string;
    instagramNote: string;
  };
  footer: {
    description: string;
    officialEmail: string;
    rights: string;
    privacyPolicy: string;
    termsOfService: string;
    dataDeletion: string;
    securityVerified: string;
  };
  speedDial: {
    openLabel: string;
    closeLabel: string;
    instagram: string;
    whatsapp: string;
    telegram: string;
  };
}

export function isSupportedLocale(value?: string | null): value is Locale {
  if (!value) return false;
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export function matchLanguageTagToLocale(tag?: string | null): Locale | null {
  if (!tag) return null;
  const primary = tag.trim().toLowerCase().split(/[-_]/)[0];
  if (isSupportedLocale(primary)) {
    return primary;
  }
  return null;
}

/**
 * Matches HTTP Accept-Language header or navigator.languages to our 10 supported locales.
 * Returns null if the visitor's primary language is outside our 10 supported locales
 * (allowing automatic browser translation without breaking supported languages).
 */
export function detectLocaleFromAcceptLanguage(header?: string | null): Locale | null {
  if (!header) return null;
  const candidates = header
    .split(',')
    .map((part) => {
      const [langPart, ...params] = part.trim().split(';');
      const qParam = params.find((p) => p.trim().startsWith('q='));
      const weight = qParam ? Number(qParam.trim().slice(2)) : 1;
      return {
        tag: langPart.trim(),
        weight: Number.isFinite(weight) ? weight : 0,
      };
    })
    .filter((c) => c.tag && c.weight > 0)
    .sort((a, b) => b.weight - a.weight);

  for (const candidate of candidates) {
    const matched = matchLanguageTagToLocale(candidate.tag);
    if (matched) {
      return matched;
    }
    // If the highest-priority non-wildcard tag is an explicit unsupported language (e.g. 'ja', 'ko', 'pt'),
    // only fall back to secondary tags if there is one; returning null preserves browser-translate behavior for unsupported primary languages.
  }

  return null;
}

const COUNTRY_TO_LOCALE: Record<string, Locale> = {
  AZ: 'az',
  TR: 'tr',
  RU: 'ru',
  BY: 'ru',
  KZ: 'ru',
  KG: 'ru',
  CN: 'zh',
  TW: 'zh',
  HK: 'zh',
  MO: 'zh',
  SG: 'zh',
  SA: 'ar',
  AE: 'ar',
  EG: 'ar',
  QA: 'ar',
  KW: 'ar',
  OM: 'ar',
  BH: 'ar',
  JO: 'ar',
  LB: 'ar',
  IQ: 'ar',
  MA: 'ar',
  DZ: 'ar',
  TN: 'ar',
  IN: 'hi',
  ES: 'es',
  MX: 'es',
  AR: 'es',
  CO: 'es',
  CL: 'es',
  PE: 'es',
  VE: 'es',
  FR: 'fr',
  DE: 'de',
  AT: 'de',
  CH: 'de',
};

export function detectLocaleFromCountry(countryCode?: string | null): Locale | null {
  if (!countryCode) return null;
  return COUNTRY_TO_LOCALE[countryCode.trim().toUpperCase()] || null;
}

export function buildHreflangMap(
  pathForLocale: (locale: Locale) => string,
  baseUrl: string,
  defaultPath = ''
): Record<string, string> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const languages: Record<string, string> = {};
  for (const opt of LOCALE_OPTIONS) {
    const rel = pathForLocale(opt.id);
    languages[opt.bcp47] = `${cleanBase}${rel.startsWith('/') ? rel : `/${rel}`}`;
  }
  const xDefault = defaultPath || pathForLocale('en');
  languages['x-default'] = `${cleanBase}${xDefault.startsWith('/') ? xDefault : `/${xDefault}`}`;
  return languages;
}
