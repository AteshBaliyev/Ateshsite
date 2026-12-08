import { NextResponse } from 'next/server';
import { saveContactMessage } from '@/lib/db';
import { checkRateLimit, getClientIp } from '@/lib/security';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Çox sayda sorğu göndərildi. ${limit.retryAfterSeconds} saniyə gözləyin.` },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
      );
    }

    const body = await request.json();
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const contactInfo = typeof body?.contactInfo === 'string' ? body.contactInfo.trim() : '';
    const subject = typeof body?.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';

    if (!name || !contactInfo || !message) {
      return NextResponse.json(
        { error: 'Zəhmət olmasa bütün tələb olunan xanaları doldurun' },
        { status: 400 }
      );
    }

    if (name.length > 120 || contactInfo.length > 200 || subject.length > 200 || message.length > 4000) {
      return NextResponse.json(
        { error: 'Daxil edilən məlumat icazə verilən simvol limitini aşır' },
        { status: 400 }
      );
    }

    const saved = await saveContactMessage({
      name,
      contactInfo,
      subject,
      message,
    });

    return NextResponse.json({ success: true, message: 'Mesaj qeydə alındı', id: saved.id });
  } catch (err) {
    console.error('Contact submit error:', err);
    return NextResponse.json({ error: 'Xəta baş verdi' }, { status: 500 });
  }
}
