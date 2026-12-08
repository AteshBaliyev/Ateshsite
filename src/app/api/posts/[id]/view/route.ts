import { NextResponse } from 'next/server';
import { incrementPostRealView } from '@/lib/db';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(_request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: 'Post ID tələb olunur' }, { status: 400 });
    }

    const realViews = await incrementPostRealView(id);
    return NextResponse.json({ success: true, realViews });
  } catch (err) {
    console.error('View tracking error:', err);
    return NextResponse.json({ error: 'Baxış qeydə alına bilmədi' }, { status: 500 });
  }
}
