import fs from 'fs';
import path from 'path';
import { FieldValue } from 'firebase-admin/firestore';
import { getAdminFirestore } from '@/lib/firebase-admin';
import { dbReadCollectionDocs, dbReadDoc, dbWriteDoc } from '@/lib/db';
import { getCountryMeta } from '@/lib/country-meta';
import type {
  AnalyticsPeriod,
  CountryAnalyticsItem,
  DailyAnalyticsPoint,
  DetailedAnalyticsResponse,
  Post,
} from '@/types';

const ANALYTICS_COLLECTION = 'analytics_countries';
const ANALYTICS_DAILY_COLLECTION = 'analytics_daily';
const LOCAL_ANALYTICS_PATH = path.join(process.cwd(), 'data', 'analytics.json');
const LOCAL_DAILY_PATH = path.join(process.cwd(), 'data', 'analytics-daily.json');

interface DailyBucketRecord {
  date: string;
  visitors: number;
  articleReads: number;
  countries: Record<string, { visitors: number; articleReads: number; lastVisitAt?: string }>;
  posts: Record<string, number>;
  devices: { mobile: number; desktop: number; tablet: number };
  sources: { direct: number; search: number; ai: number; social: number; referral: number };
  locales: Record<string, number>;
  updatedAt?: string;
}

export interface AnalyticsTrackPayload {
  country: string;
  eventType: 'visit' | 'article_read';
  postId?: string;
  locale?: string;
  device?: 'mobile' | 'desktop' | 'tablet';
  source?: 'direct' | 'search' | 'ai' | 'social' | 'referral';
}

const globalForAnalytics = globalThis as unknown as {
  __ateshDailyAnalyticsMem?: Record<string, DailyBucketRecord>;
};

function getMemDailyStore(): Record<string, DailyBucketRecord> {
  if (!globalForAnalytics.__ateshDailyAnalyticsMem) {
    globalForAnalytics.__ateshDailyAnalyticsMem = {};
  }
  return globalForAnalytics.__ateshDailyAnalyticsMem;
}

export function getBakuDateKey(date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Baku',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value || '2026';
  const month = parts.find((p) => p.type === 'month')?.value || '01';
  const day = parts.find((p) => p.type === 'day')?.value || '01';
  return `${year}-${month}-${day}`;
}

export function isValidDateKey(value?: string | null): value is string {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value.trim()));
}

export function shiftBakuDateKey(baseKey: string, deltaDays: number): string {
  const [y, m, d] = baseKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

function enumerateDateKeys(fromKey: string, toKey: string, maxDays = 366): string[] {
  const keys: string[] = [];
  let cursor = fromKey;
  let count = 0;
  while (cursor <= toKey && count < maxDays) {
    keys.push(cursor);
    cursor = shiftBakuDateKey(cursor, 1);
    count += 1;
  }
  return keys;
}

function createEmptyDailyBucket(date: string): DailyBucketRecord {
  return {
    date,
    visitors: 0,
    articleReads: 0,
    countries: {},
    posts: {},
    devices: { mobile: 0, desktop: 0, tablet: 0 },
    sources: { direct: 0, search: 0, ai: 0, social: 0, referral: 0 },
    locales: {},
    updatedAt: '',
  };
}

function normalizeCountryCode(raw?: string | null): string {
  const cleaned = (raw || '').trim().toUpperCase().replace(/[^A-Z]/g, '');
  if (cleaned.length === 2) return cleaned;
  return 'AZ';
}

export function extractCountryFromRequest(request: Request): string {
  const headerCountry =
    request.headers.get('x-vercel-ip-country') ||
    request.headers.get('cf-ipcountry') ||
    request.headers.get('x-visitor-country');

  if (headerCountry && /^[A-Za-z]{2}$/.test(headerCountry.trim())) {
    return headerCountry.trim().toUpperCase();
  }

  return 'UNKNOWN';
}

export function parseDeviceFromUserAgent(ua?: string | null): 'mobile' | 'desktop' | 'tablet' {
  const lower = (ua || '').toLowerCase();
  if (!lower) return 'desktop';
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(lower)) {
    return 'tablet';
  }
  if (/mobile|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(lower)) {
    return 'mobile';
  }
  return 'desktop';
}

