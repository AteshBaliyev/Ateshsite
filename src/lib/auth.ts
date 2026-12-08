import crypto from 'crypto';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { safeCompare } from '@/lib/security';

const COOKIE_NAME = 'atesh_admin_token';

function getJwtSecretKey(): Uint8Array {
  const configuredSecret = process.env.JWT_SECRET || process.env.ADMIN_JWT_SECRET;
  if (configuredSecret && configuredSecret.length >= 16) {
    return new TextEncoder().encode(configuredSecret);
  }

  // Derive a server-only secret from environment credentials instead of a static public literal
  const envPassword = process.env.ADMIN_PASSWORD;
  if (!envPassword) {
    throw new Error('Server JWT_SECRET və ya ADMIN_PASSWORD təyin edilməyib.');
  }

  const derived = crypto
    .createHmac('sha256', envPassword)
    .update(`${process.env.ADMIN_USERNAME || 'admin'}:atesh-session-v1`)
    .digest('hex');

  return new TextEncoder().encode(derived);
}

/**
 * Verifies admin credentials from server environment variables using constant-time comparison.
 */
export async function verifyAdminCredentials(username: string, password: string): Promise<boolean> {
  const envUsername = process.env.ADMIN_USERNAME;
  const envPassword = process.env.ADMIN_PASSWORD;

  if (!envUsername || !envPassword) {
    console.error('XƏTA: .env faylında ADMIN_USERNAME və ya ADMIN_PASSWORD təyin edilməyib!');
    return false;
  }

  return safeCompare(username, envUsername) && safeCompare(password, envPassword);
}

export async function createAdminSession(username: string): Promise<string> {
  const token = await new SignJWT({ username, role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(getJwtSecretKey());

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24, // 24 hours
  });

  return token;
}

export async function verifyAdminSession(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) return false;

    const { payload } = await jwtVerify(token, getJwtSecretKey());
    return payload.role === 'admin';
  } catch {
    return false;
  }
}

export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

/**
 * Constant-time verification for n8n webhook authentication header.
 */
export function verifyN8nWebhookKey(apiKeyHeader: string | null): boolean {
  const configuredKey = process.env.N8N_API_KEY || process.env.N8N_WEBHOOK_SECRET;
  if (!configuredKey || !apiKeyHeader) return false;

  return (
    safeCompare(apiKeyHeader, configuredKey) ||
    safeCompare(apiKeyHeader, `Bearer ${configuredKey}`)
  );
}
