import { NextResponse } from 'next/server';
import { ALLOWED_IMAGE_MIME_TYPES, getFirestoreMediaById } from '@/lib/storage';

export const dynamic = 'force-dynamic';

const SAFE_MEDIA_ID_PATTERN = /^[a-zA-Z0-9_-]{3,120}$/;

function sanitizeHeaderFilename(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9._-]/g, '-');
  return cleaned || 'image.jpg';
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id || !SAFE_MEDIA_ID_PATTERN.test(id)) {
      return NextResponse.json({ error: 'Yanlış media ID formatı' }, { status: 400 });
    }

    const media = await getFirestoreMediaById(id);
    if (!media) {
      return NextResponse.json({ error: 'Şəkil tapılmadı' }, { status: 404 });
    }

    const isAllowedMime = ALLOWED_IMAGE_MIME_TYPES.includes(
      media.contentType as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    );
    if (!isAllowedMime) {
      return NextResponse.json({ error: 'İcazəsiz fayl formatı' }, { status: 415 });
    }

    const safeFileName = sanitizeHeaderFilename(media.name);

    return new NextResponse(new Uint8Array(media.buffer), {
      status: 200,
      headers: {
        'Content-Type': media.contentType,
        'Content-Length': String(media.buffer.byteLength),
        'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
        'Content-Disposition': `inline; filename="${safeFileName}"`,
      },
    });
  } catch (error) {
    console.error('Firestore media delivery error:', error);
    return NextResponse.json({ error: 'Şəkil yüklənə bilmədi' }, { status: 500 });
  }
}
