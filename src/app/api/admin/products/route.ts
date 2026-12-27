import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getAdminSession, unauthorized, checkSameOrigin } from '@/lib/auth';
import { parseProductInput, formDataToRecord } from '@/lib/product-input';
import { uniqueProductSlug } from '@/lib/slug-server';
import { saveUpload, deleteUpload, MAX_IMAGES_PER_PRODUCT } from '@/lib/uploads';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) return unauthorized();

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').trim().slice(0, 100);
  const categoryId = (searchParams.get('categoryId') || '').trim();

  const where: Prisma.ProductWhereInput = {};
  if (categoryId) where.categoryId = categoryId;
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { slug: { contains: q } },
      { grade: { contains: q } },
      { dimensions: { contains: q } }
    ];
  }

  const products = await prisma.product.findMany({
    where,
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    include: {
      category: { select: { id: true, name: true, slug: true } },
      images: { orderBy: { sortOrder: 'asc' } }
    }
  });

  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return unauthorized();
  const originError = checkSameOrigin(req);
  if (originError) return originError;

  const contentType = req.headers.get('content-type') || '';
  if (!contentType.includes('multipart/form-data')) {
    return NextResponse.json({ error: 'Expected multipart/form-data.' }, { status: 415 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Could not read the submitted form.' }, { status: 400 });
  }

  const parsed = parseProductInput(formDataToRecord(form), { mode: 'create', full: true });
  if (!parsed.ok) {
    return NextResponse.json({ error: 'Please fix the highlighted fields.', errors: parsed.errors }, { status: 400 });
  }
  const data = parsed.data;

  const category = await prisma.category.findUnique({ where: { id: data.categoryId! }, select: { id: true } });
  if (!category) {
    return NextResponse.json(
      { error: 'Selected category does not exist.', errors: { categoryId: 'Selected category does not exist.' } },
      { status: 400 }
    );
  }

  const files = form.getAll('images').filter((v): v is File => typeof v !== 'string' && v.size > 0);
  if (files.length > MAX_IMAGES_PER_PRODUCT) {
    return NextResponse.json(
      { error: `You can upload up to ${MAX_IMAGES_PER_PRODUCT} images per product.` },
      { status: 400 }
    );
  }

  const saved: string[] = [];
  for (const file of files) {
    const result = await saveUpload(file);
    if (!result.ok) {
      await Promise.all(saved.map(deleteUpload));
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    saved.push(result.filename);
  }

  try {
    const slug = await uniqueProductSlug(data.slug || data.name || 'product');
    const product = await prisma.product.create({
      data: {
        name: data.name!,
        slug,
        categoryId: category.id,
        grade: data.grade ?? null,
        dimensions: data.dimensions ?? null,
        finish: data.finish ?? null,
        unit: data.unit ?? 'piece',
        indicativeRate: data.indicativeRate ?? null,
        showPrice: data.showPrice ?? true,
        stockStatus: data.stockStatus ?? 'IN_STOCK',
        description: data.description ?? null,
        technicalNotes: data.technicalNotes ?? null,
        isActive: data.isActive ?? true,
        isFeatured: data.isFeatured ?? false,
        sortOrder: data.sortOrder ?? 0,
        images: {
          create: saved.map((filename, index) => ({ filename, alt: data.name!, sortOrder: index }))
        }
      },
      include: { category: true, images: { orderBy: { sortOrder: 'asc' } } }
    });
    return NextResponse.json({ ok: true, product }, { status: 201 });
  } catch (err) {
    await Promise.all(saved.map(deleteUpload));
    console.error('Create product failed:', err);
    return NextResponse.json({ error: 'Could not save the product. Please try again.' }, { status: 500 });
  }
}
