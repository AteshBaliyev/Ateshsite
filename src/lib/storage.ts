import crypto from 'crypto';
import {
  dbDeleteDoc,
  dbReadCollectionDocs,
  dbReadDoc,
  dbWriteDoc,
  formatFirestoreError,
  getAllPosts,
  getAllProjects,
  savePost,
  saveProject,
} from '@/lib/db';
import type { StorageFolder, StorageHealthStatus, UploadedImageItem } from '@/types';

export type { StorageFolder, StorageHealthStatus, UploadedImageItem };

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
] as const;

export const MAX_IMAGE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB

const MEDIA_COLLECTION = 'images';
const MEDIA_CHUNKS_COLLECTION = 'image_chunks';
// Keep each base64 chunk <= 450 KB (~450 KB UTF-8), comfortably under Firestore's 1 MiB document cap.
const CHUNK_CHAR_SIZE = 450_000;
const SAFE_MEDIA_ID_PATTERN = /^[a-zA-Z0-9_-]{3,120}$/;

interface FirestoreImageRecord extends UploadedImageItem {
  id: string;
  chunkCount: number;
}

interface FirestoreImageChunkRecord {
  imageId: string;
  index: number;
  data: string;
}

export function normalizeFolder(input?: string | null): StorageFolder {
  if (input === 'posts' || input === 'projects' || input === 'gallery') {
    return input;
  }
  return 'gallery';
}

function getExtensionFromMime(mimeType: string): string {
  switch (mimeType) {
    case 'image/jpeg':
      return '.jpg';
    case 'image/png':
      return '.png';
    case 'image/webp':
      return '.webp';
    case 'image/gif':
      return '.gif';
    case 'image/avif':
      return '.avif';
    default:
      return '.jpg';
  }
}

function sanitizeFileName(fileName: string, mimeType: string): string {
  const baseName = fileName
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  const expectedExt = getExtensionFromMime(mimeType);
  if (!baseName) {
    return `image${expectedExt}`;
  }

  const hasValidExt = /\.(jpe?g|png|webp|gif|avif)$/i.test(baseName);
  return hasValidExt ? baseName.slice(0, 80) : `${baseName.slice(0, 72)}${expectedExt}`;
}

function extractMediaId(fullPathOrId: string): string | null {
  const trimmed = fullPathOrId.trim();
  if (!trimmed || trimmed.includes('..')) return null;

  const lastSegment = trimmed.includes('/') ? trimmed.split('/').pop() || '' : trimmed;
  return SAFE_MEDIA_ID_PATTERN.test(lastSegment) ? lastSegment : null;
}

/**
 * Verify binary magic bytes match declared raster image MIME type.
 */
