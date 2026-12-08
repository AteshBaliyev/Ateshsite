import crypto from 'crypto';
import {
  deleteObject,
  getDownloadURL,
  getMetadata,
  listAll,
  ref,
  uploadBytes,
} from 'firebase/storage';
import { getDownloadURL as getAdminDownloadURL } from 'firebase-admin/storage';
import { getFirebaseStorage, firebaseConfig } from '@/lib/firebase';
import { getAdminStorageBucket } from '@/lib/firebase-admin';
import { getAllPosts, getAllProjects, savePost, saveProject } from '@/lib/db';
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

const FOLDER_LIST: StorageFolder[] = ['posts', 'projects', 'gallery'];

type AdminBucketFile = Parameters<typeof getAdminDownloadURL>[0];

async function resolveAdminFileUrl(file: AdminBucketFile): Promise<string> {
  try {
    return await getAdminDownloadURL(file);
  } catch {
    const [signedUrl] = await file.getSignedUrl({
      action: 'read',
      expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });
    return signedUrl;
  }
}

function formatStorageError(err: unknown): string {
  if (err && typeof err === 'object') {
    const code = (err as { code?: string | number }).code;
    const message = (err as { message?: string }).message;
    if (code === 'storage/unauthorized' || code === 401 || code === 403) {
      return 'Firebase Storage yazma/oxuma icazəsi yoxdur (Firebase Console -> Storage -> Rules və ya Admin SDK yoxlayın).';
    }
    if (code === 'storage/unknown' || code === 'storage/bucket-not-found' || code === 404) {
      return 'Firebase Storage bucket tapılmadı və ya aktiv edilməyib.';
    }
    if (code !== undefined || message) {
      return `${code !== undefined ? `[${code}] ` : ''}${message || 'Storage xətası'}`;
    }
  }
  return 'Firebase Storage bağlantısı mümkün olmadı.';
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
  return hasValidExt ? baseName : `${baseName}${expectedExt}`;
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
    // RIFF....WEBP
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
    // ISO BMFF 'ftyp' box at bytes 4..7
    return bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70;
  }

  return false;
}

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
  const objectName = `${Date.now()}-${safeName}`;
  const fullPath = `uploads/${safeFolder}/${objectName}`;

  try {
    const adminBucket = getAdminStorageBucket();
    if (adminBucket) {
      const token = crypto.randomUUID();
      const file = adminBucket.file(fullPath);
      await file.save(Buffer.from(bytes), {
        resumable: false,
        metadata: {
          contentType,
          metadata: {
            firebaseStorageDownloadTokens: token,
            folder: safeFolder,
            originalName: originalName.slice(0, 120),
          },
        },
      });
      const url = await resolveAdminFileUrl(file);
      return {
        name: objectName,
        fullPath,
        url,
        size: bytes.byteLength,
        contentType,
        folder: safeFolder,
        timeCreated: new Date().toISOString(),
      };
    }

    const storage = getFirebaseStorage();
    const storageRef = ref(storage, fullPath);

    await uploadBytes(storageRef, bytes, {
      contentType,
      customMetadata: {
        folder: safeFolder,
        originalName: originalName.slice(0, 120),
      },
    });

    const url = await getDownloadURL(storageRef);

    return {
      name: objectName,
      fullPath,
      url,
      size: bytes.byteLength,
      contentType,
      folder: safeFolder,
      timeCreated: new Date().toISOString(),
    };
  } catch (error) {
    throw new Error(formatStorageError(error));
  }
}

export async function listImagesFromFirebase(
  folderFilter?: StorageFolder
): Promise<{ images: UploadedImageItem[]; health: StorageHealthStatus }> {
  const targetFolders = folderFilter ? [normalizeFolder(folderFilter)] : FOLDER_LIST;

  try {
    const adminBucket = getAdminStorageBucket();
    if (adminBucket) {
      const folderResults = await Promise.all(
        targetFolders.map(async (folder) => {
          const [files] = await adminBucket.getFiles({ prefix: `uploads/${folder}/` });
          const imageFiles = files.filter((file) => !file.name.endsWith('/'));
          return Promise.all(
            imageFiles.map(async (file) => {
              const [[meta], url] = await Promise.all([
                file.getMetadata(),
                resolveAdminFileUrl(file),
              ]);
              const baseName = file.name.split('/').pop() || file.name;
              return {
                name: baseName,
                fullPath: file.name,
                url,
                size: Number(meta.size || 0),
                contentType: meta.contentType || 'image/jpeg',
                folder,
                timeCreated: meta.timeCreated || new Date().toISOString(),
              } satisfies UploadedImageItem;
            })
          );
        })
      );

      const images = folderResults
        .flat()
        .sort((a, b) => new Date(b.timeCreated).getTime() - new Date(a.timeCreated).getTime());

      return {
        images,
        health: {
          bucket: firebaseConfig.storageBucket,
          storageConnected: true,
        },
      };
    }

    const storage = getFirebaseStorage();
    const folderResults = await Promise.all(
      targetFolders.map(async (folder) => {
        const folderRef = ref(storage, `uploads/${folder}`);
        const res = await listAll(folderRef);
        const items = await Promise.all(
          res.items.map(async (itemRef) => {
            const [url, meta] = await Promise.all([
              getDownloadURL(itemRef),
              getMetadata(itemRef),
            ]);
            return {
              name: itemRef.name,
              fullPath: itemRef.fullPath,
              url,
              size: meta.size || 0,
              contentType: meta.contentType || 'image/jpeg',
              folder,
              timeCreated: meta.timeCreated || new Date().toISOString(),
            } satisfies UploadedImageItem;
          })
        );
        return items;
      })
    );

    const images = folderResults
      .flat()
      .sort((a, b) => new Date(b.timeCreated).getTime() - new Date(a.timeCreated).getTime());

    return {
      images,
      health: {
        bucket: firebaseConfig.storageBucket,
        storageConnected: true,
      },
    };
  } catch (error) {
    return {
      images: [],
      health: {
        bucket: firebaseConfig.storageBucket,
        storageConnected: false,
        storageError: formatStorageError(error),
      },
    };
  }
}

export async function deleteImageFromFirebase(fullPath: string): Promise<boolean> {
  const safePathPattern = /^uploads\/(posts|projects|gallery)\/[a-zA-Z0-9._-]+$/;
  if (!safePathPattern.test(fullPath) || fullPath.includes('..')) {
    throw new Error('Yanlış və ya icazəsiz fayl yolu.');
  }

  try {
    const adminBucket = getAdminStorageBucket();
    if (adminBucket) {
      await adminBucket.file(fullPath).delete({ ignoreNotFound: true });
      return true;
    }

    const storage = getFirebaseStorage();
    await deleteObject(ref(storage, fullPath));
    return true;
  } catch (error) {
    throw new Error(formatStorageError(error));
  }
}

/**
 * Safely migrates existing Unsplash cover images on posts and projects to Firebase Storage.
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
    if (post.coverImage.includes('firebasestorage.googleapis.com')) {
      skippedCount++;
      continue;
    }
    if (!canFetchSafeExternal(post.coverImage)) {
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
    if (project.imageUrl.includes('firebasestorage.googleapis.com')) {
      skippedCount++;
      continue;
    }
    if (!canFetchSafeExternal(project.imageUrl)) {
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
