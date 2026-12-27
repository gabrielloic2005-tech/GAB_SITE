import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPassword } from '@/lib/password';
import { createSessionToken, SESSION_COOKIE, SESSION_TTL_SECONDS } from '@/lib/session';
import {
  checkLoginAllowed,
  recordLoginFailure,
  resetLoginFailures,
  LOGIN_MAX_FAILURES
} from '@/lib/rate-limit';
import { checkSameOrigin, clientIp } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const originError = checkSameOrigin(req);
  if (originError) return originError;

  let body: { email?: unknown; password?: unknown };
  try {
    body = (await req.json()) as { email?: unknown; password?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
  }

  const key = `login:${clientIp(req)}`;
  const gate = checkLoginAllowed(key);
  if (!gate.allowed) {
    const mins = Math.ceil(gate.retryAfterSeconds / 60);
    return NextResponse.json(
      {
        error: `Too many failed attempts. Please try again in ${mins} minute${mins === 1 ? '' : 's'}.`,
        retryAfterSeconds: gate.retryAfterSeconds
      },
      { status: 429, headers: { 'Retry-After': String(gate.retryAfterSeconds) } }
    );
  }

  const user = await prisma.adminUser.findUnique({ where: { email } });
  const valid = user ? verifyPassword(password, user.passwordHash) : false;

  if (!user || !valid) {
    const result = recordLoginFailure(key);
    if (result.locked) {
      const mins = Math.ceil(result.retryAfterSeconds / 60);
      return NextResponse.json(
        {
          error: `Too many failed attempts. Login locked for ${mins} minute${mins === 1 ? '' : 's'}.`,
          retryAfterSeconds: result.retryAfterSeconds
        },
        { status: 429, headers: { 'Retry-After': String(result.retryAfterSeconds) } }
      );
    }
    const remaining = Math.max(0, LOGIN_MAX_FAILURES - result.failures);
    return NextResponse.json(
      {
        error: `Invalid email or password. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining before a temporary lock.`
      },
      { status: 401 }
    );
  }

  resetLoginFailures(key);

  let token: string;
  try {
    token = await createSessionToken({ id: user.id, email: user.email });
  } catch {
    return NextResponse.json({ error: 'Server session is not configured correctly.' }, { status: 500 });
  }

  const res = NextResponse.json({ ok: true, email: user.email });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS
  });
  return res;
}
