import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { verifyAdminSession } from '@/lib/auth';
import { getAllPosts, savePost, deletePost } from '@/lib/db';
import { sanitizeSafeUrl } from '@/lib/security';
import { slugifyText } from '@/lib/seo';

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
    const { title, slug, excerpt, content, coverImage, category, tags, readTime, published, id, createdAt } = body;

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

    const saved = await savePost({
      id,
      title,
      slug: cleanSlug,
      excerpt: excerpt || '',
      content,
      coverImage: sanitizeSafeUrl(coverImage, DEFAULT_POST_IMAGE),
      category: category || 'Süni İntellekt',
      tags: Array.isArray(tags) ? tags : (tags ? String(tags).split(',').map((t) => t.trim()).filter(Boolean) : ['AI']),
      readTime: readTime || '5 dəqiqə',
      published: published !== false,
      views: 0,
      createdAt: validCreatedAt,
    });

    revalidatePath('/', 'layout');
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
    return NextResponse.json({ success: deleted });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Silinmə zamanı xəta baş verdi' },
      { status: 500 }
    );
  }
}