export function parseTrafficSource(
  rawReferrer?: string | null
): 'direct' | 'search' | 'ai' | 'social' | 'referral' {
  const ref = (rawReferrer || '').trim().toLowerCase();
  if (!ref) return 'direct';

  try {
    const parsed = new URL(ref);
    const host = parsed.hostname.toLowerCase();
    if (host.includes('atesh.site') || host === 'localhost' || host === '127.0.0.1') {
      return 'direct';
    }
    if (
      /chatgpt|openai|perplexity|claude\.ai|gemini\.google|copilot\.microsoft|you\.com|phind/i.test(
        host
      )
    ) {
      return 'ai';
    }
    if (/google\.|bing\.|yandex\.|duckduckgo\.|yahoo\.|baidu\.|ecosia\./i.test(host)) {
      return 'search';
    }
    if (
      /t\.me|telegram|whatsapp|wa\.me|instagram|facebook|fb\.|youtube|youtu\.be|linkedin|x\.com|twitter|tiktok|threads\.net|reddit/i.test(
        host
      )
    ) {
      return 'social';
    }
    return 'referral';
  } catch {
    return 'direct';
  }
}

function encodePostMapKey(postId: string): string {
  return postId.replace(/\./g, '__dot__');
}

function decodePostMapKey(mapKey: string): string {
  return mapKey.replace(/__dot__/g, '.');
}

function readLocalAnalytics(): CountryAnalyticsItem[] {
  try {
    if (fs.existsSync(LOCAL_ANALYTICS_PATH)) {
      const raw = fs.readFileSync(LOCAL_ANALYTICS_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as CountryAnalyticsItem[]) : [];
    }
  } catch {
    // Ignore local read failures
  }
  return [];
}

