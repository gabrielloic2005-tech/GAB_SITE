import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { toCategoryDTO } from '@/lib/admin-types';
import { CategoriesManager } from '@/components/admin/CategoriesManager';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Categories'
};

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { products: true } } }
  });

  return <CategoriesManager initialCategories={categories.map(toCategoryDTO)} />;
}
