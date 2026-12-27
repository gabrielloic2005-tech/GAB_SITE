import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession, unauthorized, checkSameOrigin } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Persist a new display order for categories. Body: { ids: string[] } in the desired order. */
export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return unauthorized();
  const originError = checkSameOrigin(req);
  if (originError) return originError;

  let body: { ids?: unknown };
  try {
    body = (await req.json()) as { ids?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const ids = Array.isArray(body.ids) ? body.ids.filter((v): v is string => typeof v === 'string' && v.length > 0) : [];
  if (ids.length === 0) return NextResponse.json({ error: 'No category order provided.' }, { status: 400 });

  const existing = await prisma.category.findMany({ select: { id: true } });
  const known = new Set(existing.map((c) => c.id));
  if (ids.length !== existing.length || ids.some((id) => !known.has(id)) || new Set(ids).size !== ids.length) {
    return NextResponse.json({ error: 'The category list changed. Refresh the page and try again.' }, { status: 409 });
  }

  await prisma.$transaction(ids.map((id, index) => prisma.category.update({ where: { id }, data: { sortOrder: index + 1 } })));
  return NextResponse.json({ ok: true });
}
