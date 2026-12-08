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
 * Remove undefined properties before sending documents to Firestore.
 */
function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result;
}

function readLocalDb(): DatabaseData {
  try {
    if (fs.existsSync(DB_FILE_PATH)) {
      const raw = fs.readFileSync(DB_FILE_PATH, 'utf-8');
      return JSON.parse(raw) as DatabaseData;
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

function formatFirestoreError(err: unknown): string {
  if (err && typeof err === 'object') {
    const code = (err as { code?: string }).code;
    const message = (err as { message?: string }).message;
    if (code === 'permission-denied') {
      return 'Firebase Firestore aktiv edilməyib və ya icazə (Rules) bağlanıb. Firebase Console -> Firestore Database bölməsini yoxlayın.';
    }
    if (code || message) {
      return `${code ? `[${code}] ` : ''}${message || 'Firestore xətası'}`;
    }
  }
  return 'Firebase Firestore bağlantısı mümkün olmadı.';
}

async function isFirebaseSeeded(): Promise<boolean> {
  try {
    const db = getFirestoreDb();
    const metaSnap = await getDoc(doc(db, COLLECTIONS.SYSTEM, 'metadata'));
    return metaSnap.exists() && Boolean(metaSnap.data()?.seeded);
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
  const db = getFirestoreDb();
  const metaRef = doc(db, COLLECTIONS.SYSTEM, 'metadata');
  const metaSnap = await getDoc(metaRef);
  const alreadySeeded = metaSnap.exists() && Boolean(metaSnap.data()?.seeded);

  if (alreadySeeded && !force) {
    const [postsSnap, projSnap, vidSnap, msgSnap] = await Promise.all([
      getDocs(collection(db, COLLECTIONS.POSTS)),
      getDocs(collection(db, COLLECTIONS.PROJECTS)),
      getDocs(collection(db, COLLECTIONS.VIDEOS)),
      getDocs(collection(db, COLLECTIONS.MESSAGES)),
    ]);

    return {
      seeded: true,
      alreadySeeded: true,
      counts: {
        posts: postsSnap.size,
        projects: projSnap.size,
        videos: vidSnap.size,
        messages: msgSnap.size,
      },
    };
  }

  const local = readLocalDb();

  await Promise.all([
    ...local.posts.map((post) =>
      setDoc(doc(db, COLLECTIONS.POSTS, post.id), stripUndefined(post as unknown as Record<string, unknown>))
    ),
    ...local.projects.map((project) =>
      setDoc(doc(db, COLLECTIONS.PROJECTS, project.id), stripUndefined(project as unknown as Record<string, unknown>))
    ),
    ...local.videos.map((video) =>
      setDoc(doc(db, COLLECTIONS.VIDEOS, video.id), stripUndefined(video as unknown as Record<string, unknown>))
    ),
    ...local.messages.map((msg) =>
      setDoc(doc(db, COLLECTIONS.MESSAGES, msg.id), stripUndefined(msg as unknown as Record<string, unknown>))
    ),
  ]);

  await setDoc(metaRef, {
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
    const db = getFirestoreDb();
    const snap = await getDocs(collection(db, collectionName));

    if (snap.empty && !autoSeedAttempted && collectionName !== COLLECTIONS.MESSAGES) {
      autoSeedAttempted = true;
      const seeded = await isFirebaseSeeded();
      if (!seeded) {
        try {
          await seedInitialDataToFirebase(false);
          const refreshed = await getDocs(collection(db, collectionName));
          return refreshed.docs.map((d) => ({ ...d.data(), id: d.id } as T));
        } catch (seedErr) {
          console.warn(`Firebase auto-seed skipped for ${collectionName}:`, seedErr);
          return null;
        }
      }
    }

    return snap.docs.map((d) => ({ ...d.data(), id: d.id } as T));
  } catch (error) {
    console.warn(`Firestore read fallback triggered for "${collectionName}":`, formatFirestoreError(error));
    return null;
  }
}

export async function getFirebaseHealthStatus(): Promise<FirebaseHealthStatus> {
  try {
    const db = getFirestoreDb();
    const [postsSnap, projectsSnap, videosSnap, messagesSnap, metaSnap] = await Promise.all([
      getDocs(collection(db, COLLECTIONS.POSTS)),
      getDocs(collection(db, COLLECTIONS.PROJECTS)),
      getDocs(collection(db, COLLECTIONS.VIDEOS)),
      getDocs(collection(db, COLLECTIONS.MESSAGES)),
      getDoc(doc(db, COLLECTIONS.SYSTEM, 'metadata')),
    ]);

    return {
      projectId: firebaseConfig.projectId,
      storageBucket: firebaseConfig.storageBucket,
      firestoreConnected: true,
      seeded: metaSnap.exists() && Boolean(metaSnap.data()?.seeded),
      counts: {
        posts: postsSnap.size,
        projects: projectsSnap.size,
        videos: videosSnap.size,
        messages: messagesSnap.size,
      },
    };
  } catch (error) {
    const local = readLocalDb();
    return {
      projectId: firebaseConfig.projectId,
      storageBucket: firebaseConfig.storageBucket,
      firestoreConnected: false,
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
  const list = remotePosts ?? readLocalDb().posts;
  return [...list].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  try {
    const db = getFirestoreDb();
    const q = query(collection(db, COLLECTIONS.POSTS), where('slug', '==', slug));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const first = snap.docs[0];
      return { ...first.data(), id: first.id } as Post;
    }
  } catch {
    // Fall back to local data below
  }

  const posts = await getAllPosts();
  return posts.find((p) => p.slug === slug) || null;
}

export async function savePost(
  post: Omit<Post, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<Post> {
  const now = new Date().toISOString();
  const id = post.id || `post-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

  let existingCreatedAt = now;
  let existingViews = post.views ?? 0;
  let existingLikes = post.likes ?? 0;

  try {
    const db = getFirestoreDb();
    if (post.id) {
      const existingSnap = await getDoc(doc(db, COLLECTIONS.POSTS, post.id));
      if (existingSnap.exists()) {
        const existingData = existingSnap.data() as Post;
        existingCreatedAt = existingData.createdAt || now;
        existingViews = existingData.views ?? existingViews;
        existingLikes = existingData.likes ?? existingLikes;
      }
    }

    const record: Post = {
      ...post,
      id,
      views: existingViews,
      likes: existingLikes,
      createdAt: existingCreatedAt,
      updatedAt: now,
    };

    await setDoc(
      doc(db, COLLECTIONS.POSTS, id),
      stripUndefined(record as unknown as Record<string, unknown>)
    );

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
    const db = getFirestoreDb();
    await deleteDoc(doc(db, COLLECTIONS.POSTS, id));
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
    const db = getFirestoreDb();
    if (project.id) {
      const existingSnap = await getDoc(doc(db, COLLECTIONS.PROJECTS, project.id));
      if (existingSnap.exists()) {
        const existingData = existingSnap.data() as Project;
        existingCreatedAt = existingData.createdAt || now;
      }
    }

    const record: Project = {
      ...project,
      id,
      createdAt: existingCreatedAt,
      updatedAt: now,
    };

    await setDoc(
      doc(db, COLLECTIONS.PROJECTS, id),
      stripUndefined(record as unknown as Record<string, unknown>)
    );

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
    const db = getFirestoreDb();
    await deleteDoc(doc(db, COLLECTIONS.PROJECTS, id));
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
    const db = getFirestoreDb();
    const record: YouTubeVideo = {
      ...video,
      id,
    };

    await setDoc(
      doc(db, COLLECTIONS.VIDEOS, id),
      stripUndefined(record as unknown as Record<string, unknown>)
    );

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
    const db = getFirestoreDb();
    await deleteDoc(doc(db, COLLECTIONS.VIDEOS, id));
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
    const db = getFirestoreDb();
    await setDoc(
      doc(db, COLLECTIONS.MESSAGES, newMsg.id),
      stripUndefined(newMsg as unknown as Record<string, unknown>)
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
    const db = getFirestoreDb();
    await deleteDoc(doc(db, COLLECTIONS.MESSAGES, id));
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
 * Increments or decrements a blog post's likes in Firestore and local fallback.
 */
export async function togglePostLike(id: string, delta: 1 | -1): Promise<number> {
  try {
    const db = getFirestoreDb();
    const docRef = doc(db, COLLECTIONS.POSTS, id);
    const snap = await getDoc(docRef);

    if (snap.exists()) {
      const current = snap.data() as Post;
      const nextLikes = Math.max(0, (current.likes || 0) + delta);
      await setDoc(
        docRef,
        stripUndefined({ ...current, id, likes: nextLikes } as unknown as Record<string, unknown>)
      );
      mirrorLocalDb((dbData) => ({
        ...dbData,
        posts: dbData.posts.map((p) => (p.id === id ? { ...p, likes: nextLikes } : p)),
      }));
      return nextLikes;
    }
  } catch (error) {
    console.warn('Firestore like fallback:', formatFirestoreError(error));
  }

  // Fallback to local mirror if Firestore isn't enabled yet
  let fallbackLikes = 0;
  mirrorLocalDb((dbData) => ({
    ...dbData,
    posts: dbData.posts.map((p) => {
      if (p.id === id) {
        fallbackLikes = Math.max(0, (p.likes || 0) + delta);
        return { ...p, likes: fallbackLikes };
      }
      return p;
    }),
  }));

  if (fallbackLikes === 0) {
    const localPost = readLocalDb().posts.find((p) => p.id === id);
    fallbackLikes = localPost ? Math.max(0, (localPost.likes || 0) + delta) : Math.max(0, delta);
  }
  return fallbackLikes;
}
