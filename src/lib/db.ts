import fs from 'fs';
import path from 'path';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
} from 'firebase/firestore/lite';
import {
  DatabaseData,
  FirebaseHealthStatus,
  Post,
  Project,
  YouTubeVideo,
  ContactMessage,
} from '@/types';
import { initialPosts, initialProjects, initialVideos } from '@/data/initialData';
import { firebaseConfig, getFirestoreDb } from '@/lib/firebase';
import { getAdminFirestore } from '@/lib/firebase-admin';
import { getPublicPostMetrics } from '@/lib/postMetrics';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE_PATH = path.join(DATA_DIR, 'database.json');

const COLLECTIONS = {
  POSTS: 'posts',
  PROJECTS: 'projects',
  VIDEOS: 'videos',
  MESSAGES: 'messages',
  SYSTEM: 'system',
} as const;

export type { FirebaseHealthStatus };

/**
 * Recursively removes all undefined properties before sending documents (including nested maps) to Firestore.
 */
function cleanFirestoreValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => cleanFirestoreValue(item));
  }
  if (value && typeof value === 'object' && Object.prototype.toString.call(value) === '[object Object]') {
    const cleaned: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        cleaned[k] = cleanFirestoreValue(v);
      }
    }
    return cleaned;
  }
  return value;
}

export function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  return cleanFirestoreValue(obj) as Record<string, unknown>;
}

const seedPostMap = new Map(initialPosts.map((p) => [p.id, p]));

function mergeSeedPostTranslations(posts: Post[]): Post[] {
  return posts.map((post) => {
    const seed = seedPostMap.get(post.id);
    if (!seed?.translations) return post;
    if (!post.translations || Object.keys(post.translations).length === 0) {
      return { ...post, translations: seed.translations };
    }
    return {
      ...post,
      translations: {
        ...seed.translations,
        ...post.translations,
      },
    };
  });
}

