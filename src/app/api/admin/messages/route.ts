import { NextResponse } from 'next/server';
import { verifyAdminSession } from '@/lib/auth';
import { deleteContactMessage, getContactMessages } from '@/lib/db';

export async function GET() {
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ error: 'İcazə verilmədi' }, { status: 401 });
  }

  const messages = await getContactMessages();
  return NextResponse.json(messages);
}

export async function DELETE(request: Request) {
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ error: 'İcazə verilmədi' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'ID qeyd edilməyib' }, { status: 400 });
    }
    const deleted = await deleteContactMessage(id);
    return NextResponse.json({ success: deleted });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Silinmə zamanı xəta baş verdi';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
