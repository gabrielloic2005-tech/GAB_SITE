import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { toProductDTO } from '@/lib/admin-types';
import { ProductsManager } from '@/components/admin/ProductsManager';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Products'
};

export default async function AdminProductsPage({
  searchParams
}: {
  searchParams: Promise<{ stock?: string | string[] }>;
}) {
  const sp = await searchParams;
  const initialStock = typeof sp.stock === 'string' ? sp.stock : '';

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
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

  return (
    <ProductsManager
      initialProducts={products.map(toProductDTO)}
      categories={categories}
      initialStock={initialStock}
    />
  );
}
