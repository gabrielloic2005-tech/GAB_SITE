import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getAdminSession, unauthorized, checkSameOrigin } from '@/lib/auth';
import { parseProductInput, formDataToRecord } from '@/lib/product-input';
import { uniqueProductSlug } from '@/lib/slug-server';
import { saveUpload, deleteUpload, MAX_IMAGES_PER_PRODUCT } from '@/lib/uploads';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ id: string }> };

const productInclude = {
  category: true,
  images: { orderBy: { sortOrder: 'asc' as const } }
};

export async function GET(_req: Request, { params }: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorized();
  const { id } = await params;

  const product = await prisma.product.findUnique({ where: { id }, include: productInclude });
  if (!product) return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  return NextResponse.json({ product });
}

/**
 * Update a product.
 *  - application/json: partial update of plain fields (used for inline toggles)
 *  - multipart/form-data: full edit form, with optional new `images` and `removeImageIds`
 */
export async function PATCH(req: Request, { params }: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorized();
  const originError = checkSameOrigin(req);
  if (originError) return originError;

  const { id } = await params;
  const existing = await prisma.product.findUnique({
    where: { id },
    include: { images: { orderBy: { sortOrder: 'asc' } } }
  });
  if (!existing) return NextResponse.json({ error: 'Product not found.' }, { status: 404 });

  const contentType = req.headers.get('content-type') || '';
  let parsed: ReturnType<typeof parseProductInput>;
  let newFiles: File[] = [];
  let removeIds: string[] = [];

  if (contentType.includes('application/json')) {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }
    parsed = parseProductInput(body as Record<string, unknown>, { mode: 'update', full: false });
  } else if (contentType.includes('multipart/form-data')) {
    let form: FormData;
    try {
      form = await req.formData();
    } catch {
      return NextResponse.json({ error: 'Could not read the submitted form.' }, { status: 400 });
    }
    parsed = parseProductInput(formDataToRecord(form), { mode: 'update', full: true });
    newFiles = form.getAll('images').filter((v): v is File => typeof v !== 'string' && v.size > 0);
    removeIds = form.getAll('removeImageIds').map(String).filter(Boolean);
  } else {
    return NextResponse.json({ error: 'Unsupported content type.' }, { status: 415 });
  }

  if (!parsed.ok) {
    return NextResponse.json({ error: 'Please fix the highlighted fields.', errors: parsed.errors }, { status: 400 });
  }
  const data = parsed.data;

  if (data.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: data.categoryId }, select: { id: true } });
    if (!category) {
      return NextResponse.json(
        { error: 'Selected category does not exist.', errors: { categoryId: 'Selected category does not exist.' } },
        { status: 400 }
      );
    }
  }

  const removeSet = new Set(existing.images.filter((img) => removeIds.includes(img.id)).map((img) => img.id));
  const remainingCount = existing.images.length - removeSet.size;
  if (remainingCount + newFiles.length > MAX_IMAGES_PER_PRODUCT) {
    return NextResponse.json(
      { error: `A product can have at most ${MAX_IMAGES_PER_PRODUCT} images. Remove some before adding more.` },
      { status: 400 }
    );
  }

  let nextSlug: string | undefined;
  if (data.slug && data.slug !== existing.slug) {
    nextSlug = await uniqueProductSlug(data.slug, existing.id);
  }

  const saved: string[] = [];
  for (const file of newFiles) {
    const result = await saveUpload(file);
    if (!result.ok) {
      await Promise.all(saved.map(deleteUpload));
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    saved.push(result.filename);
  }

  const updateData: Prisma.ProductUpdateInput = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (nextSlug) updateData.slug = nextSlug;
  if (data.categoryId !== undefined) updateData.category = { connect: { id: data.categoryId } };
  if (data.grade !== undefined) updateData.grade = data.grade;
  if (data.dimensions !== undefined) updateData.dimensions = data.dimensions;
  if (data.finish !== undefined) updateData.finish = data.finish;
  if (data.unit !== undefined) updateData.unit = data.unit;
  if (data.indicativeRate !== undefined) updateData.indicativeRate = data.indicativeRate;
  if (data.showPrice !== undefined) updateData.showPrice = data.showPrice;
  if (data.stockStatus !== undefined) updateData.stockStatus = data.stockStatus;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.technicalNotes !== undefined) updateData.technicalNotes = data.technicalNotes;
  if (data.isActive !== undefined) updateData.isActive = data.isActive;
  if (data.isFeatured !== undefined) updateData.isFeatured = data.isFeatured;
  if (data.sortOrder !== undefined) updateData.sortOrder = data.sortOrder;
  if (removeSet.size > 0) updateData.images = { deleteMany: { id: { in: Array.from(removeSet) } } };

  const maxSort = existing.images.reduce((max, img) => Math.max(max, img.sortOrder), -1);

  try {
    await prisma.$transaction(async (tx) => {
      await tx.product.update({ where: { id }, data: updateData });
      for (let i = 0; i < saved.length; i++) {
        await tx.productImage.create({
          data: {
            productId: id,
            filename: saved[i],
            alt: data.name ?? existing.name,
            sortOrder: maxSort + 1 + i
          }
        });
      }
    });
  } catch (err) {
    await Promise.all(saved.map(deleteUpload));
    console.error('Update product failed:', err);
    return NextResponse.json({ error: 'Could not update the product. Please try again.' }, { status: 500 });
  }

  // Clean up files that were removed from this product and are not used anywhere else.
  for (const img of existing.images) {
    if (!removeSet.has(img.id)) continue;
    const refs = await prisma.productImage.count({ where: { filename: img.filename } });
    if (refs === 0) await deleteUpload(img.filename);
  }

  const product = await prisma.product.findUnique({ where: { id }, include: productInclude });
  return NextResponse.json({ ok: true, product });
}

export async function DELETE(req: Request, { params }: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorized();
  const originError = checkSameOrigin(req);
  if (originError) return originError;

  const { id } = await params;
  const existing = await prisma.product.findUnique({
    where: { id },
    include: { images: { select: { filename: true } } }
  });
  if (!existing) return NextResponse.json({ error: 'Product not found.' }, { status: 404 });

  try {
    await prisma.product.delete({ where: { id } });
  } catch (err) {
    console.error('Delete product failed:', err);
    return NextResponse.json({ error: 'Could not delete the product. Please try again.' }, { status: 500 });
  }

  // Remove image files that are no longer referenced (inquiries keep their productName snapshot).
  for (const img of existing.images) {
    const refs = await prisma.productImage.count({ where: { filename: img.filename } });
    if (refs === 0) await deleteUpload(img.filename);
  }

  return NextResponse.json({ ok: true });
}
