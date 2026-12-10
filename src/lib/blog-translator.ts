import {
  LOCALE_OPTION_MAP,
  SUPPORTED_LOCALES,
  type Locale,
} from '@/lib/i18n/config';
import type { Post, PostLocalization } from '@/types';

const CYRILLIC_MAP: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh',
  з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o',
  п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts',
  ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};

const TURKIC_AND_DE_MAP: Record<string, string> = {
  ə: 'e', ş: 's', ç: 'c', ö: 'o', ü: 'u', ğ: 'g', ı: 'i', İ: 'i', ß: 'ss',
  ä: 'ae',
};

/**
 * Generates clean, human-readable ASCII SEO slugs for any of our 10 supported locales.
 * Uses English transliteration prefix for CJK / Devanagari / Arabic so links never percent-encode in messengers.
 */
export function slugifyForLocale(
  text: string,
  locale: Locale,
  englishFallbackText?: string
): string {
  const source =
    (locale === 'zh' || locale === 'hi' || locale === 'ar') && englishFallbackText
      ? englishFallbackText
      : text;

  const transliterated = source
    .split('')
    .map((ch) => {
      if (TURKIC_AND_DE_MAP[ch] !== undefined) return TURKIC_AND_DE_MAP[ch];
      const lower = ch.toLowerCase();
      if (CYRILLIC_MAP[lower] !== undefined) return CYRILLIC_MAP[lower];
      if (TURKIC_AND_DE_MAP[lower] !== undefined) return TURKIC_AND_DE_MAP[lower];
      return ch;
    })
    .join('')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const base = transliterated || 'article';
  if (locale === 'zh' || locale === 'hi' || locale === 'ar') {
    return `${base.slice(0, 72)}-${locale}`;
  }
  return base.slice(0, 90);
}

function normalizeTranslatedMarkdown(text: string): string {
  return text
    .replace(/^(#{1,4})([^\s#])/gm, '$1 $2')
    .replace(/^([-•])\*\*([^\s*])/gm, '$1 **$2')
    .replace(/^(\d+\.)([^\s\d])/gm, '$1 $2')
    .replace(/^>([^\s>])/gm, '> $1')
    .replace(/\*\*\s+([^\n*]+?)\s+\*\*/g, '**$1**');
}

async function translateRawText(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed || sourceLang === targetLang) return text;

  const params = new URLSearchParams({
    client: 'gtx',
    sl: sourceLang,
    tl: targetLang,
    dt: 't',
    q: trimmed,
  });

  const res = await fetch('https://translate.googleapis.com/translate_a/single', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
    },
    body: params.toString(),
    signal: AbortSignal.timeout(7000),
  });

  if (!res.ok) {
    throw new Error(`Translation HTTP ${res.status}`);
  }

  const data = (await res.json()) as unknown[];
  const segments = Array.isArray(data?.[0]) ? (data[0] as unknown[][]) : [];
  return segments.map((seg) => (typeof seg?.[0] === 'string' ? seg[0] : '')).join('');
}

async function translateMarkdownBody(
  content: string,
  sourceLang: string,
  targetLang: string
): Promise<string> {
  const paragraphs = content.split(/\n{2,}/);
  const chunks: string[] = [];
  let current = '';

  for (const para of paragraphs) {
    const candidate = current ? `${current}\n\n${para}` : para;
    if (candidate.length > 1300 && current) {
      chunks.push(current);
      current = para;
    } else {
      current = candidate;
    }
  }
  if (current) chunks.push(current);

  const translatedChunks = await Promise.all(
    chunks.map((chunk) => translateRawText(chunk, sourceLang, targetLang))
  );

  return normalizeTranslatedMarkdown(translatedChunks.join('\n\n'));
}

function formatLocalizedReadTime(azReadTime: string, locale: Locale): string {
  const numMatch = azReadTime.match(/\d+/);
  const mins = numMatch ? numMatch[0] : '5';
  switch (locale) {
    case 'az':
      return azReadTime || `${mins} dəqiqə`;
    case 'en':
      return `${mins} min`;
    case 'ru':
      return `${mins} мин`;
    case 'zh':
      return `${mins} 分钟`;
    case 'tr':
      return `${mins} dk`;
    case 'es':
      return `${mins} min`;
    case 'hi':
      return `${mins} मिनट`;
    case 'ar':
      return `${mins} دقائق`;
    case 'fr':
      return `${mins} min`;
    case 'de':
      return `${mins} Min.`;
    default:
      return `${mins} min`;
  }
}