function readLocalDb(): DatabaseData {
  try {
    if (fs.existsSync(DB_FILE_PATH)) {
      const raw = fs.readFileSync(DB_FILE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as DatabaseData;
      return {
        ...parsed,
        posts: mergeSeedPostTranslations(parsed.posts || initialPosts),
      };
    }
  } catch (error) {
    console.warn('Local database.json read fallback notice:', error);
  }

  return {
    posts: initialPosts,
    projects: initialProjects,
    videos: initialVideos,
    messages: [],
  };
}

function mirrorLocalDb(updater: (data: DatabaseData) => DatabaseData): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const current = readLocalDb();
    const next = updater(current);
    const tempFile = `${DB_FILE_PATH}.${Date.now()}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(next, null, 2), 'utf-8');
    fs.renameSync(tempFile, DB_FILE_PATH);
  } catch {
    // Vercel serverless runtime has read-only filesystem; ignore local mirror failures in production
  }
}

export function formatFirestoreError(err: unknown): string {
  if (err && typeof err === 'object') {
    const code = (err as { code?: string | number }).code;
    const message = (err as { message?: string }).message;
    if (
      code === 'permission-denied' ||
      code === 'PERMISSION_DENIED' ||
      code === 7 ||
      (typeof message === 'string' && message.includes('PERMISSION_DENIED'))
    ) {
      return 'Cloud Firestore icazəsi bağlıdır: Vercel / .env daxilinə FIREBASE_SERVICE_ACCOUNT_KEY əlavə edib redeploy edin.';
    }
    if (code !== undefined || message) {
      return `${code !== undefined ? `[${code}] ` : ''}${message || 'Firestore xətası'}`;
    }
  }
  return 'Firebase Firestore bağlantısı mümkün olmadı.';
}

export async function dbReadCollectionDocs<T extends { id: string }>(
  collectionName: string
): Promise<T[]> {
  const adminDb = getAdminFirestore();
  if (adminDb) {
    const snap = await adminDb.collection(collectionName).get();
    return snap.docs.map((d) => ({ ...d.data(), id: d.id } as T));
  }

  const db = getFirestoreDb();
  const snap = await getDocs(collection(db, collectionName));
  return snap.docs.map((d) => ({ ...d.data(), id: d.id } as T));
}

export async function dbReadDoc<T = Record<string, unknown>>(
  collectionName: string,
  docId: string
): Promise<T | null> {
  const adminDb = getAdminFirestore();
  if (adminDb) {
    const snap = await adminDb.collection(collectionName).doc(docId).get();
    return snap.exists ? ({ ...snap.data(), id: snap.id } as T) : null;
  }

  const db = getFirestoreDb();
  const snap = await getDoc(doc(db, collectionName, docId));
  return snap.exists() ? ({ ...snap.data(), id: snap.id } as T) : null;
}

export async function dbWriteDoc(
  collectionName: string,
  docId: string,
  data: Record<string, unknown>
): Promise<void> {
  const cleanData = stripUndefined(data);
  const adminDb = getAdminFirestore();
  if (adminDb) {
    await adminDb.collection(collectionName).doc(docId).set(cleanData);
    return;
  }

  const db = getFirestoreDb();
  await setDoc(doc(db, collectionName, docId), cleanData);
}

export async function dbDeleteDoc(collectionName: string, docId: string): Promise<void> {
  const adminDb = getAdminFirestore();
  if (adminDb) {
    await adminDb.collection(collectionName).doc(docId).delete();
    return;
  }

  const db = getFirestoreDb();
  await deleteDoc(doc(db, collectionName, docId));
}

async function dbQueryBySlug<T extends { id: string }>(
  collectionName: string,
  slug: string
): Promise<T | null> {
  const adminDb = getAdminFirestore();
  if (adminDb) {
    const snap = await adminDb.collection(collectionName).where('slug', '==', slug).limit(1).get();
    if (!snap.empty) {
      const first = snap.docs[0];
      return { ...first.data(), id: first.id } as T;
    }
    return null;
  }

  const db = getFirestoreDb();
  const q = query(collection(db, collectionName), where('slug', '==', slug));
  const snap = await getDocs(q);
  if (!snap.empty) {
    const first = snap.docs[0];
    return { ...first.data(), id: first.id } as T;
  }
  return null;
}

async function isFirebaseSeeded(): Promise<boolean> {
  try {
    const meta = await dbReadDoc<{ seeded?: boolean }>(COLLECTIONS.SYSTEM, 'metadata');
    return Boolean(meta?.seeded);
  } catch {
    return false;
  }
}

/**
 * Seeds initial posts, projects, videos (and local messages) into Cloud Firestore.
 */
export async function seedInitialDataToFirebase(force = false): Promise<{
  seeded: boolean;
  alreadySeeded: boolean;
  counts: { posts: number; projects: number; videos: number; messages: number };
}> {
  const meta = await dbReadDoc<{ seeded?: boolean }>(COLLECTIONS.SYSTEM, 'metadata');
  const alreadySeeded = Boolean(meta?.seeded);

  if (alreadySeeded && !force) {
    const [posts, projects, videos, messages] = await Promise.all([
      dbReadCollectionDocs<Post>(COLLECTIONS.POSTS),
      dbReadCollectionDocs<Project>(COLLECTIONS.PROJECTS),
      dbReadCollectionDocs<YouTubeVideo>(COLLECTIONS.VIDEOS),
      dbReadCollectionDocs<ContactMessage>(COLLECTIONS.MESSAGES),
    ]);

    return {
      seeded: true,
      alreadySeeded: true,
      counts: {
        posts: posts.length,
        projects: projects.length,
        videos: videos.length,
        messages: messages.length,
      },
    };
  }

  const local = readLocalDb();

  await Promise.all([
    ...local.posts.map((post) =>
      dbWriteDoc(COLLECTIONS.POSTS, post.id, post as unknown as Record<string, unknown>)
    ),
    ...local.projects.map((project) =>
      dbWriteDoc(COLLECTIONS.PROJECTS, project.id, project as unknown as Record<string, unknown>)
    ),
    ...local.videos.map((video) =>
      dbWriteDoc(COLLECTIONS.VIDEOS, video.id, video as unknown as Record<string, unknown>)
    ),
    ...local.messages.map((msg) =>
      dbWriteDoc(COLLECTIONS.MESSAGES, msg.id, msg as unknown as Record<string, unknown>)
    ),
  ]);

  await dbWriteDoc(COLLECTIONS.SYSTEM, 'metadata', {
    seeded: true,
    seededAt: new Date().toISOString(),
    projectId: firebaseConfig.projectId,
  });

  return {
    seeded: true,
    alreadySeeded,
    counts: {
      posts: local.posts.length,
      projects: local.projects.length,
      videos: local.videos.length,
      messages: local.messages.length,
    },
  };
}

let autoSeedAttempted = false;

async function tryReadCollection<T extends { id: string }>(collectionName: string): Promise<T[] | null> {
  try {
    const docs = await dbReadCollectionDocs<T>(collectionName);

    if (docs.length === 0 && !autoSeedAttempted && collectionName !== COLLECTIONS.MESSAGES) {
      autoSeedAttempted = true;
      const seeded = await isFirebaseSeeded();
      if (!seeded) {
        try {
          await seedInitialDataToFirebase(false);
          return await dbReadCollectionDocs<T>(collectionName);
        } catch (seedErr) {
          console.warn(`Firebase auto-seed skipped for ${collectionName}:`, seedErr);
          return null;
        }
      }
    }

    return docs;
  } catch (error) {
    console.warn(`Firestore read fallback triggered for "${collectionName}":`, formatFirestoreError(error));
    return null;
  }
}

export async function getFirebaseHealthStatus(): Promise<FirebaseHealthStatus> {
  const adminSdkActive = Boolean(getAdminFirestore());
  try {
    const [posts, projects, videos, messages, meta] = await Promise.all([
      dbReadCollectionDocs<Post>(COLLECTIONS.POSTS),
      dbReadCollectionDocs<Project>(COLLECTIONS.PROJECTS),
      dbReadCollectionDocs<YouTubeVideo>(COLLECTIONS.VIDEOS),
      dbReadCollectionDocs<ContactMessage>(COLLECTIONS.MESSAGES),
      dbReadDoc<{ seeded?: boolean }>(COLLECTIONS.SYSTEM, 'metadata'),
    ]);

    return {
      projectId: firebaseConfig.projectId,
      storageBucket: firebaseConfig.storageBucket,
      firestoreConnected: true,
      adminSdkActive,
      seeded: Boolean(meta?.seeded),
      counts: {
        posts: posts.length,
        projects: projects.length,
        videos: videos.length,
        messages: messages.length,
      },
    };
  } catch (error) {
    const local = readLocalDb();
    return {
      projectId: firebaseConfig.projectId,
      storageBucket: firebaseConfig.storageBucket,
      firestoreConnected: false,
      adminSdkActive,
      firestoreError: formatFirestoreError(error),
      seeded: false,
      counts: {
        posts: local.posts.length,
        projects: local.projects.length,
        videos: local.videos.length,
        messages: local.messages.length,
      },
    };
  }
}

// POSTS OPERATIONS
export async function getAllPosts(): Promise<Post[]> {
  const remotePosts = await tryReadCollection<Post>(COLLECTIONS.POSTS);
  const list = mergeSeedPostTranslations(remotePosts ?? readLocalDb().posts);
  return [...list].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  try {
    const matched = await dbQueryBySlug<Post>(COLLECTIONS.POSTS, slug);
    if (matched) {
      return matched;
    }
  } catch {
    // Fall back to local data below
  }

  const posts = await getAllPosts();
  return posts.find((p) => p.slug === slug) || null;
}

/**
 * Matches a post either by its primary slug or any localized translation slug across all 10 languages.
 */
export async function getPostByAnySlug(slug: string): Promise<Post | null> {
  const cleanSlug = decodeURIComponent(slug).trim();
  const direct = await getPostBySlug(cleanSlug);
  if (direct) return direct;

  const posts = await getAllPosts();
  return (
    posts.find(
      (p) =>
        p.slug === cleanSlug ||
        Object.values(p.translations || {}).some((tr) => tr?.slug === cleanSlug)
    ) || null
  );
}

export async function savePost(
  post: Omit<Post, 'id' | 'createdAt' | 'updatedAt'> & { id?: string; createdAt?: string }
): Promise<Post> {
  const now = new Date().toISOString();
  const id = post.id || `post-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

  let existingCreatedAt = post.createdAt || now;
  let existingViews = post.views ?? 0;
  let existingLikes = post.likes ?? 0;
  let existingRealViews = post.realViews ?? 0;
  let existingRealLikes = post.realLikes ?? 0;
  let existingTranslations = post.translations;
  let existingYoutubeUrl = post.youtubeUrl;
  let existingYoutubePlacement = post.youtubePlacement;
  let existingSecondaryImage = post.secondaryImage;
  let existingSecondaryImageCaption = post.secondaryImageCaption;
  let existingSecondaryImagePlacement = post.secondaryImagePlacement;
  let existingCalloutTitle = post.calloutTitle;
  let existingCalloutBody = post.calloutBody;
  let existingSourceUrl = post.sourceUrl;

  try {
    if (post.id) {
      const existingData = await dbReadDoc<Post>(COLLECTIONS.POSTS, post.id);
      if (existingData) {
        existingCreatedAt = post.createdAt || existingData.createdAt || now;
        existingViews = existingData.views ?? existingViews;
        existingLikes = existingData.likes ?? existingLikes;
        existingRealViews = existingData.realViews ?? existingRealViews;
        existingRealLikes = existingData.realLikes ?? existingRealLikes;
        existingTranslations = post.translations ?? existingData.translations;
        existingYoutubeUrl =
          post.youtubeUrl !== undefined ? post.youtubeUrl : existingData.youtubeUrl;
        existingYoutubePlacement =
          post.youtubePlacement !== undefined
            ? post.youtubePlacement
            : existingData.youtubePlacement;
        existingSecondaryImage =
          post.secondaryImage !== undefined ? post.secondaryImage : existingData.secondaryImage;
        existingSecondaryImageCaption =
          post.secondaryImageCaption !== undefined
            ? post.secondaryImageCaption
            : existingData.secondaryImageCaption;
        existingSecondaryImagePlacement =
          post.secondaryImagePlacement !== undefined
            ? post.secondaryImagePlacement
            : existingData.secondaryImagePlacement;
        existingCalloutTitle =
          post.calloutTitle !== undefined ? post.calloutTitle : existingData.calloutTitle;
        existingCalloutBody =
          post.calloutBody !== undefined ? post.calloutBody : existingData.calloutBody;
        existingSourceUrl =
          post.sourceUrl !== undefined ? post.sourceUrl : existingData.sourceUrl;
      }
    }

    const record: Post = {
      ...post,
      id,
      views: existingViews,
      likes: existingLikes,
      realViews: existingRealViews,
      realLikes: existingRealLikes,
      translations: existingTranslations,
      youtubeUrl: existingYoutubeUrl || undefined,
      youtubePlacement: existingYoutubeUrl ? existingYoutubePlacement : undefined,
      secondaryImage: existingSecondaryImage || undefined,
      secondaryImageCaption: existingSecondaryImage ? existingSecondaryImageCaption || undefined : undefined,
      secondaryImagePlacement: existingSecondaryImage ? existingSecondaryImagePlacement || 'middle' : undefined,
      calloutTitle: existingCalloutTitle || undefined,
      calloutBody: existingCalloutBody || undefined,
      sourceUrl: existingSourceUrl || undefined,
      createdAt: existingCreatedAt,
      updatedAt: now,
    };

    await dbWriteDoc(COLLECTIONS.POSTS, id, record as unknown as Record<string, unknown>);

    mirrorLocalDb((dbData) => {
      const idx = dbData.posts.findIndex((p) => p.id === id);
      if (idx !== -1) {
        dbData.posts[idx] = record;
      } else {
        dbData.posts.unshift(record);
      }
      return dbData;
    });

    return record;
  } catch (error) {
    throw new Error(formatFirestoreError(error));
  }
}

