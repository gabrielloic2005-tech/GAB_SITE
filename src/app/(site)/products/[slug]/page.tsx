import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ClipboardList,
  Layers,
  Ruler,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck
} from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { formatINR } from '@/lib/format';
import { STOCK_META, UNIT_RATE_SUFFIX, isStockStatus } from '@/lib/constants';
import { waLink } from '@/lib/text';
import { ProductGallery } from '@/components/public/ProductGallery';
import { InquiryForm } from '@/components/public/InquiryForm';
import { ProductCard } from '@/components/public/ProductCard';
import { StockBadge } from '@/components/public/StockBadge';
import { WhatsAppIcon } from '@/components/public/WhatsAppIcon';

export const dynamic = 'force-dynamic';

type Params = Promise<{ slug: string }>;

async function getProduct(slug: string) {
  return prisma.product.findFirst({
    where: { slug, isActive: true },
    include: {
      category: { select: { id: true, name: true, slug: true, isActive: true } },
      images: { orderBy: { sortOrder: 'asc' } }
    }
  });
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: 'Product not found' };
  return {
    title: `${product.name}${product.grade ? ` — ${product.grade}` : ''}`,
    description:
      product.description?.slice(0, 155) ||
      `${product.name} available from NPS Metals Tower, Kakkanad, Kochi. Request a quotation today.`
  };
}

