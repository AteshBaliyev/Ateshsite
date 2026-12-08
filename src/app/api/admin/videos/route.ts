import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { verifyAdminSession } from '@/lib/auth';
import { getAllVideos, saveVideo, deleteVideo } from '@/lib/db';
import { sanitizeSafeUrl } from '@/lib/security';

export async function GET() {
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ error: 'İcazə verilmədi' }, { status: 401 });
  }

  const videos = await getAllVideos();
  return NextResponse.json(videos);
}

export async function POST(request: Request) {
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ error: 'İcazə verilmədi' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, videoId, title, channelName, description, viewsDisplay, thumbnailUrl, publishedDate } = body;

    if (!videoId || !title) {
      return NextResponse.json({ error: 'Video ID və Başlıq mütləqdir' }, { status: 400 });
    }

    const cleanVideoId = String(videoId).trim().replace(/[^a-zA-Z0-9_-]/g, '');
    if (!cleanVideoId) {
      return NextResponse.json({ error: 'Yanlış Video ID formatı' }, { status: 400 });
    }

    const channel =
      channelName === 'The Systemic Mind'
        ? 'The Systemic Mind'
        : channelName === 'AzMoney'
          ? 'AzMoney'
          : '@thebaliyev';
    const channelUrl =
      channel === 'The Systemic Mind'
        ? 'https://www.youtube.com/@TheSystemicMind'
        : channel === 'AzMoney'
          ? 'https://www.youtube.com/@AzMoney'
          : 'https://www.youtube.com/@thebaliyev';

    const fallbackThumb = `https://img.youtube.com/vi/${cleanVideoId}/hqdefault.jpg`;

    const saved = await saveVideo({
      id,
      videoId: cleanVideoId,
      title,
      channelName: channel,
      channelUrl,
      thumbnailUrl: sanitizeSafeUrl(thumbnailUrl, fallbackThumb),
      description: description || '',
      viewsDisplay: viewsDisplay || '1K+ baxış',
      publishedDate: publishedDate || '2026',
      orderIndex: 0,
    });

    revalidatePath('/', 'layout');
    return NextResponse.json({ success: true, video: saved });
  } catch (err) {
    console.error('Video save error:', err);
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
    const deleted = await deleteVideo(id);
    revalidatePath('/', 'layout');
    return NextResponse.json({ success: deleted });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Silinmə zamanı xəta baş verdi' },
      { status: 500 }
    );
  }
}
