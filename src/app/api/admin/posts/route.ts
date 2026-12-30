import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { verifyAdminSession } from '@/lib/auth';
import { getAllPosts, savePost, deletePost } from '@/lib/db';
import { sanitizeSafeUrl } from '@/lib/security';
import { buildAutoMetaDescription, slugifyText } from '@/lib/seo';
import { translatePostToAllLocales } from '@/lib/blog-translator';

export const maxDuration = 60;

const DEFAULT_POST_IMAGE =
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80';

export async function GET() {
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ error: 'İcazə verilmədi' }, { status: 401 });
  }

  const posts = await getAllPosts();
  return NextResponse.json(posts);
}

export async function POST(request: Request) {
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ error: 'İcazə verilmədi' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      title,
      slug,
      excerpt,
      content,
      coverImage,
      category,
      tags,
      readTime,
      published,
      id,
      createdAt,
      youtubeUrl,
      youtubePlacement,
      secondaryImage,
      secondaryImageCaption,
      secondaryImagePlacement,
      calloutTitle,
      calloutBody,
      sourceUrl,
      autoTranslate,
    } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: 'Başlıq və məzmun mütləqdir' },
        { status: 400 }
      );
    }

    const cleanSlug = slugifyText(String(slug || title)) || `post-${Date.now()}`;
    const validCreatedAt =
      createdAt && !Number.isNaN(new Date(String(createdAt)).getTime())
        ? new Date(String(createdAt)).toISOString()
        : undefined;
    const normalizedTags = Array.isArray(tags)
      ? tags.map((t) => String(t).trim()).filter(Boolean)
      : tags
        ? String(tags)
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
        : ['AI'];
    const cleanCategory = category || 'Süni İntellekt';
    const cleanExcerpt = buildAutoMetaDescription(excerpt, content, `${title} — ${cleanCategory}`);
    const cleanReadTime = readTime || '5 dəqiqə';
    const cleanYoutubeUrl = youtubeUrl ? sanitizeSafeUrl(youtubeUrl, '') : '';
    const cleanPlacement = youtubePlacement === 'middle' ? 'middle' : 'end';
    const cleanSecondaryImage = secondaryImage ? sanitizeSafeUrl(secondaryImage, '') : '';
    const cleanSecondaryCaption = secondaryImageCaption ? String(secondaryImageCaption).trim() : '';
    const cleanSecondaryPlacement = secondaryImagePlacement === 'end' ? 'end' : 'middle';
    const cleanCalloutTitle = calloutTitle ? String(calloutTitle).trim() : '';
    const cleanCalloutBody = calloutBody ? String(calloutBody).trim() : '';
    const cleanSourceUrl = sourceUrl ? sanitizeSafeUrl(sourceUrl, '') : '';

    let translations = undefined;
    if (autoTranslate !== false) {
      try {
        translations = await translatePostToAllLocales(
          {
            slug: cleanSlug,
            title,
            excerpt: cleanExcerpt,
            content,
            category: cleanCategory,
            tags: normalizedTags,
            readTime: cleanReadTime,
            secondaryImageCaption: cleanSecondaryCaption || undefined,
            calloutTitle: cleanCalloutTitle || undefined,
            calloutBody: cleanCalloutBody || undefined,
          },
          undefined,
          true
        );
      } catch (trErr) {
        console.warn('Auto-translate fallback on post save:', trErr);
      }
    }

    const saved = await savePost({
      id,
      title,
      slug: cleanSlug,
      excerpt: cleanExcerpt,
      content,
      coverImage: sanitizeSafeUrl(coverImage, DEFAULT_POST_IMAGE),
      secondaryImage: cleanSecondaryImage,
      secondaryImageCaption: cleanSecondaryCaption,
      secondaryImagePlacement: cleanSecondaryPlacement,
      calloutTitle: cleanCalloutTitle,
      calloutBody: cleanCalloutBody,
      sourceUrl: cleanSourceUrl,
      category: cleanCategory,
      tags: normalizedTags,
      readTime: cleanReadTime,
      published: published !== false,
      views: 0,
      youtubeUrl: cleanYoutubeUrl,
      youtubePlacement: cleanPlacement,
      translations,
      createdAt: validCreatedAt,
    });

    revalidatePath('/', 'layout');
    revalidatePath('/bloq');
    revalidatePath('/sitemap.xml');
    revalidatePath('/rss.xml');
    revalidatePath('/llms.txt');
    return NextResponse.json({ success: true, post: saved });
  } catch (err) {
    console.error('Post saving error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Xəta baş verdi' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ error: 'İcazə verilmədi' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'ID qeyd edilməyib' }, { status: 400 });
  }

  try {
    const deleted = await deletePost(id);
    revalidatePath('/', 'layout');
    revalidatePath('/bloq');
    revalidatePath('/sitemap.xml');
    revalidatePath('/rss.xml');
    revalidatePath('/llms.txt');
    return NextResponse.json({ success: deleted });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Silinmə zamanı xəta baş verdi' },
      { status: 500 }
    );
  }
}
