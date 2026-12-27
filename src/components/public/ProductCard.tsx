import Link from 'next/link';
import { ArrowRight, Ruler } from 'lucide-react';
import { formatINR } from '@/lib/format';
import { UNIT_RATE_SUFFIX } from '@/lib/constants';
import { ProductArt } from './ProductArt';
import { StockBadge } from './StockBadge';

export type CardProduct = {
  id: string;
  name: string;
  slug: string;
  grade: string | null;
  dimensions: string | null;
  unit: string;
  indicativeRate: number | null;
  showPrice: boolean;
  stockStatus: string;
  category: { name: string; slug: string };
  images: { filename: string; alt: string | null }[];
};

export function ProductCard({ product }: { product: CardProduct }) {
  const cover = product.images[0];
  const hasRate = product.showPrice && product.indicativeRate !== null && product.indicativeRate !== undefined;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-steel-200 bg-white shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-ink-900/40 hover:shadow-industrial focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-ink-900">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/uploads/${cover.filename}`}
            alt={cover.alt || product.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <ProductArt categorySlug={product.category.slug} className="h-full w-full transition duration-500 group-hover:scale-[1.04]" />
        )}
        <div className="absolute left-3 top-3">
          <StockBadge status={product.stockStatus} />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-ink-950/70 to-transparent" />
        <span className="absolute bottom-2.5 left-3 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-300">
          {product.category.name}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-[19px] font-semibold uppercase leading-[1.15] tracking-wide text-ink-900 transition group-hover:text-ink-700">
          {product.name}
        </h3>
        <div className="mt-2.5 space-y-1.5 text-[13px] text-steel-600">
          {product.grade && (
            <p>
              <span className="font-semibold text-ink-800">Material:</span> {product.grade}
            </p>
          )}
          {product.dimensions && (
            <p className="flex items-start gap-1.5">
              <Ruler className="mt-0.5 h-3.5 w-3.5 flex-none text-steel-400" aria-hidden="true" />
              <span className="line-clamp-2">{product.dimensions}</span>
            </p>
          )}
        </div>

        <div className="mt-4 flex items-end justify-between gap-3 border-t border-dashed border-steel-200 pt-3.5">
          {hasRate ? (
            <div>
              <p className="font-display text-2xl font-semibold leading-none text-ink-900">
                {formatINR(product.indicativeRate)}
                <span className="ml-1 font-sans text-xs font-medium normal-case tracking-normal text-steel-500">
                  / {UNIT_RATE_SUFFIX[product.unit] || product.unit}
                </span>
              </p>
              <p className="mt-1 text-[11px] text-steel-500">Indicative · excl. GST</p>
            </div>
          ) : (
            <div>
              <p className="font-display text-lg font-semibold uppercase leading-none tracking-wide text-ink-900">Price on request</p>
              <p className="mt-1 text-[11px] text-steel-500">Quoted for your requirement &amp; quantity</p>
            </div>
          )}
          <span className="grid h-9 w-9 flex-none place-items-center rounded-full border border-steel-200 bg-steel-50 text-ink-900 transition group-hover:border-ink-900 group-hover:bg-ink-900 group-hover:text-amber-400">
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