export function verifyImageSignature(bytes: Uint8Array, mimeType: string): boolean {
  if (bytes.length < 12) return false;

  if (mimeType === 'image/jpeg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  }
  if (mimeType === 'image/gif') {
    return bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38;
  }
  if (mimeType === 'image/webp') {
    return (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }
  if (mimeType === 'image/avif') {
    return bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70;
  }

  return false;
}

function splitBase64Chunks(base64: string): string[] {
  const chunks: string[] = [];
  for (let offset = 0; offset < base64.length; offset += CHUNK_CHAR_SIZE) {
    chunks.push(base64.slice(offset, offset + CHUNK_CHAR_SIZE));
  }
  return chunks;
}

/**
 * Uploads a validated image into Cloud Firestore (chunked under 1 MiB per document),
 * requiring zero Firebase Storage bucket or Blaze billing upgrade.
 */
export async function uploadImageToFirebase(
  bytes: Uint8Array,
  originalName: string,
  contentType: string,
  folder: StorageFolder = 'gallery'
): Promise<UploadedImageItem> {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(contentType as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
    throw new Error('Yalnız JPEG, PNG, WebP, GIF və AVIF şəkilləri yüklənə bilər.');
  }

  if (bytes.byteLength === 0 || bytes.byteLength > MAX_IMAGE_SIZE_BYTES) {
    throw new Error('Şəkil ölçüsü maksimum 4 MB olmalıdır.');
  }

  if (!verifyImageSignature(bytes, contentType)) {
    throw new Error('Faylın məzmunu etibarlı şəkil formatına uyğun deyil.');
  }

  const safeFolder = normalizeFolder(folder);
  const safeName = sanitizeFileName(originalName, contentType);
  const id = `img_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const fullPath = `uploads/${safeFolder}/${id}`;
  const url = `/api/media/${id}`;
  const base64 = Buffer.from(bytes).toString('base64');
  const chunks = splitBase64Chunks(base64);

  try {
    // Write chunks first so the image metadata becomes visible atomically once chunks succeed.
    await Promise.all(
      chunks.map((data, index) =>
        dbWriteDoc(MEDIA_CHUNKS_COLLECTION, `${id}_chunk_${index}`, {
          imageId: id,
          index,
          data,
        } satisfies FirestoreImageChunkRecord)
      )
    );

    const record: FirestoreImageRecord = {
      id,
      name: safeName,
      fullPath,
      url,
      size: bytes.byteLength,
      contentType,
      folder: safeFolder,
      chunkCount: chunks.length,
      timeCreated: new Date().toISOString(),
    };

    await dbWriteDoc(MEDIA_COLLECTION, id, record as unknown as Record<string, unknown>);

    return {
      name: record.name,
      fullPath: record.fullPath,
      url: record.url,
      size: record.size,
      contentType: record.contentType,
      folder: record.folder,
      timeCreated: record.timeCreated,
    };
  } catch (error) {
    await Promise.allSettled(
      chunks.map((_, index) => dbDeleteDoc(MEDIA_CHUNKS_COLLECTION, `${id}_chunk_${index}`))
    );
    throw new Error(formatFirestoreError(error));
  }
}

/**
 * Lists uploaded image metadata stored in Cloud Firestore.
 */
export async function listImagesFromFirebase(
  folderFilter?: StorageFolder
): Promise<{ images: UploadedImageItem[]; health: StorageHealthStatus }> {
  const targetFolder = folderFilter ? normalizeFolder(folderFilter) : undefined;

  try {
    const docs = await dbReadCollectionDocs<FirestoreImageRecord>(MEDIA_COLLECTION);
    const filtered = targetFolder ? docs.filter((doc) => doc.folder === targetFolder) : docs;

    const images: UploadedImageItem[] = filtered
      .sort((a, b) => new Date(b.timeCreated).getTime() - new Date(a.timeCreated).getTime())
      .map((doc) => ({
        name: doc.name,
        fullPath: doc.fullPath || `uploads/${normalizeFolder(doc.folder)}/${doc.id}`,
        url: doc.url || `/api/media/${doc.id}`,
        size: Number(doc.size || 0),
        contentType: doc.contentType || 'image/jpeg',
        folder: normalizeFolder(doc.folder),
        timeCreated: doc.timeCreated || new Date().toISOString(),
      }));

    return {
      images,
      health: {
        bucket: 'Cloud Firestore (images)',
        storageConnected: true,
      },
    };
  } catch (error) {
    return {
      images: [],
      health: {
        bucket: 'Cloud Firestore (images)',
        storageConnected: false,
        storageError: formatFirestoreError(error),
      },
    };
  }
}

/**
 * Retrieves an image binary from Cloud Firestore chunks for public /api/media/[id] delivery.
 */
export async function getFirestoreMediaById(id: string): Promise<{
  buffer: Buffer;
  contentType: string;
  name: string;
  size: number;
  timeCreated: string;
} | null> {
  if (!SAFE_MEDIA_ID_PATTERN.test(id)) {
    return null;
  }

  const meta = await dbReadDoc<FirestoreImageRecord>(MEDIA_COLLECTION, id);
  if (!meta || !meta.chunkCount || meta.chunkCount < 1) {
    return null;
  }

  const indices = Array.from({ length: meta.chunkCount }, (_, i) => i);
  const chunks = await Promise.all(
    indices.map((idx) =>
      dbReadDoc<FirestoreImageChunkRecord>(MEDIA_CHUNKS_COLLECTION, `${id}_chunk_${idx}`)
    )
  );

  if (chunks.some((c) => !c || typeof c.data !== 'string')) {
    return null;
  }

  const base64 = chunks.map((c) => c!.data).join('');
  return {
    buffer: Buffer.from(base64, 'base64'),
    contentType: meta.contentType || 'image/jpeg',
    name: meta.name || `${id}.jpg`,
    size: Number(meta.size || 0),
    timeCreated: meta.timeCreated || new Date().toISOString(),
  };
}

/**
 * Deletes an image metadata record and all its Firestore chunks.
 */
export async function deleteImageFromFirebase(fullPath: string): Promise<boolean> {
  const id = extractMediaId(fullPath);
  if (!id) {
    throw new Error('Yanlış və ya icazəsiz şəkil identifikatoru.');
  }

  try {
    const existing = await dbReadDoc<FirestoreImageRecord>(MEDIA_COLLECTION, id);
    const chunkCount = Math.max(1, Number(existing?.chunkCount || 0));

    await dbDeleteDoc(MEDIA_COLLECTION, id);
    await Promise.allSettled(
      Array.from({ length: chunkCount }, (_, index) =>
        dbDeleteDoc(MEDIA_CHUNKS_COLLECTION, `${id}_chunk_${index}`)
      )
    );

    return true;
  } catch (error) {
    throw new Error(formatFirestoreError(error));
  }
}

/**
 * Safely migrates external Unsplash cover images on posts and projects directly into Cloud Firestore.
 */
export async function migrateSeedImagesToFirebase(): Promise<{
  migratedCount: number;
  skippedCount: number;
  errors: string[];
}> {
  const [posts, projects] = await Promise.all([getAllPosts(), getAllProjects()]);

  let migratedCount = 0;
  let skippedCount = 0;
  const errors: string[] = [];

  const isAlreadyStored = (url: string): boolean =>
    url.startsWith('/api/media/') ||
    url.includes('/api/media/') ||
    url.includes('firebasestorage.googleapis.com');

  const canFetchSafeExternal = (url: string): boolean => {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:' && parsed.hostname === 'images.unsplash.com';
    } catch {
      return false;
    }
  };

  const fetchAndUpload = async (
    url: string,
    slug: string,
    folder: StorageFolder
  ): Promise<string | null> => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const contentType = res.headers.get('content-type')?.split(';')[0].trim() || 'image/jpeg';
    const mime = ALLOWED_IMAGE_MIME_TYPES.includes(
      contentType as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
      ? contentType
      : 'image/jpeg';
    const arrayBuffer = await res.arrayBuffer();
    const uploaded = await uploadImageToFirebase(
      new Uint8Array(arrayBuffer),
      `${slug}${getExtensionFromMime(mime)}`,
      mime,
      folder
    );
    return uploaded.url;
  };

  for (const post of posts) {
    if (isAlreadyStored(post.coverImage) || !canFetchSafeExternal(post.coverImage)) {
      skippedCount++;
      continue;
    }
    try {
      const newUrl = await fetchAndUpload(post.coverImage, post.slug || post.id, 'posts');
      if (newUrl) {
        await savePost({ ...post, coverImage: newUrl });
        migratedCount++;
      }
    } catch (err) {
      errors.push(`Post "${post.title}": ${err instanceof Error ? err.message : 'xəta'}`);
    }
  }

  for (const project of projects) {
    if (isAlreadyStored(project.imageUrl) || !canFetchSafeExternal(project.imageUrl)) {
      skippedCount++;
      continue;
    }
    try {
      const newUrl = await fetchAndUpload(project.imageUrl, project.slug || project.id, 'projects');
      if (newUrl) {
        await saveProject({ ...project, imageUrl: newUrl });
        migratedCount++;
      }
    } catch (err) {
      errors.push(`Layihə "${project.title}": ${err instanceof Error ? err.message : 'xəta'}`);
    }
  }

  return { migratedCount, skippedCount, errors };
}
