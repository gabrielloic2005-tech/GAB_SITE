import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySessionToken, type SessionPayload } from './session';

/** Read and verify the admin session from cookies (server components & route handlers). */
export async function getAdminSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

export function unauthorized(): NextResponse {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

export function clientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim() || 'unknown';
  return req.headers.get('x-real-ip') || 'local';
}

/**
 * Lightweight CSRF hardening for cookie-authenticated mutating admin requests:
 * when a browser sends an Origin header it must match the host serving the app.
 */
export function checkSameOrigin(req: Request): NextResponse | null {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return null;
  const origin = req.headers.get('origin');
  if (!origin) return null;
  try {
    const originHost = new URL(origin).host;
    const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
    if (!host || originHost !== host) {
      return NextResponse.json({ error: 'Cross-origin request blocked.' }, { status: 403 });
    }
  } catch {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  return null;
}
