import fs from 'fs';
import path from 'path';
import { FieldValue } from 'firebase-admin/firestore';
import { getAdminFirestore } from '@/lib/firebase-admin';
import { dbReadCollectionDocs, dbReadDoc, dbWriteDoc } from '@/lib/db';
import type { CountryAnalyticsItem } from '@/types';

const ANALYTICS_COLLECTION = 'analytics_countries';
const LOCAL_ANALYTICS_PATH = path.join(process.cwd(), 'data', 'analytics.json');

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

/**
 * Records an anonymous aggregated country visit or blog article read into Cloud Firestore.
 * Uses Admin SDK FieldValue.increment for atomic concurrency-safe counting.
 */
export async function recordCountryAnalytics(
  rawCountryCode: string,
  eventType: 'visit' | 'article_read'
): Promise<void> {
  const code =
    rawCountryCode === 'UNKNOWN' ? 'UNKNOWN' : normalizeCountryCode(rawCountryCode);
  const now = new Date().toISOString();

  writeLocalAnalytics(code, eventType);

  try {
    const adminDb = getAdminFirestore();
    if (adminDb) {
      await adminDb
        .collection(ANALYTICS_COLLECTION)
        .doc(code)
        .set(
          {
            code,
            visitors: FieldValue.increment(eventType === 'visit' ? 1 : 0),
            articleReads: FieldValue.increment(eventType === 'article_read' ? 1 : 0),
            lastVisitAt: now,
          },
          { merge: true }
        );
      return;
    }

    const existing = await dbReadDoc<CountryAnalyticsItem & { id?: string }>(
      ANALYTICS_COLLECTION,
      code
    );
    await dbWriteDoc(ANALYTICS_COLLECTION, code, {
      code,
      visitors: (existing?.visitors ?? 0) + (eventType === 'visit' ? 1 : 0),
      articleReads: (existing?.articleReads ?? 0) + (eventType === 'article_read' ? 1 : 0),
      lastVisitAt: now,
    });
  } catch {
    // Analytics must never break user-facing requests
  }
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

import { getCountryMeta } from '@/lib/country-meta';

export { getCountryMeta };