export async function deletePost(id: string): Promise<boolean> {
  try {
    await dbDeleteDoc(COLLECTIONS.POSTS, id);
    mirrorLocalDb((dbData) => ({
      ...dbData,
      posts: dbData.posts.filter((p) => p.id !== id),
    }));
    return true;
  } catch (error) {
    throw new Error(formatFirestoreError(error));
  }
}

// PROJECTS OPERATIONS
export async function getAllProjects(): Promise<Project[]> {
  const remoteProjects = await tryReadCollection<Project>(COLLECTIONS.PROJECTS);
  const list = remoteProjects ?? readLocalDb().projects;
  return [...list].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const projects = await getAllProjects();
  return projects.find((p) => p.slug === slug || p.id === slug) || null;
}

export async function getProjectById(idOrSlug: string): Promise<Project | null> {
  const projects = await getAllProjects();
  return projects.find((p) => p.id === idOrSlug || p.slug === idOrSlug) || null;
}

export async function saveProject(
  project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<Project> {
  const now = new Date().toISOString();
  const id = project.id || `proj-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

  let existingCreatedAt = now;

  try {
    if (project.id) {
      const existingData = await dbReadDoc<Project>(COLLECTIONS.PROJECTS, project.id);
      if (existingData) {
        existingCreatedAt = existingData.createdAt || now;
      }
    }

    const record: Project = {
      ...project,
      id,
      createdAt: existingCreatedAt,
      updatedAt: now,
    };

    await dbWriteDoc(COLLECTIONS.PROJECTS, id, record as unknown as Record<string, unknown>);

    mirrorLocalDb((dbData) => {
      const idx = dbData.projects.findIndex((p) => p.id === id);
      if (idx !== -1) {
        dbData.projects[idx] = record;
      } else {
        dbData.projects.unshift(record);
      }
      return dbData;
    });

    return record;
  } catch (error) {
    throw new Error(formatFirestoreError(error));
  }
}

export async function deleteProject(id: string): Promise<boolean> {
  try {
    await dbDeleteDoc(COLLECTIONS.PROJECTS, id);
    mirrorLocalDb((dbData) => ({
      ...dbData,
      projects: dbData.projects.filter((p) => p.id !== id),
    }));
    return true;
  } catch (error) {
    throw new Error(formatFirestoreError(error));
  }
}

// YOUTUBE VIDEOS OPERATIONS
export async function getAllVideos(): Promise<YouTubeVideo[]> {
  const remoteVideos = await tryReadCollection<YouTubeVideo>(COLLECTIONS.VIDEOS);
  const list = remoteVideos ?? readLocalDb().videos;
  return [...list].sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
}

export async function saveVideo(
  video: Omit<YouTubeVideo, 'id'> & { id?: string }
): Promise<YouTubeVideo> {
  const id = video.id || `yt-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

  try {
    const record: YouTubeVideo = {
      ...video,
      id,
    };

    await dbWriteDoc(COLLECTIONS.VIDEOS, id, record as unknown as Record<string, unknown>);

    mirrorLocalDb((dbData) => {
      const idx = dbData.videos.findIndex((v) => v.id === id);
      if (idx !== -1) {
        dbData.videos[idx] = record;
      } else {
        dbData.videos.push(record);
      }
      return dbData;
    });

    return record;
  } catch (error) {
    throw new Error(formatFirestoreError(error));
  }
}

export async function deleteVideo(id: string): Promise<boolean> {
  try {
    await dbDeleteDoc(COLLECTIONS.VIDEOS, id);
    mirrorLocalDb((dbData) => ({
      ...dbData,
      videos: dbData.videos.filter((v) => v.id !== id),
    }));
    return true;
  } catch (error) {
    throw new Error(formatFirestoreError(error));
  }
}

// CONTACT MESSAGES
export async function saveContactMessage(
  msg: Omit<ContactMessage, 'id' | 'createdAt'>
): Promise<ContactMessage> {
  const newMsg: ContactMessage = {
    ...msg,
    id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    createdAt: new Date().toISOString(),
  };

  try {
    await dbWriteDoc(
      COLLECTIONS.MESSAGES,
      newMsg.id,
      newMsg as unknown as Record<string, unknown>
    );
    mirrorLocalDb((dbData) => {
      dbData.messages.unshift(newMsg);
      return dbData;
    });
    return newMsg;
  } catch (error) {
    // In local dev keep fallback mirror if Firestore isn't ready yet
    let localSaved = false;
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const current = readLocalDb();
      current.messages.unshift(newMsg);
      const tempFile = `${DB_FILE_PATH}.${Date.now()}.tmp`;
      fs.writeFileSync(tempFile, JSON.stringify(current, null, 2), 'utf-8');
      fs.renameSync(tempFile, DB_FILE_PATH);
      localSaved = true;
    } catch {
      localSaved = false;
    }

    if (localSaved) {
      console.warn('Contact saved locally because Firestore write failed:', formatFirestoreError(error));
      return newMsg;
    }

    throw new Error(formatFirestoreError(error));
  }
}

