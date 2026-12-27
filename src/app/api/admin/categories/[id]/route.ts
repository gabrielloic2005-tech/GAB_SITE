import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession, unauthorized, checkSameOrigin } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorized();
  const originError = checkSameOrigin(req);
  if (originError) return originError;

  const { id } = await params;
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: 'Category not found.' }, { status: 404 });

  let body: { name?: unknown; description?: unknown; isActive?: unknown };
  try {
    body = (await req.json()) as { name?: unknown; description?: unknown; isActive?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const data: { name?: string; description?: string | null; isActive?: boolean } = {};

  if (body.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.trim().replace(/\s{2,}/g, ' ').slice(0, 80) : '';
    if (name.length < 2) {
      return NextResponse.json(
        { error: 'Category name is required.', errors: { name: 'Enter a category name (at least 2 characters).' } },
        { status: 400 }
      );
    }
    const others = await prisma.category.findMany({ where: { NOT: { id } }, select: { name: true } });
    if (others.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      return NextResponse.json(
        { error: 'Another category already uses this name.', errors: { name: 'Another category already uses this name.' } },
        { status: 409 }
      );
    }
    data.name = name;
  }

  if (body.description !== undefined) {
    data.description = typeof body.description === 'string' ? body.description.trim().slice(0, 300) || null : null;
  }
  if (body.isActive !== undefined) data.isActive = Boolean(body.isActive);

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'Nothing to update.' }, { status: 400 });
  }

  const updated = await prisma.category.update({
    where: { id },
    data,
    include: { _count: { select: { products: true } } }
  });

  return NextResponse.json({
    ok: true,
    category: {
      id: updated.id,
      name: updated.name,
      slug: updated.slug,
      description: updated.description,
      sortOrder: updated.sortOrder,
      isActive: updated.isActive,
      productCount: updated._count.products,
      updatedAt: updated.updatedAt
    }
  });
}

export async function DELETE(req: Request, { params }: RouteContext) {
  const session = await getAdminSession();
  if (!session) return unauthorized();
  const originError = checkSameOrigin(req);
  if (originError) return originError;

  const { id } = await params;
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: 'Category not found.' }, { status: 404 });

  const totalCategories = await prisma.category.count();
  if (totalCategories <= 1) {
    return NextResponse.json(
      { error: 'At least one category is required. Create another category before deleting this one.' },
      { status: 400 }
    );
  }

  const productCount = await prisma.product.count({ where: { categoryId: id } });
  const reassignTo = (new URL(req.url).searchParams.get('reassignTo') || '').trim();

  if (productCount > 0) {
    if (!reassignTo) {
      return NextResponse.json(
        {
          error: `This category still has ${productCount} product${productCount === 1 ? '' : 's'}. Choose another category to move them to before deleting.`,
          code: 'CATEGORY_HAS_PRODUCTS',
          productCount
        },
        { status: 409 }
      );
    }
    if (reassignTo === id) {
      return NextResponse.json({ error: 'Choose a different category to move the products to.' }, { status: 400 });
    }
    const target = await prisma.category.findUnique({ where: { id: reassignTo }, select: { id: true } });
    if (!target) {
      return NextResponse.json({ error: 'The selected destination category no longer exists.' }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.product.updateMany({ where: { categoryId: id }, data: { categoryId: reassignTo } }),
      prisma.category.delete({ where: { id } })
    ]);

    return NextResponse.json({ ok: true, reassigned: productCount });
  }

  await prisma.category.delete({ where: { id } });
  return NextResponse.json({ ok: true, reassigned: 0 });
}
