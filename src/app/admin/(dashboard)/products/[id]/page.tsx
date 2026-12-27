import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { toProductDTO } from '@/lib/admin-types';
import { ProductForm } from '@/components/admin/ProductForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Edit product'
};

export default async function AdminEditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: 'asc' } }
      }
    }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: { id: true, name: true, slug: true }
    })
  ]);

  if (!product) notFound();

  return <ProductForm mode="edit" categories={categories} product={toProductDTO(product)} />;
}
