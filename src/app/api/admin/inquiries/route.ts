import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession, unauthorized } from '@/lib/auth';
import { INQUIRY_STATUSES } from '@/lib/constants';
import { buildInquiryWhere } from '@/lib/inquiry-query';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) return unauthorized();

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') || '';
  const q = searchParams.get('q') || '';
  const where = buildInquiryWhere(status, q);

  const [inquiries, grouped] = await Promise.all([
    prisma.inquiry.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 300,
      include: { product: { select: { id: true, name: true, slug: true } } }
    }),
    prisma.inquiry.groupBy({ by: ['status'], _count: { _all: true } })
  ]);

  const counts: Record<string, number> = { ALL: 0 };
  for (const s of INQUIRY_STATUSES) counts[s] = 0;
  for (const row of grouped) {
    counts[row.status] = row._count._all;
    counts.ALL += row._count._all;
  }

  return NextResponse.json({ inquiries, counts });
}
