import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { verifyAdminSession } from '@/lib/auth';
import {
  getAllPosts,
  getFirebaseHealthStatus,
  savePost,
  seedInitialDataToFirebase,
} from '@/lib/db';
import { listImagesFromFirebase, migrateSeedImagesToFirebase } from '@/lib/storage';
import { translatePostToAllLocales } from '@/lib/blog-translator';
import { SUPPORTED_LOCALES } from '@/lib/i18n/config';

export const maxDuration = 60;

export async function GET() {
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ error: 'İcazə verilmədi' }, { status: 401 });
  }

  const [firestore, storageRes] = await Promise.all([
    getFirebaseHealthStatus(),
    listImagesFromFirebase(),
  ]);

  return NextResponse.json({
    firestore,
    storage: storageRes.health,
    imageCount: storageRes.images.length,
  });
}

export async function POST(request: Request) {
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ error: 'İcazə verilmədi' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { action, force } = body as { action?: string; force?: boolean };

    if (action === 'seed') {
      const result = await seedInitialDataToFirebase(Boolean(force));
      revalidatePath('/', 'layout');
      return NextResponse.json({ success: true, ...result });
    }

    if (action === 'migrate-images') {
      const result = await migrateSeedImagesToFirebase();
      revalidatePath('/', 'layout');
      return NextResponse.json({ success: true, ...result });
    }

    if (action === 'translate-posts') {
      const posts = await getAllPosts();
      let updatedCount = 0;
      for (const post of posts) {
        const missingSome = SUPPORTED_LOCALES.some((loc) => !post.translations?.[loc]?.slug);
        if (force || missingSome) {
          const translations = await translatePostToAllLocales(post, post.translations, Boolean(force));
          await savePost({ ...post, translations });
          updatedCount++;
        }
      }
      revalidatePath('/', 'layout');
      return NextResponse.json({ success: true, updatedCount });
    }

    return NextResponse.json({ error: 'Naməlum əməliyyat' }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Firebase əməliyyatı uğursuz oldu';
    console.error('Firebase sync error:', err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
