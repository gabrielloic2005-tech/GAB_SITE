import type { Metadata } from 'next';
import Link from 'next/link';
import type { Prisma } from '@prisma/client';
import { ArrowRight, Search, X } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { isStockStatus, STOCK_META } from '@/lib/constants';
import { waLink } from '@/lib/text';
import { ProductCard } from '@/components/public/ProductCard';
import { ProductFilters } from '@/components/public/ProductFilters';
import { WhatsAppIcon } from '@/components/public/WhatsAppIcon';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Products — Cookware, Pressure Cookers, Utensils & Kitchen Appliances',
  description:
    'Browse our kitchenware catalog — stainless steel cookware, pressure cookers, utensils & storage, dining sets, small appliances and hotel & catering supplies. Filter by category, material, capacity and availability.'
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function pick(value: string | string[] | undefined): string {
  return typeof value === 'string' ? value.trim() : '';
}

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = pick(sp.q).slice(0, 100);
  const categorySlug = pick(sp.category).slice(0, 100);
  const grade = pick(sp.grade).slice(0, 100);
  const stockRaw = pick(sp.stock).toUpperCase();
  const stock = isStockStatus(stockRaw) ? stockRaw : '';

  const [settings, categories, gradeRows, activeCount] = await Promise.all([
    getSettings(),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { products: { where: { isActive: true } } } } }
    }),
    prisma.product.findMany({
      where: { isActive: true, grade: { not: null } },
      select: { grade: true },
      distinct: ['grade']
    }),
    prisma.product.count({ where: { isActive: true } })
  ]);

  const grades = Array.from(new Set(gradeRows.map((r) => (r.grade || '').trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b));

  const and: Prisma.ProductWhereInput[] = [];
  if (categorySlug) and.push({ category: { slug: categorySlug } });
  if (grade) and.push({ grade });
  if (stock) and.push({ stockStatus: stock });
  if (q) {
    and.push({
      OR: [
        { name: { contains: q } },
        { grade: { contains: q } },
        { dimensions: { contains: q } },
        { finish: { contains: q } },
        { description: { contains: q } },
        { technicalNotes: { contains: q } },
        { category: { name: { contains: q } } }
      ]
    });
  }
  const where: Prisma.ProductWhereInput = { isActive: true, ...(and.length ? { AND: and } : {}) };

  const products = await prisma.product.findMany({
    where,
    orderBy: [{ isFeatured: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'desc' }],
    include: {
      category: { select: { name: true, slug: true } },
      images: { orderBy: { sortOrder: 'asc' }, take: 1 }
    }
  });

  const activeCategory = categories.find((c) => c.slug === categorySlug) || null;

  /* Active filter chips — each links to the same page with that filter removed */
  const chips: { key: string; label: string; href: string }[] = [];
  const linkFor = (omit: string) => {
    const params = new URLSearchParams();
    if (q && omit !== 'q') params.set('q', q);
    if (categorySlug && omit !== 'category') params.set('category', categorySlug);
    if (grade && omit !== 'grade') params.set('grade', grade);
    if (stock && omit !== 'stock') params.set('stock', stock);
    const qs = params.toString();
    return qs ? `/products?${qs}` : '/products';
  };
  if (activeCategory) chips.push({ key: 'category', label: activeCategory.name, href: linkFor('category') });
  if (grade) chips.push({ key: 'grade', label: `Material: ${grade}`, href: linkFor('grade') });
  if (stock && isStockStatus(stock)) chips.push({ key: 'stock', label: `Availability: ${STOCK_META[stock].label}`, href: linkFor('stock') });
  if (q) chips.push({ key: 'q', label: `Search: “${q}”`, href: linkFor('q') });

  const waMessage = `Hello ${settings.companyName}, I am looking for ${[
    activeCategory ? activeCategory.name : 'kitchenware',
    grade ? `in ${grade}` : '',
    q ? `matching "${q}"` : ''
  ]
    .filter(Boolean)
    .join(' ')}. Could you confirm availability and price?`;

  return (
    <>
      {/* Page header */}
      <section className="relative overflow-hidden bg-ink-900 text-white">
        <div className="hero-grid-bg absolute inset-0" aria-hidden="true" />
        <div className="steel-sheen absolute inset-0" aria-hidden="true" />
        <div className="container-x relative py-10 lg:py-14">
          <nav className="flex items-center gap-2 text-xs text-steel-400" aria-label="Breadcrumb">
            <Link href="/" className="transition hover:text-amber-300">Home</Link>
            <span aria-hidden="true">/</span>
            <span className="text-steel-200">Products</span>
          </nav>
          <div className="mt-4 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="eyebrow text-amber-400">Product catalog</p>
              <h1 className="mt-2 font-display text-4xl font-semibold uppercase tracking-wide sm:text-5xl">
                Kitchenware catalog
              </h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-steel-300">
                Filter by kitchen category, material, availability or search by name and capacity. Every product is on our Kakkanad
                shelves or arranged on order — prices shown are indicative and confirmed on quotation.
              </p>
            </div>
            <p className="flex-none rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-steel-200">
              <span className="font-display text-2xl font-semibold text-amber-400">{activeCount}</span>{' '}
              active {activeCount === 1 ? 'product' : 'products'} across {categories.length} kitchen categories
            </p>
          </div>
        </div>
      </section>

      {/* Catalog */}
      <section className="bg-steel-50 py-10 lg:py-12">
        <div className="container-x grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <ProductFilters
              categories={categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug, count: c._count.products }))}
              grades={grades}
              current={{ q, category: activeCategory ? activeCategory.slug : '', grade, stock }}
            />
          </aside>

          <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-steel-600">
                Showing <strong className="text-ink-900">{products.length}</strong> of {activeCount} products
              </p>
              {chips.length > 0 && (
                <Link href="/products" className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 hover:text-amber-800">
                  Clear all filters <X className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>

            {chips.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {chips.map((chip) => (
                  <Link
                    key={chip.key}
                    href={chip.href}
                    scroll={false}
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 py-1 pl-3 pr-2 text-xs font-semibold text-amber-900 transition hover:border-amber-500"
                  >
                    {chip.label}
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            )}

            {products.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-steel-300 bg-white px-6 py-14 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-amber-100 text-amber-700">
                  <Search className="h-6 w-6" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-display text-2xl font-semibold uppercase tracking-wide text-ink-900">
                  No products match these filters
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-steel-600">
                  We stock more kitchenware than we list online. Clear the filters, or send us your list on WhatsApp and we&apos;ll
                  confirm availability today.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link href="/products" className="btn btn-dark btn-sm">
                    Clear filters
                  </Link>
                  <a href={waLink(settings.whatsapp, waMessage)} target="_blank" rel="noopener noreferrer" className="btn btn-wa btn-sm">
                    <WhatsAppIcon />
                    Ask on WhatsApp
                  </a>
                  <Link href="/contact#quote" className="btn btn-outline btn-sm">
                    Request a quote <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}

            <div className="mt-8 flex flex-col items-start justify-between gap-3 rounded-xl border border-steel-200 bg-white p-5 text-sm text-steel-600 sm:flex-row sm:items-center">
              <p>
                <span className="font-semibold text-ink-900">Need a kitchen item that&apos;s not listed?</span> Ask us — we source
                cookware and catering supplies on order.
              </p>
              <Link href="/contact#quote" className="btn btn-amber btn-sm flex-none">
                Send requirement <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
