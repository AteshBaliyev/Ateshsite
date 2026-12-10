import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { verifyN8nWebhookKey } from '@/lib/auth';
import { savePost, saveVideo, saveProject } from '@/lib/db';
import { sanitizeSafeUrl } from '@/lib/security';
import { slugifyText } from '@/lib/seo';
import { translatePostToAllLocales } from '@/lib/blog-translator';

export const maxDuration = 60;

const DEFAULT_POST_IMAGE =
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80';
const DEFAULT_PROJECT_IMAGE =
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80';

export async function POST(request: Request) {
  const apiKeyHeader = request.headers.get('x-n8n-api-key') || request.headers.get('authorization');

  if (!verifyN8nWebhookKey(apiKeyHeader)) {
    return NextResponse.json(
      { error: 'Təsdiqlənməmiş n8n sorğusu (Yanlış və ya çatışmayan API açarı)' },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const { type, data } = body;

    if (!type || !data) {
      return NextResponse.json(
        { error: "'type' ('post' | 'video' | 'project') və 'data' obyektləri tələb olunur" },
        { status: 400 }
      );
    }

    if (type === 'post') {
      const cleanSlug = slugifyText(String(data.slug || data.title || '')) || `post-${Date.now()}`;
      const tags = Array.isArray(data.tags) ? data.tags : ['AI'];
      let translations = data.translations;
      if (!translations && data.title && data.content) {
        try {
          translations = await translatePostToAllLocales({
            slug: cleanSlug,
            title: String(data.title),
            excerpt: String(data.excerpt || ''),
            content: String(data.content),
            category: String(data.category || 'Süni İntellekt'),
            tags,
            readTime: String(data.readTime || '5 dəqiqə'),
            secondaryImageCaption: data.secondaryImageCaption
              ? String(data.secondaryImageCaption)
              : undefined,
            calloutTitle: data.calloutTitle ? String(data.calloutTitle) : undefined,
            calloutBody: data.calloutBody ? String(data.calloutBody) : undefined,
          });
        } catch {
          // Proceed cleanly without blocking webhook
        }
      }
      const normalizedPost = {
        ...data,
        slug: cleanSlug,
        coverImage: sanitizeSafeUrl(data.coverImage, DEFAULT_POST_IMAGE),
        secondaryImage: data.secondaryImage ? sanitizeSafeUrl(data.secondaryImage, '') : '',
        secondaryImageCaption: data.secondaryImageCaption ? String(data.secondaryImageCaption).trim() : '',
        secondaryImagePlacement: data.secondaryImagePlacement === 'end' ? 'end' : 'middle',
        calloutTitle: data.calloutTitle ? String(data.calloutTitle).trim() : '',
        calloutBody: data.calloutBody ? String(data.calloutBody).trim() : '',
        sourceUrl: data.sourceUrl ? sanitizeSafeUrl(data.sourceUrl, '') : '',
        youtubeUrl: data.youtubeUrl ? sanitizeSafeUrl(data.youtubeUrl, '') : '',
        youtubePlacement: data.youtubePlacement === 'middle' ? 'middle' : 'end',
        translations,
      };
      const saved = await savePost(normalizedPost);
      revalidatePath('/', 'layout');
      return NextResponse.json({ success: true, type: 'post', result: saved });
    }

    if (type === 'video') {
      const cleanVideoId = String(data.videoId || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
      const fallbackThumb = cleanVideoId
        ? `https://img.youtube.com/vi/${cleanVideoId}/hqdefault.jpg`
        : '';
      const normalizedVideo = {
        ...data,
        ...(cleanVideoId ? { videoId: cleanVideoId } : {}),
        thumbnailUrl: sanitizeSafeUrl(data.thumbnailUrl, fallbackThumb),
        channelUrl: sanitizeSafeUrl(data.channelUrl, 'https://www.youtube.com/@thebaliyev'),
      };
      const saved = await saveVideo(normalizedVideo);
      revalidatePath('/', 'layout');
      return NextResponse.json({ success: true, type: 'video', result: saved });
    }

    if (type === 'project') {
      const normalizedProject = {
        ...data,
        slug: slugifyText(String(data.slug || data.title || '')) || `proj-${Date.now()}`,
        imageUrl: sanitizeSafeUrl(data.imageUrl, DEFAULT_PROJECT_IMAGE),
        liveUrl: sanitizeSafeUrl(data.liveUrl, ''),
        githubUrl: sanitizeSafeUrl(data.githubUrl, ''),
      };
      const saved = await saveProject(normalizedProject);
      revalidatePath('/', 'layout');
      return NextResponse.json({ success: true, type: 'project', result: saved });
    }

    return NextResponse.json({ error: 'Naməlum n8n əməliyyat növü' }, { status: 400 });
  } catch (error) {
    console.error('n8n Webhook Error:', error);
    return NextResponse.json({ error: 'Daxili emal xətası' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const apiKeyHeader = request.headers.get('x-n8n-api-key') || request.headers.get('authorization');
  const isAuth = verifyN8nWebhookKey(apiKeyHeader);

  return NextResponse.json({
    status: 'online',
    automation: 'n8n Webhook Integration Active',
    authenticated: isAuth,
    supportedTypes: ['post', 'video', 'project'],
    instructions: 'Send POST requests with header x-n8n-api-key or Authorization Bearer header matching N8N_API_KEY.',
  });
}
