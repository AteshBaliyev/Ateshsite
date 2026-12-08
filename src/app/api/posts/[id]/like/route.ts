import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { togglePostLike } from '@/lib/db';
import { checkRateLimit, getClientIp } from '@/lib/security';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`like:${ip}`, 20, 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Çox sürətli sorğu göndərildi' },
        { status: 429 }
      );
    }

    const { id } = await params;
    if (!id || id.length > 120) {
      return NextResponse.json({ error: 'Post ID tələb olunur' }, { status: 400 });
    }

    let action: 'like' | 'unlike' = 'like';
    try {
      const body = (await request.json()) as { action?: string };
      if (body?.action === 'unlike') {
        action = 'unlike';
      }
    } catch {
      // Empty body defaults to 'like'
    }

    const result = await togglePostLike(id, action === 'unlike' ? -1 : 1);
    revalidatePath('/');
    revalidatePath('/bloq');
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    console.error('Like toggle error:', err);
    return NextResponse.json({ error: 'Bəyənmə qeydə alına bilmədi' }, { status: 500 });
  }
}
