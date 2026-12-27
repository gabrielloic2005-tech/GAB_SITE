import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession, unauthorized, checkSameOrigin } from '@/lib/auth';
import { isInquiryStatus } from '@/lib/constants';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorized();
  const { id } = await params;

  const inquiry = await prisma.inquiry.findUnique({
    where: { id },
    include: { product: { select: { id: true, name: true, slug: true, isActive: true } } }
  });
  if (!inquiry) return NextResponse.json({ error: 'Inquiry not found.' }, { status: 404 });
  return NextResponse.json({ inquiry });
}

export async function PATCH(req: Request, { params }: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorized();
  const originError = checkSameOrigin(req);
  if (originError) return originError;

  const { id } = await params;
  const existing = await prisma.inquiry.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return NextResponse.json({ error: 'Inquiry not found.' }, { status: 404 });

  let body: { status?: unknown; adminNotes?: unknown };
  try {
    body = (await req.json()) as { status?: unknown; adminNotes?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const data: { status?: string; adminNotes?: string | null } = {};

  if (body.status !== undefined) {
    if (!isInquiryStatus(body.status)) {
      return NextResponse.json({ error: 'Invalid inquiry status.' }, { status: 400 });
    }
    data.status = body.status;
  }
  if (body.adminNotes !== undefined) {
    if (body.adminNotes !== null && typeof body.adminNotes !== 'string') {
      return NextResponse.json({ error: 'Admin notes must be text.' }, { status: 400 });
    }
    data.adminNotes = typeof body.adminNotes === 'string' ? body.adminNotes.trim().slice(0, 4000) || null : null;
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'Nothing to update.' }, { status: 400 });
  }

  const inquiry = await prisma.inquiry.update({
    where: { id },
    data,
    include: { product: { select: { id: true, name: true, slug: true, isActive: true } } }
  });

  return NextResponse.json({ ok: true, inquiry });
}