export async function getContactMessages(): Promise<ContactMessage[]> {
  const remoteMessages = await tryReadCollection<ContactMessage>(COLLECTIONS.MESSAGES);
  const list = remoteMessages ?? readLocalDb().messages;
  return [...list].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function deleteContactMessage(id: string): Promise<boolean> {
  try {
    await dbDeleteDoc(COLLECTIONS.MESSAGES, id);
    mirrorLocalDb((dbData) => ({
      ...dbData,
      messages: dbData.messages.filter((m) => m.id !== id),
    }));
    return true;
  } catch (error) {
    throw new Error(formatFirestoreError(error));
  }
}

/**
 * Increments or decrements a blog post's real likes in Firestore and local fallback.
 */
export async function togglePostLike(
  id: string,
  delta: 1 | -1
): Promise<{ realLikes: number; publicLikes: number }> {
  try {
    const current = await dbReadDoc<Post>(COLLECTIONS.POSTS, id);

    if (current) {
      const nextRealLikes = Math.max(0, (current.realLikes ?? 0) + delta);
      const updatedPost: Post = { ...current, id, realLikes: nextRealLikes };
      await dbWriteDoc(
        COLLECTIONS.POSTS,
        id,
        updatedPost as unknown as Record<string, unknown>
      );
      mirrorLocalDb((dbData) => ({
        ...dbData,
        posts: dbData.posts.map((p) => (p.id === id ? { ...p, realLikes: nextRealLikes } : p)),
      }));
      return {
        realLikes: nextRealLikes,
        publicLikes: getPublicPostMetrics(updatedPost).publicLikes,
      };
    }
  } catch (error) {
    console.warn('Firestore like fallback:', formatFirestoreError(error));
  }

  let updatedLocal: Post | undefined;
  mirrorLocalDb((dbData) => ({
    ...dbData,
    posts: dbData.posts.map((p) => {
      if (p.id === id) {
        const nextRealLikes = Math.max(0, (p.realLikes ?? 0) + delta);
        updatedLocal = { ...p, realLikes: nextRealLikes };
        return updatedLocal;
      }
      return p;
    }),
  }));

  if (!updatedLocal) {
    const localPost = readLocalDb().posts.find((p) => p.id === id);
    if (localPost) {
      const nextRealLikes = Math.max(0, (localPost.realLikes ?? 0) + delta);
      updatedLocal = { ...localPost, realLikes: nextRealLikes };
    }
  }

  if (updatedLocal) {
    return {
      realLikes: updatedLocal.realLikes ?? 0,
      publicLikes: getPublicPostMetrics(updatedLocal).publicLikes,
    };
  }

  return { realLikes: Math.max(0, delta), publicLikes: 50 + Math.max(0, delta) };
}

/**
 * Increments a blog post's real visitor view counter in Firestore and local fallback.
 */
export async function incrementPostRealView(id: string): Promise<number> {
  try {
    const current = await dbReadDoc<Post>(COLLECTIONS.POSTS, id);

    if (current) {
      const nextRealViews = Math.max(0, (current.realViews ?? 0) + 1);
      await dbWriteDoc(COLLECTIONS.POSTS, id, {
        ...current,
        id,
        realViews: nextRealViews,
      } as unknown as Record<string, unknown>);
      mirrorLocalDb((dbData) => ({
        ...dbData,
        posts: dbData.posts.map((p) => (p.id === id ? { ...p, realViews: nextRealViews } : p)),
      }));
      return nextRealViews;
    }
  } catch (error) {
    console.warn('Firestore view fallback:', formatFirestoreError(error));
  }

  let fallbackViews = 0;
  mirrorLocalDb((dbData) => ({
    ...dbData,
    posts: dbData.posts.map((p) => {
      if (p.id === id) {
        fallbackViews = Math.max(0, (p.realViews ?? 0) + 1);
        return { ...p, realViews: fallbackViews };
      }
      return p;
    }),
  }));
  return fallbackViews;
}
