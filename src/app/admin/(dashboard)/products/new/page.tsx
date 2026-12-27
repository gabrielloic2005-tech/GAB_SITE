import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Layers } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { ProductForm } from '@/components/admin/ProductForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Add product'
};

export default async function AdminNewProductPage() {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    select: { id: true, name: true }
  });

  if (categories.length === 0) {
    return (
      <div className="card-industrial mx-auto max-w-lg p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-amber-100 text-amber-700">
          <Layers className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold uppercase tracking-wide text-ink-900">Create a category first</h1>
        <p className="mt-2 text-sm leading-relaxed text-steel-600">
          Every product belongs to a kitchen category. Add at least one category, then come back to create your product.
        </p>
        <Link href="/admin/categories" className="btn btn-amber mt-5">
          Go to categories <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return <ProductForm mode="create" categories={categories} />;
}
