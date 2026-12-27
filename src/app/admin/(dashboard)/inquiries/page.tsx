import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { INQUIRY_STATUSES, isInquiryStatus } from '@/lib/constants';
import { buildInquiryWhere } from '@/lib/inquiry-query';
import { toInquiryDTO } from '@/lib/admin-types';
import { InquiriesManager } from '@/components/admin/InquiriesManager';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Inquiries'
};

export default async function AdminInquiriesPage({
  searchParams
}: {
  searchParams: Promise<{ status?: string | string[]; q?: string | string[]; open?: string | string[] }>;
}) {
  const sp = await searchParams;
  const statusRaw = typeof sp.status === 'string' ? sp.status.toUpperCase() : '';
  const status = isInquiryStatus(statusRaw) ? statusRaw : '';
  const q = typeof sp.q === 'string' ? sp.q.slice(0, 100) : '';
  const openId = typeof sp.open === 'string' ? sp.open.slice(0, 60) : '';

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

  return (
    <InquiriesManager
      initialInquiries={inquiries.map(toInquiryDTO)}
      initialCounts={counts}
      initialStatus={status}
      initialQuery={q}
      openId={openId}
    />
  );
}
