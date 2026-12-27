import { prisma } from '@/lib/prisma';
import { getAdminSession, unauthorized } from '@/lib/auth';
import { formatIST, istDayStamp } from '@/lib/format';
import { INQUIRY_STATUS_META, SOURCE_LABELS, isInquiryStatus } from '@/lib/constants';
import { buildInquiryWhere } from '@/lib/inquiry-query';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function csvCell(value: unknown): string {
  const text = value === null || value === undefined ? '' : String(value).replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
  return `"${text.replace(/"/g, '""')}"`;
}

/** GET /api/admin/inquiries/export?status=&q= → CSV download of the filtered inquiries. */
export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) return unauthorized();

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') || '';
  const q = searchParams.get('q') || '';
  const where = buildInquiryWhere(status, q);

  const inquiries = await prisma.inquiry.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { product: { select: { name: true, slug: true } } }
  });

  const header = [
    'Inquiry ID',
    'Received (IST)',
    'Status',
    'Name',
    'Company',
    'Phone',
    'Email',
    'City',
    'Product',
    'Material / specification',
    'Size / capacity',
    'Quantity',
    'Requirement',
    'Source',
    'Admin Notes'
  ];

  const rows = inquiries.map((inq) => {
    const statusLabel = isInquiryStatus(inq.status) ? INQUIRY_STATUS_META[inq.status].label : inq.status;
    return [
      inq.id,
      formatIST(inq.createdAt),
      statusLabel,
      inq.name,
      inq.company || '',
      inq.phone,
      inq.email || '',
      inq.city || '',
      inq.product ? inq.product.name : inq.productName || '',
      inq.grade || '',
      inq.dimensions || '',
      inq.quantity || '',
      inq.message || '',
      SOURCE_LABELS[inq.source] || inq.source,
      inq.adminNotes || ''
    ]
      .map(csvCell)
      .join(',');
  });

  const csv = '\uFEFF' + [header.map(csvCell).join(','), ...rows].join('\r\n') + '\r\n';
  const filename = `nps-metals-inquiries-${istDayStamp()}.csv`;

  return new Response(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store'
    }
  });
}