function writeLocalAnalytics(code: string, eventType: 'visit' | 'article_read'): void {
  try {
    const dir = path.dirname(LOCAL_ANALYTICS_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const items = readLocalAnalytics();
    const now = new Date().toISOString();
    const existing = items.find((i) => i.code === code);
    if (existing) {
      if (eventType === 'visit') existing.visitors += 1;
      else existing.articleReads += 1;
      existing.lastVisitAt = now;
    } else {
      items.push({
        code,
        visitors: eventType === 'visit' ? 1 : 0,
        articleReads: eventType === 'article_read' ? 1 : 0,
        lastVisitAt: now,
      });
    }
    fs.writeFileSync(LOCAL_ANALYTICS_PATH, JSON.stringify(items, null, 2), 'utf-8');
  } catch {
    // Serverless read-only FS in production -> ignore
  }
}

function readLocalDailyMap(): Record<string, DailyBucketRecord> {
  const mem = getMemDailyStore();
  try {
    if (fs.existsSync(LOCAL_DAILY_PATH)) {
      const raw = fs.readFileSync(LOCAL_DAILY_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Record<string, DailyBucketRecord>;
      if (parsed && typeof parsed === 'object') {
        return { ...parsed, ...mem };
      }
    }
  } catch {
    // Ignore local read failure
  }
  return { ...mem };
}

function applyEventToBucket(
  bucket: DailyBucketRecord,
  code: string,
  payload: AnalyticsTrackPayload,
  now: string
): DailyBucketRecord {
  if (payload.eventType === 'visit') {
    bucket.visitors += 1;
  } else {
    bucket.articleReads += 1;
  }

  if (!bucket.countries[code]) {
    bucket.countries[code] = { visitors: 0, articleReads: 0, lastVisitAt: now };
  }
  if (payload.eventType === 'visit') {
    bucket.countries[code].visitors += 1;
  } else {
    bucket.countries[code].articleReads += 1;
  }
  bucket.countries[code].lastVisitAt = now;

  if (payload.postId && payload.eventType === 'article_read') {
    const safePostKey = encodePostMapKey(payload.postId);
    bucket.posts[safePostKey] = (bucket.posts[safePostKey] || 0) + 1;
  }

  const dev = payload.device || 'desktop';
  bucket.devices[dev] = (bucket.devices[dev] || 0) + 1;

  if (payload.eventType === 'visit') {
    const src = payload.source || 'direct';
    bucket.sources[src] = (bucket.sources[src] || 0) + 1;
  }

  if (payload.locale) {
    const loc = payload.locale.toLowerCase().slice(0, 8);
    bucket.locales[loc] = (bucket.locales[loc] || 0) + 1;
  }

  bucket.updatedAt = now;
  return bucket;
}

function writeLocalDailyEvent(
  dateKey: string,
  code: string,
  payload: AnalyticsTrackPayload,
  now: string
): void {
  const mem = getMemDailyStore();
  const baseMap = readLocalDailyMap();
  const existing = baseMap[dateKey] || createEmptyDailyBucket(dateKey);
  const updated = applyEventToBucket(
    {
      ...createEmptyDailyBucket(dateKey),
      ...existing,
      countries: { ...(existing.countries || {}) },
      posts: { ...(existing.posts || {}) },
      devices: { ...createEmptyDailyBucket(dateKey).devices, ...(existing.devices || {}) },
      sources: { ...createEmptyDailyBucket(dateKey).sources, ...(existing.sources || {}) },
      locales: { ...(existing.locales || {}) },
    },
    code,
    payload,
    now
  );
  mem[dateKey] = updated;

  try {
    const dir = path.dirname(LOCAL_DAILY_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const diskData = fs.existsSync(LOCAL_DAILY_PATH)
      ? (JSON.parse(fs.readFileSync(LOCAL_DAILY_PATH, 'utf-8')) as Record<string, DailyBucketRecord>)
      : {};
    diskData[dateKey] = updated;
    fs.writeFileSync(LOCAL_DAILY_PATH, JSON.stringify(diskData, null, 2), 'utf-8');
  } catch {
    // Serverless read-only FS -> memory map already updated cleanly
  }
}

/**
 * Records an anonymous visit or blog article read into both cumulative country stats
 * and real calendar-dated (Asia/Baku YYYY-MM-DD) daily analytics documents.
 */
export async function recordAnalyticsEvent(payload: AnalyticsTrackPayload): Promise<void> {
  const code =
    payload.country === 'UNKNOWN' ? 'UNKNOWN' : normalizeCountryCode(payload.country);
  const dateKey = getBakuDateKey();
  const now = new Date().toISOString();

  writeLocalAnalytics(code, payload.eventType);
  writeLocalDailyEvent(dateKey, code, payload, now);

  try {
    const adminDb = getAdminFirestore();
    if (adminDb) {
      const countryTask = adminDb
        .collection(ANALYTICS_COLLECTION)
        .doc(code)
        .set(
          {
            code,
            visitors: FieldValue.increment(payload.eventType === 'visit' ? 1 : 0),
            articleReads: FieldValue.increment(payload.eventType === 'article_read' ? 1 : 0),
            lastVisitAt: now,
          },
          { merge: true }
        );

      const dailyUpdate: Record<string, unknown> = {
        date: dateKey,
        visitors: FieldValue.increment(payload.eventType === 'visit' ? 1 : 0),
        articleReads: FieldValue.increment(payload.eventType === 'article_read' ? 1 : 0),
        countries: {
          [code]: {
            visitors: FieldValue.increment(payload.eventType === 'visit' ? 1 : 0),
            articleReads: FieldValue.increment(payload.eventType === 'article_read' ? 1 : 0),
            lastVisitAt: now,
          },
        },
        devices: {
          [payload.device || 'desktop']: FieldValue.increment(1),
        },
        updatedAt: now,
      };

      if (payload.eventType === 'visit' && payload.source) {
        dailyUpdate.sources = {
          [payload.source]: FieldValue.increment(1),
        };
      }
      if (payload.postId && payload.eventType === 'article_read') {
        dailyUpdate.posts = {
          [encodePostMapKey(payload.postId)]: FieldValue.increment(1),
        };
      }
      if (payload.locale) {
        const cleanLoc = payload.locale.toLowerCase().replace(/[^a-z-]/g, '').slice(0, 8);
        if (cleanLoc) {
          dailyUpdate.locales = {
            [cleanLoc]: FieldValue.increment(1),
          };
        }
      }

      const dailyTask = adminDb
        .collection(ANALYTICS_DAILY_COLLECTION)
        .doc(dateKey)
        .set(dailyUpdate, { merge: true });

      await Promise.all([countryTask, dailyTask]);
      return;
    }

    const existingCountry = await dbReadDoc<CountryAnalyticsItem & { id?: string }>(
      ANALYTICS_COLLECTION,
      code
    );
    await dbWriteDoc(ANALYTICS_COLLECTION, code, {
      code,
      visitors: (existingCountry?.visitors ?? 0) + (payload.eventType === 'visit' ? 1 : 0),
      articleReads:
        (existingCountry?.articleReads ?? 0) + (payload.eventType === 'article_read' ? 1 : 0),
      lastVisitAt: now,
    });
  } catch {
    // Analytics must never break user-facing requests
  }
}

export async function recordCountryAnalytics(
  rawCountryCode: string,
  eventType: 'visit' | 'article_read'
): Promise<void> {
  return recordAnalyticsEvent({ country: rawCountryCode, eventType });
}

export async function getCountryAnalytics(): Promise<CountryAnalyticsItem[]> {
  try {
    const remote = await dbReadCollectionDocs<CountryAnalyticsItem & { id: string }>(
      ANALYTICS_COLLECTION
    );
    if (remote.length > 0) {
      return remote
        .map((r) => ({
          code: r.code || r.id,
          visitors: Number(r.visitors || 0),
          articleReads: Number(r.articleReads || 0),
          lastVisitAt: r.lastVisitAt || '',
        }))
        .sort((a, b) => b.visitors + b.articleReads - (a.visitors + a.articleReads));
    }
  } catch {
    // Fall back to local cache
  }

  return readLocalAnalytics().sort(
    (a, b) => b.visitors + b.articleReads - (a.visitors + a.articleReads)
  );
}

async function getAllDailyRecords(): Promise<Record<string, DailyBucketRecord>> {
  const localMap = readLocalDailyMap();

  try {
    const remoteDocs = await dbReadCollectionDocs<DailyBucketRecord & { id: string }>(
      ANALYTICS_DAILY_COLLECTION
    );
    if (remoteDocs.length > 0) {
      const merged: Record<string, DailyBucketRecord> = { ...localMap };
      for (const docItem of remoteDocs) {
        const key = docItem.date || docItem.id;
        if (isValidDateKey(key)) {
          merged[key] = {
            ...createEmptyDailyBucket(key),
            ...docItem,
            date: key,
            countries: docItem.countries || {},
            posts: docItem.posts || {},
            devices: { ...createEmptyDailyBucket(key).devices, ...(docItem.devices || {}) },
            sources: { ...createEmptyDailyBucket(key).sources, ...(docItem.sources || {}) },
            locales: docItem.locales || {},
          };
        }
      }
      return merged;
    }
  } catch {
    // Fallback cleanly to local / memory map
  }

  return localMap;
}

export async function getDetailedAnalytics(options: {
  period?: AnalyticsPeriod;
  date?: string | null;
  from?: string | null;
  to?: string | null;
  posts?: Post[];
}): Promise<DetailedAnalyticsResponse> {
  const todayKey = getBakuDateKey();
  const period: AnalyticsPeriod = options.period || 'week';

  const [dailyMap, legacyCountries] = await Promise.all([
    getAllDailyRecords(),
    getCountryAnalytics(),
  ]);

  let fromDate = shiftBakuDateKey(todayKey, -6);
  let toDate = todayKey;

  if (period === 'today') {
    fromDate = todayKey;
    toDate = todayKey;
  } else if (period === 'yesterday') {
    const yKey = shiftBakuDateKey(todayKey, -1);
    fromDate = yKey;
    toDate = yKey;
  } else if (period === 'week') {
    fromDate = shiftBakuDateKey(todayKey, -6);
    toDate = todayKey;
  } else if (period === 'month') {
    fromDate = shiftBakuDateKey(todayKey, -29);
    toDate = todayKey;
  } else if (period === 'day') {
    const target = isValidDateKey(options.date) ? options.date.trim() : todayKey;
    fromDate = target;
    toDate = target;
  } else if (period === 'range') {
    const rawFrom = isValidDateKey(options.from) ? options.from.trim() : shiftBakuDateKey(todayKey, -6);
    const rawTo = isValidDateKey(options.to) ? options.to.trim() : todayKey;
    fromDate = rawFrom <= rawTo ? rawFrom : rawTo;
    toDate = rawFrom <= rawTo ? rawTo : rawFrom;
  } else if (period === 'all') {
    const allDates = Object.keys(dailyMap).filter(isValidDateKey).sort();
    fromDate = allDates[0] || shiftBakuDateKey(todayKey, -29);
    toDate = allDates[allDates.length - 1] || todayKey;
    if (toDate < todayKey) toDate = todayKey;
  }

  const dateKeys = enumerateDateKeys(fromDate, toDate, 366);
  const dailySeries: DailyAnalyticsPoint[] = [];
  const countryAcc = new Map<string, CountryAnalyticsItem>();
  const postAcc = new Map<string, number>();
  const devices = { mobile: 0, desktop: 0, tablet: 0 };
  const sources = { direct: 0, search: 0, ai: 0, social: 0, referral: 0 };
  const locales: Record<string, number> = {};

  let totalVisitors = 0;
  let totalArticleReads = 0;

  for (const key of dateKeys) {
    const rec = dailyMap[key];
    const v = Number(rec?.visitors || 0);
    const r = Number(rec?.articleReads || 0);
    dailySeries.push({ date: key, visitors: v, articleReads: r });
    totalVisitors += v;
    totalArticleReads += r;

    if (!rec) continue;

    for (const [countryCode, stats] of Object.entries(rec.countries || {})) {
      const prev = countryAcc.get(countryCode) || {
        code: countryCode,
        visitors: 0,
        articleReads: 0,
        lastVisitAt: '',
      };
      prev.visitors += Number(stats?.visitors || 0);
      prev.articleReads += Number(stats?.articleReads || 0);
      if (stats?.lastVisitAt && stats.lastVisitAt > prev.lastVisitAt) {
        prev.lastVisitAt = stats.lastVisitAt;
      }
      countryAcc.set(countryCode, prev);
    }

    for (const [rawPostKey, readCount] of Object.entries(rec.posts || {})) {
      const postId = decodePostMapKey(rawPostKey);
      postAcc.set(postId, (postAcc.get(postId) || 0) + Number(readCount || 0));
    }

    devices.mobile += Number(rec.devices?.mobile || 0);
    devices.desktop += Number(rec.devices?.desktop || 0);
    devices.tablet += Number(rec.devices?.tablet || 0);

    sources.direct += Number(rec.sources?.direct || 0);
    sources.search += Number(rec.sources?.search || 0);
    sources.ai += Number(rec.sources?.ai || 0);
    sources.social += Number(rec.sources?.social || 0);
    sources.referral += Number(rec.sources?.referral || 0);

    for (const [locKey, count] of Object.entries(rec.locales || {})) {
      locales[locKey] = (locales[locKey] || 0) + Number(count || 0);
    }
  }

  const countries = Array.from(countryAcc.values()).sort(
    (a, b) => b.visitors + b.articleReads - (a.visitors + a.articleReads)
  );

  const postLookup = new Map((options.posts || []).map((p) => [p.id, p]));
  const topPosts = Array.from(postAcc.entries())
    .map(([postId, reads]) => {
      const match = postLookup.get(postId);
      return {
        postId,
        title: match?.title || `Məqalə (${postId})`,
        slug: match?.slug || '',
        reads,
      };
    })
    .filter((item) => item.reads > 0)
    .sort((a, b) => b.reads - a.reads)
    .slice(0, 10);

  const activeDaysCount = Math.max(1, dailySeries.length);

  return {
    period,
    fromDate,
    toDate,
    adminSdkActive: Boolean(getAdminFirestore()),
    summary: {
      visitors: totalVisitors,
      articleReads: totalArticleReads,
      totalEvents: totalVisitors + totalArticleReads,
      activeCountries: countries.length,
      avgDailyVisitors: Number((totalVisitors / activeDaysCount).toFixed(1)),
    },
    dailySeries,
    countries,
    topPosts,
    devices,
    sources,
    locales,
    legacyCountries,
  };
}

export { getCountryMeta };
