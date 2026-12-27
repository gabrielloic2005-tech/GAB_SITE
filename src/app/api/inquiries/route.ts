import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { parseInquiry } from '@/lib/inquiries';
import { hitRateLimit } from '@/lib/rate-limit';
import { clientIp } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Public endpoint: stores a quote request / product enquiry with status NEW. */
export async function POST(req: Request) {
  const limit = hitRateLimit(`inquiry:${clientIp(req)}`, 12, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again in a few minutes or message us on WhatsApp.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = parseInquiry(body);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: 'Please correct the highlighted fields.', errors: parsed.errors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  let productId: string | null = null;
  let productName: string | null = null;

  if (data.productId) {
    const product = await prisma.product.findFirst({
      where: { id: data.productId, isActive: true },
      select: { id: true, name: true }
    });
    if (!product) {
      return NextResponse.json({ error: 'The selected product is no longer available.' }, { status: 400 });
    }
    productId = product.id;
    productName = product.name;
  }

  const inquiry = await prisma.inquiry.create({
    data: {
      name: data.name,
      company: data.company,
      phone: data.phone,
      email: data.email,
      city: data.city,
      productId,
      productName,
      grade: data.grade,
      dimensions: data.dimensions,
      quantity: data.quantity,
      message: data.message,
      source: data.source,
      status: 'NEW'
    },
    select: { id: true }
  });

  return NextResponse.json({ ok: true, id: inquiry.id }, { status: 201 });
}