export async function translatePostToLocale(
  post: Pick<
    Post,
    | 'slug'
    | 'title'
    | 'excerpt'
    | 'content'
    | 'category'
    | 'tags'
    | 'readTime'
    | 'secondaryImageCaption'
    | 'calloutTitle'
    | 'calloutBody'
  >,
  targetLocale: Locale,
  englishTitleHint?: string,
  sourceLocale = 'az'
): Promise<PostLocalization> {
  if (targetLocale === 'az') {
    return {
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      category: post.category,
      tags: post.tags || [],
      readTime: post.readTime || '5 dəqiqə',
      ...(post.secondaryImageCaption ? { secondaryImageCaption: post.secondaryImageCaption } : {}),
      ...(post.calloutTitle ? { calloutTitle: post.calloutTitle } : {}),
      ...(post.calloutBody ? { calloutBody: post.calloutBody } : {}),
    };
  }

  const targetGoogleCode = LOCALE_OPTION_MAP[targetLocale].googleTranslateCode;
  const separator = ' ||| ';
  const metaJoined = [
    post.title,
    post.excerpt || post.title,
    post.category || 'Technology',
    ...(post.tags || []).slice(0, 8),
  ].join(separator);

  const optionalParts = [
    post.secondaryImageCaption || '',
    post.calloutTitle || '',
    post.calloutBody || '',
  ];
  const hasOptionals = optionalParts.some((v) => v.trim().length > 0);

  const [metaTranslated, contentTranslated, optionalTranslated] = await Promise.all([
    translateRawText(metaJoined, sourceLocale, targetGoogleCode),
    translateMarkdownBody(post.content, sourceLocale, targetGoogleCode),
    hasOptionals
      ? translateRawText(optionalParts.map((v) => v.trim() || '-').join(separator), sourceLocale, targetGoogleCode)
      : Promise.resolve(''),
  ]);

  const metaParts = metaTranslated.split(/\s*\|\|\|\s*/).map((s) => s.trim());
  const title = metaParts[0] || post.title;
  const excerpt = metaParts[1] || post.excerpt || '';
  const category = metaParts[2] || post.category || 'Technology';
  const tags =
    metaParts.length > 3
      ? metaParts.slice(3).filter(Boolean)
      : post.tags || ['AI'];

  const optSplit = optionalTranslated
    ? optionalTranslated.split(/\s*\|\|\|\s*/).map((s) => s.trim())
    : [];

  const slug = slugifyForLocale(title, targetLocale, englishTitleHint || (targetLocale === 'en' ? title : undefined));

  return {
    slug,
    title,
    excerpt,
    content: contentTranslated || post.content,
    category,
    tags: tags.length > 0 ? tags : post.tags || ['AI'],
    readTime: formatLocalizedReadTime(post.readTime || '5 dəqiqə', targetLocale),
    ...(post.secondaryImageCaption
      ? { secondaryImageCaption: optSplit[0] || post.secondaryImageCaption }
      : {}),
    ...(post.calloutTitle ? { calloutTitle: optSplit[1] || post.calloutTitle } : {}),
    ...(post.calloutBody ? { calloutBody: optSplit[2] || post.calloutBody } : {}),
  };
}

/**
 * Generates or fills translations for all 10 supported locales for a blog post.
 * Translates English first so CJK/Devanagari/Arabic slugs derive clean SEO-safe ASCII slugs.
 */
export async function translatePostToAllLocales(
  post: Pick<
    Post,
    | 'slug'
    | 'title'
    | 'excerpt'
    | 'content'
    | 'category'
    | 'tags'
    | 'readTime'
    | 'secondaryImageCaption'
    | 'calloutTitle'
    | 'calloutBody'
  >,
  existing?: Partial<Record<Locale, PostLocalization>>,
  forceAll = false
): Promise<Partial<Record<Locale, PostLocalization>>> {
  const result: Partial<Record<Locale, PostLocalization>> = {
    ...(existing || {}),
    az: {
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      category: post.category,
      tags: post.tags || [],
      readTime: post.readTime || '5 dəqiqə',
      ...(post.secondaryImageCaption ? { secondaryImageCaption: post.secondaryImageCaption } : {}),
      ...(post.calloutTitle ? { calloutTitle: post.calloutTitle } : {}),
      ...(post.calloutBody ? { calloutBody: post.calloutBody } : {}),
    },
  };

  let enTranslation = result.en;
  if (forceAll || !enTranslation) {
    try {
      enTranslation = await translatePostToLocale(post, 'en');
      result.en = enTranslation;
    } catch (err) {
      console.warn('Auto-translation warning (en):', err);
    }
  }

  const remaining = SUPPORTED_LOCALES.filter((loc) => loc !== 'az' && loc !== 'en');
  const settled = await Promise.allSettled(
    remaining.map(async (loc) => {
      if (!forceAll && result[loc]) {
        return { loc, data: result[loc]! };
      }
      const data = await translatePostToLocale(post, loc, enTranslation?.title);
      return { loc, data };
    })
  );

  for (const item of settled) {
    if (item.status === 'fulfilled') {
      result[item.value.loc] = item.value.data;
    }
  }

  return result;
}

/**
 * Returns post fields localized to the active UI locale (cleanly falling back to default AZ post).
 */
export function getLocalizedPostFields(post: Post, locale: Locale): PostLocalization {
  const loc = post.translations?.[locale];
  if (loc && loc.title && loc.content) {
    return {
      slug: loc.slug || post.slug,
      title: loc.title,
      excerpt: loc.excerpt || post.excerpt,
      content: loc.content,
      category: loc.category || post.category,
      tags: Array.isArray(loc.tags) && loc.tags.length > 0 ? loc.tags : post.tags || [],
      readTime: loc.readTime || formatLocalizedReadTime(post.readTime, locale),
      secondaryImageCaption: loc.secondaryImageCaption || post.secondaryImageCaption,
      calloutTitle: loc.calloutTitle || post.calloutTitle,
      calloutBody: loc.calloutBody || post.calloutBody,
    };
  }

  return {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    content: post.content,
    category: post.category,
    tags: post.tags || [],
    readTime: formatLocalizedReadTime(post.readTime, locale),
    secondaryImageCaption: post.secondaryImageCaption,
    calloutTitle: post.calloutTitle,
    calloutBody: post.calloutBody,
  };
}

/**
 * Collects clean localized slug map across all 10 locales for language switching & hreflang SEO.
 */
export function getAllPostSlugsMap(post: Post): Record<Locale, string> {
  const map = {} as Record<Locale, string>;
  for (const loc of SUPPORTED_LOCALES) {
    map[loc] = post.translations?.[loc]?.slug || post.slug;
  }
  return map;
}
