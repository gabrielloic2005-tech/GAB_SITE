import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession, unauthorized, checkSameOrigin } from '@/lib/auth';
import { uniqueCategorySlug } from '@/lib/slug-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function listCategories() {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { products: true } } }
  });
  return categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    sortOrder: c.sortOrder,
    isActive: c.isActive,
    productCount: c._count.products,
    updatedAt: c.updatedAt
  }));
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) return unauthorized();
  return NextResponse.json({ categories: await listCategories() });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return unauthorized();
  const originError = checkSameOrigin(req);
  if (originError) return originError;

  let body: { name?: unknown; description?: unknown };
  try {
    body = (await req.json()) as { name?: unknown; description?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim().replace(/\s{2,}/g, ' ').slice(0, 80) : '';
  const description = typeof body.description === 'string' ? body.description.trim().slice(0, 300) : '';

  if (name.length < 2) {
    return NextResponse.json(
      { error: 'Category name is required.', errors: { name: 'Enter a category name (at least 2 characters).' } },
      { status: 400 }
    );
  }

  const existing = await prisma.category.findMany({ select: { name: true } });
  if (existing.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
    return NextResponse.json(
      { error: 'A category with this name already exists.', errors: { name: 'A category with this name already exists.' } },
      { status: 409 }
    );
  }

  const max = await prisma.category.aggregate({ _max: { sortOrder: true } });
  const slug = await uniqueCategorySlug(name);
  const created = await prisma.category.create({
    data: { name, slug, description: description || null, sortOrder: (max._max.sortOrder ?? 0) + 1, isActive: true }
  });

  return NextResponse.json(
    {
      ok: true,
      category: {
        id: created.id,
        name: created.name,
        slug: created.slug,
        description: created.description,
        sortOrder: created.sortOrder,
        isActive: created.isActive,
        productCount: 0,
        updatedAt: created.updatedAt
      }
    },
    { status: 201 }
  );
}
