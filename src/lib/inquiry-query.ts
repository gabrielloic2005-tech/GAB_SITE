import type { Prisma } from '@prisma/client';
import { isInquiryStatus } from './constants';

/** Shared filter builder for the admin inquiry list and CSV export. */
export function buildInquiryWhere(status: string | null, q: string): Prisma.InquiryWhereInput {
  const where: Prisma.InquiryWhereInput = {};
  if (status && isInquiryStatus(status)) where.status = status;
  const query = q.trim().slice(0, 100);
  if (query) {
    const or: Prisma.InquiryWhereInput[] = [
      { name: { contains: query } },
      { phone: { contains: query } },
      { company: { contains: query } }
    ];
    const digits = query.replace(/\D/g, '');
    if (digits.length >= 3 && digits !== query) or.push({ phone: { contains: digits } });
    where.OR = or;
  }
  return where;
}