export default async function ProductDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const settings = await getSettings();

  const related = await prisma.product.findMany({
    where: { isActive: true, categoryId: product.categoryId, id: { not: product.id } },
    orderBy: [{ isFeatured: 'desc' }, { sortOrder: 'asc' }],
    take: 4,
    include: {
      category: { select: { name: true, slug: true } },
      images: { orderBy: { sortOrder: 'asc' }, take: 1 }
    }
  });

  const hasRate = product.showPrice && product.indicativeRate !== null;
  const stockMeta = isStockStatus(product.stockStatus) ? STOCK_META[product.stockStatus] : STOCK_META.IN_STOCK;
  const rateSuffix = UNIT_RATE_SUFFIX[product.unit] || `per ${product.unit}`;

  const waMessage = `Hello ${settings.companyName}, I would like a quotation for ${product.name}${
    product.grade ? ` (${product.grade})` : ''
  }${product.dimensions ? ` — ${product.dimensions}` : ''}. Please share your best price, bulk discount if any and availability.`;

  const unitLabel =
    product.unit === 'piece'
      ? 'Piece (nos.)'
      : product.unit === 'dozen'
        ? 'Dozen (12 pcs)'
        : product.unit.charAt(0).toUpperCase() + product.unit.slice(1);

  const specs: { icon: typeof Ruler; label: string; value: string | null }[] = [
    { icon: Sparkles, label: 'Material / grade', value: product.grade },
    { icon: Ruler, label: 'Size / capacity', value: product.dimensions },
    { icon: Sparkles, label: 'Finish', value: product.finish },
    { icon: Tag, label: 'Supply unit', value: unitLabel }
  ];

  const technicalLines = (product.technicalNotes || '')
    .split(/\r?\n|·/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <>
      {/* Breadcrumb strip */}
      <section className="border-b border-steel-200 bg-steel-50">
        <div className="container-x flex flex-wrap items-center gap-x-2 gap-y-1 py-3.5 text-xs text-steel-500">
          <Link href="/" className="transition hover:text-amber-700">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/products" className="transition hover:text-amber-700">Products</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/products?category=${product.category.slug}`} className="transition hover:text-amber-700">
            {product.category.name}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-ink-900">{product.name}</span>
        </div>
      </section>

      {/* Product */}
      <section className="bg-white py-8 lg:py-12">
        <div className="container-x grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
          <div>
            <ProductGallery
              images={product.images.map((img) => ({ id: img.id, filename: img.filename, alt: img.alt }))}
              categorySlug={product.category.slug}
              name={product.name}
            />

            {/* Trust strip */}
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, title: 'Food-grade materials', text: 'Safe for daily cooking' },
                { icon: BadgeCheck, title: 'Genuine brands', text: 'Bill & warranty on appliances' },
                { icon: Truck, title: 'Pickup & delivery', text: 'In-store pickup, Kerala-wide delivery' }
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-2.5 rounded-lg border border-steel-200 bg-steel-50 p-3.5">
                  <item.icon className="mt-0.5 h-4 w-4 flex-none text-amber-600" aria-hidden="true" />
                  <div>
                    <p className="text-[13px] font-semibold leading-tight text-ink-900">{item.title}</p>
                    <p className="mt-0.5 text-xs text-steel-500">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href={`/products?category=${product.category.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-ink-900 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-amber-400 transition hover:bg-ink-700"
              >
                <Layers className="h-3 w-3" aria-hidden="true" />
                {product.category.name}
              </Link>
              <StockBadge status={product.stockStatus} size="md" />
            </div>

            <h1 className="mt-4 font-display text-4xl font-semibold uppercase leading-[1.05] tracking-wide text-ink-900 sm:text-[44px]">
              {product.name}
            </h1>
            {product.grade && (
              <p className="mt-2 text-sm font-semibold uppercase tracking-[0.14em] text-steel-500">
                Material: <span className="text-ink-900">{product.grade}</span>
              </p>
            )}

            {/* Price box */}
            <div className="mt-6 overflow-hidden rounded-xl border border-steel-200 bg-steel-50">
              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="eyebrow text-steel-500">Indicative price</p>
                  {hasRate ? (
                    <>
                      <p className="mt-1.5 font-display text-[40px] font-semibold leading-none text-ink-900">
                        {formatINR(product.indicativeRate)}
                        <span className="ml-1.5 font-sans text-sm font-medium normal-case tracking-normal text-steel-500">
                          {rateSuffix}
                        </span>
                      </p>
                      <p className="mt-2 text-xs text-steel-500">
                        Exclusive of GST · Final price confirmed on quotation
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="mt-1.5 font-display text-3xl font-semibold uppercase leading-none tracking-wide text-ink-900">
                        Price on request
                      </p>
                      <p className="mt-2 text-xs text-steel-500">
                        Price depends on set, size and quantity — share your requirement for a quote.
                      </p>
                    </>
                  )}
                </div>
                <div className="flex-none">
                  <span className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold ${stockMeta.badge}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${stockMeta.dot}`} aria-hidden="true" />
                    {stockMeta.description}
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-2.5 border-t border-steel-200 bg-white p-4 sm:flex-row">
                <a href="#rfq" className="btn btn-amber flex-1">
                  <ClipboardList className="h-4 w-4" aria-hidden="true" />
                  Request a quotation
                </a>
                <a href={waLink(settings.whatsapp, waMessage)} target="_blank" rel="noopener noreferrer" className="btn btn-wa flex-1">
                  <WhatsAppIcon />
                  Ask on WhatsApp
                </a>
              </div>
            </div>

            {/* Specs */}
            <dl className="mt-6 grid gap-px overflow-hidden rounded-xl border border-steel-200 bg-steel-200 sm:grid-cols-2">
              {specs
                .filter((s) => s.value)
                .map((s) => (
                  <div key={s.label} className="bg-white p-4">
                    <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-steel-500">
                      <s.icon className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                      {s.label}
                    </dt>
                    <dd className="mt-1.5 text-sm font-semibold leading-snug text-ink-900">{s.value}</dd>
                  </div>
                ))}
              <div className="bg-white p-4">
                <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-steel-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                  Availability
                </dt>
                <dd className="mt-1.5 text-sm font-semibold leading-snug text-ink-900">{stockMeta.label}</dd>
              </div>
              <div className="bg-white p-4">
                <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-steel-500">
                  <Tag className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                  Pricing
                </dt>
                <dd className="mt-1.5 text-sm font-semibold leading-snug text-ink-900">
                  {product.showPrice ? 'Indicative price shown' : 'Quoted per requirement'}
                </dd>
              </div>
            </dl>

            {/* Description */}
            {product.description && (
              <div className="mt-7">
                <h2 className="font-display text-xl font-semibold uppercase tracking-wide text-ink-900">About this product</h2>
                <p className="mt-2.5 whitespace-pre-line text-[15px] leading-relaxed text-steel-600">{product.description}</p>
              </div>
            )}

            {/* Care & specification notes */}
            {technicalLines.length > 0 && (
              <div className="mt-6 rounded-xl border border-steel-200 bg-ink-900 p-5 text-steel-200">
                <h2 className="flex items-center gap-2 font-display text-lg font-semibold uppercase tracking-wide text-white">
                  <ClipboardList className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  Care &amp; specifications
                </h2>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed">
                  {technicalLines.map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-amber-400" aria-hidden="true" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Enquiry form */}
      <section id="rfq" className="scroll-mt-28 border-t border-steel-200 bg-steel-50 py-12 lg:py-16">
        <div className="container-x grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12">
          <div>
            <p className="eyebrow text-amber-600">Product enquiry</p>
            <h2 className="mt-2 font-display text-3xl font-semibold uppercase leading-tight tracking-wide text-ink-900 sm:text-4xl">
              Get a quote for this product
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-steel-600">
              The form is pre-filled with this product&apos;s specification. Adjust the size, capacity or quantity if you need a
              variant — we&apos;ll confirm stock, bulk pricing and delivery.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-steel-600">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-amber-600" aria-hidden="true" />
                Reply within one working day — usually the same day
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-amber-600" aria-hidden="true" />
                Genuine brand bill, warranty on appliances and GST invoice included
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-amber-600" aria-hidden="true" />
                Prefer to talk? Call{' '}
                <a href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`} className="font-semibold text-ink-900 hover:text-amber-700">
                  {settings.phone}
                </a>
              </li>
            </ul>
            <div className="mt-7 rounded-xl border border-steel-200 bg-white p-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-steel-500">Need it urgently?</p>
              <p className="mt-1.5 text-sm leading-relaxed text-steel-600">
                Send the product name on WhatsApp with your delivery location — our store team will confirm stock from the shelf.
              </p>
              <a href={waLink(settings.whatsapp, waMessage)} target="_blank" rel="noopener noreferrer" className="btn btn-wa btn-sm mt-4">
                <WhatsAppIcon />
                WhatsApp {settings.phone}
              </a>
            </div>
          </div>

          <InquiryForm
            source="PRODUCT_PAGE"
            product={{ id: product.id, name: product.name, grade: product.grade, dimensions: product.dimensions, unit: product.unit }}
            whatsappNumber={settings.whatsapp}
            companyName={settings.companyName}
            title={`Request a quote — ${product.name}`}
            subtitle="Fields marked * are required. Share the exact size or capacity and quantity for a sharper quote."
          />
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="bg-white py-12 lg:py-16">
          <div className="container-x">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow text-amber-600">More from {product.category.name}</p>
                <h2 className="mt-2 font-display text-3xl font-semibold uppercase tracking-wide text-ink-900">Related products</h2>
              </div>
              <Link href={`/products?category=${product.category.slug}`} className="btn btn-outline btn-sm self-start sm:self-auto">
                View category <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
