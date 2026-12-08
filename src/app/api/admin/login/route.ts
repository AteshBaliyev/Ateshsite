import { NextResponse } from 'next/server';
import { verifyAdminCredentials, createAdminSession } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/security';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`admin-login:${ip}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Çox sayda uğursuz cəhd. ${limit.retryAfterSeconds} saniyə sonra yenidən yoxlayın.` },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
      );
    }

    const body = await request.json();
    const { username, password } = body;

    if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
      return NextResponse.json(
        { error: 'İstifadəçi adı və şifrə daxil edilməlidir' },
        { status: 400 }
      );
    }

    const isValid = await verifyAdminCredentials(username, password);

    if (!isValid) {
      return NextResponse.json(
        { error: 'Daxil edilmiş admin məlumatları yanlışdır' },
        { status: 401 }
      );
    }

    await createAdminSession(username);

    return NextResponse.json({
      success: true,
      message: 'Uğurla daxil olundu',
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Sistemdə xəta baş verdi' },
      { status: 500 }
    );
  }
}
