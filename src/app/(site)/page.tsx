import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  ChefHat,
  ClipboardList,
  Clock,
  CookingPot,
  HandPlatter,
  Mail,
  MapPin,
  Phone,
  PlugZap,
  ShieldCheck,
  Star,
  Truck
} from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getSettings, hoursLines } from '@/lib/settings';
import { formatINR, pluralize, truncate } from '@/lib/format';
import { isStockStatus, STOCK_META, STORE_MAP } from '@/lib/constants';
import { waLink } from '@/lib/text';
import { ProductArt } from '@/components/public/ProductArt';
import { ProductCard } from '@/components/public/ProductCard';
import { WhatsAppIcon } from '@/components/public/WhatsAppIcon';

export const dynamic = 'force-dynamic';

const SERVICES = [
  {
    icon: CookingPot,
    title: 'Cookware & pressure cookers',
    text: 'Triply kadas, non-stick tawas, cast-iron casseroles and outer-lid or inner-lid pressure cookers in every family size.'
  },
  {
    icon: Boxes,
    title: 'Utensils & storage',
    text: 'Hot pots, steel tumblers, tiffin carriers, stackable containers and airtight jars to organise the kitchen.'
  },
  {
    icon: HandPlatter,
    title: 'Dining & serving',
    text: 'Ceramic and porcelain dinner sets, festive serving platters and mirror-polished cutlery for everyday and occasions.'
  },
  {
    icon: PlugZap,
    title: 'Small appliances',
    text: 'Mixer grinders, induction cooktops, blenders and everyday electric helpers from trusted brands with genuine bills.'
  },
  {
    icon: ChefHat,
    title: 'Hotel & catering supplies',
    text: 'Commercial idli pots and steamers, heavy-duty vessels and hot cases for hotels, caterers, canteens and cloud kitchens.'
  },
  {
    icon: Truck,
    title: 'Bulk orders & Kerala delivery',
    text: 'In-store pickup in Kakkanad, bulk pricing for hotels and caterers, and delivery arranged across Ernakulam & Kerala.'
  }
];

const QUOTE_CHECKLIST = [
  'Product, brand and material (e.g. triply kadai, Prestige mixer)',
  'Size, capacity or wattage (e.g. 5 L, 24 cm, 750 W)',
  'Quantity — pieces, sets or dozens',
  'Delivery location or in-store pickup date'
];

export default async function HomePage() {
  const [settings, categories, featuredRaw, activeCount] = await Promise.all([
    getSettings(),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { products: { where: { isActive: true } } } } }
    }),
    prisma.product.findMany({
      where: { isActive: true, isFeatured: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      take: 8,
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: 'asc' }, take: 1 }
      }
    }),
    prisma.product.count({ where: { isActive: true } })
  ]);

  /* If nothing is marked as featured yet, fall back to the latest active products so the home page is never empty. */
  const featuredProducts =
    featuredRaw.length > 0
      ? featuredRaw
      : await prisma.product.findMany({
          where: { isActive: true },
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
          take: 4,
          include: {
            category: { select: { name: true, slug: true } },
            images: { orderBy: { sortOrder: 'asc' }, take: 1 }
          }
        });
  const hasFeatured = featuredRaw.length > 0;

  const hours = hoursLines(settings.businessHours);
  const ticker = featuredProducts.slice(0, 4);

  return (
    <>
      {/* ============================== HERO ============================== */}
      <section className="relative overflow-hidden bg-ink-950 text-white">
        {/* Real store interior photo as backdrop */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/store/hero-store.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/90 to-ink-950/55" aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-ink-950/40" aria-hidden="true" />
        <div className="hero-grid-bg absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="absolute -left-24 top-8 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" aria-hidden="true" />

        <div className="container-x relative grid grid-cols-[minmax(0,1fr)] gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:py-20">
          <div className="min-w-0">
            <p className="eyebrow flex items-center gap-2.5 text-amber-400">
              <span className="h-px w-8 bg-amber-400" aria-hidden="true" />
              Kitchenware &amp; cookware store · Kakkanad, Kochi
            </p>
            <h1 className="mt-5 font-display text-[38px] font-semibold uppercase leading-[1.04] tracking-wide sm:text-5xl lg:text-[54px]">
              Stainless steel cookware, triply &amp; brass utensils, kitchen appliances — <span className="text-amber-400">ready in store</span>.
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-steel-300">
              {settings.companyName} is Kakkanad&apos;s neighbourhood kitchenware store on Mavelipuram Road — stocking
              cookware, pressure cookers, storage, dining sets, small appliances and home &amp; commercial kitchen essentials for
              households, caterers and restaurants across Ernakulam &amp; Kerala.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="btn btn-amber">
                Browse catalog
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/contact#quote" className="btn btn-outline-light">
                Request a quote
              </Link>
            </div>
            <ul className="mt-8 grid gap-3 text-sm text-steel-200 sm:grid-cols-3">
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 flex-none text-amber-400" aria-hidden="true" />
                Food-grade cookware
              </li>
              <li className="flex items-center gap-2">
                <Boxes className="h-4 w-4 flex-none text-amber-400" aria-hidden="true" />
                Home &amp; commercial bulk
              </li>
              <li className="flex items-center gap-2">
                <Truck className="h-4 w-4 flex-none text-amber-400" aria-hidden="true" />
                In-store pickup &amp; Kerala delivery
              </li>
            </ul>
          </div>

          {/* In-store catalog panel */}
          <div className="relative min-w-0">
            <div className="absolute -inset-3 hidden rounded-[22px] border border-white/10 sm:block" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-ink-900/85 shadow-industrial backdrop-blur-md">
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
                <div>
                  <p className="eyebrow text-amber-400">In-store catalog</p>
                  <h2 className="mt-1 font-display text-xl font-semibold uppercase tracking-wide">Featured kitchenware</h2>
                </div>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-steel-300 transition hover:text-amber-300"
                >
                  View all <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {ticker.length === 0 ? (
                <p className="px-5 py-8 text-sm text-steel-400">Our shelf list is being updated. Call us for today&apos;s availability.</p>
              ) : (
                <ul className="divide-y divide-white/5">
                  {ticker.map((p) => {
                    const hasRate = p.showPrice && p.indicativeRate !== null;
                    const stockLabel = isStockStatus(p.stockStatus) ? STOCK_META[p.stockStatus].label : p.stockStatus;
                    return (
                      <li key={p.id}>
                        <Link href={`/products/${p.slug}`} className="group flex items-center gap-4 px-5 py-3.5 transition hover:bg-white/5">
                          <div className="h-14 w-16 flex-none overflow-hidden rounded-md border border-white/10 bg-ink-950">
                            {p.images[0] ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={`/uploads/${p.images[0].filename}`} alt={p.images[0].alt || p.name} className="h-full w-full object-cover" />
                            ) : (
                              <ProductArt categorySlug={p.category.slug} className="h-full w-full" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-display text-[15px] font-medium uppercase tracking-wide text-white group-hover:text-amber-300">
                              {p.name}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-steel-400">
                              {truncate(p.dimensions || p.grade || p.category.name, 46)}
                            </p>
                          </div>
                          <div className="flex-none text-right">
                            <p className="text-sm font-semibold text-amber-400">
                              {hasRate ? `${formatINR(p.indicativeRate)}/${p.unit}` : 'On request'}
                            </p>
                            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-steel-400">{stockLabel}</p>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="hazard-stripes h-1.5 opacity-90" aria-hidden="true" />
            </div>
          </div>
        </div>
      </section>

      {/* ============================== STATS ============================== */}
      <section className="border-b border-steel-200 bg-white" aria-label="At a glance">
        <div className="container-x grid grid-cols-2 divide-steel-200 md:grid-cols-4 md:divide-x">
          {[
            { value: String(activeCount), label: 'Products in store' },
            { value: String(categories.length), label: 'Kitchen categories' },
            { value: `${STORE_MAP.rating}★`, label: `Google rating · ${STORE_MAP.reviewCount} reviews` },
            { value: 'GST', label: 'Tax invoice on every order' }
          ].map((stat, i) => (
            <div key={stat.label} className={`px-1 py-5 md:px-6 ${i < 2 ? 'border-b border-steel-200 md:border-b-0' : ''} ${i === 1 ? 'border-l border-steel-200 pl-4 md:border-l-0 md:pl-6' : ''}`}>
              <p className="font-display text-3xl font-semibold uppercase leading-none tracking-wide text-ink-900">{stat.value}</p>
              <p className="mt-1.5 text-xs font-semibold uppercase tracking-wider text-steel-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============================== CATEGORIES ============================== */}
      <section className="bg-steel-50 py-16 lg:py-20">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow text-amber-600">Browse the store</p>
              <h2 className="mt-2 font-display text-3xl font-semibold uppercase tracking-wide text-ink-900 sm:text-4xl">
                Kitchen categories
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-steel-600">
              Six groups on our shelves in Kakkanad — from everyday cookware to heavy-duty catering vessels. Don&apos;t see
              what you need? Ask — we source kitchenware on order.
            </p>
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c, i) => (
              <Link
                key={c.id}
                href={`/products?category=${c.slug}`}
                className="group relative flex flex-col overflow-hidden rounded-xl border border-steel-200 bg-white shadow-card transition duration-200 hover:-translate-y-1 hover:border-ink-900/30 hover:shadow-industrial focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-ink-900">
                  <ProductArt categorySlug={c.slug} className="h-full w-full transition duration-500 group-hover:scale-105" />
                  <span className="absolute left-3 top-3 rounded bg-ink-950/75 px-2 py-1 font-mono text-[10px] font-bold tracking-widest text-amber-300">
                    0{i + 1}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-xl font-semibold uppercase leading-tight tracking-wide text-ink-900">{c.name}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-steel-600">{c.description}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-dashed border-steel-200 pt-3.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-steel-500">
                      {pluralize(c._count.products, 'item')}
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-ink-900 transition group-hover:text-amber-600">
                      Explore <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== FEATURED PRODUCTS ============================== */}
      <section className="bg-white py-16 lg:py-20">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow text-amber-600">From our shelves</p>
              <h2 className="mt-2 font-display text-3xl font-semibold uppercase tracking-wide text-ink-900 sm:text-4xl">
                {hasFeatured ? 'Featured kitchenware' : 'Latest arrivals'}
              </h2>
            </div>
            <Link href="/products" className="btn btn-dark btn-sm self-start sm:self-auto">
              Full catalog
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {featuredProducts.length === 0 ? (
            <div className="mt-9 rounded-xl border border-dashed border-steel-300 bg-steel-50 p-10 text-center">
              <p className="font-display text-xl font-semibold uppercase tracking-wide text-ink-900">Shelf list coming soon</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-steel-600">
                Call {settings.phone} or send your kitchen list on WhatsApp and we&apos;ll confirm availability right away.
              </p>
            </div>
          ) : (
            <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============================== SERVICES ============================== */}
      <section className="relative overflow-hidden bg-ink-950 py-16 text-white lg:py-20">
        <div className="hero-grid-bg absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="container-x relative">
          <div className="max-w-2xl">
            <p className="eyebrow text-amber-400">What we stock &amp; supply</p>
            <h2 className="mt-2 font-display text-3xl font-semibold uppercase tracking-wide sm:text-4xl">
              Everything for the <span className="text-amber-400">home &amp; commercial</span> kitchen
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-steel-300">
              We keep the fast-moving kitchenware on the floor and arrange larger vessels, appliances and bulk quantities quickly
              through our supplier network — so your kitchen, canteen or catering order doesn&apos;t wait.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => (
              <div
                key={s.title}
                className="group rounded-xl border border-white/10 bg-white/[0.035] p-6 transition duration-200 hover:border-amber-400/50 hover:bg-white/[0.06]"
              >
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-amber-500 text-ink-950">
                  <s.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-xl font-medium uppercase tracking-wide text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-steel-300">{s.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 grid gap-6 border-t border-white/10 pt-10 md:grid-cols-3">
            {[
              { n: '01', title: 'Share your list', text: 'Send the products, sizes or capacities and quantity by form or WhatsApp.' },
              { n: '02', title: 'Get a quote', text: 'We check the shelves and reply with price, bulk discount if any and availability.' },
              { n: '03', title: 'Pick up or get it delivered', text: 'Confirm at the store, or we arrange delivery across Kerala with a GST bill.' }
            ].map((step) => (
              <div key={step.n} className="flex gap-4">
                <span className="font-display text-3xl font-semibold leading-none text-amber-400">{step.n}</span>
                <div>
                  <h3 className="font-display text-lg font-medium uppercase tracking-wide text-white">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-steel-400">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== VISIT / CTA ============================== */}
      <section className="bg-steel-50 py-16 lg:py-20">
        <div className="container-x grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-stretch">
          <div>
            <p className="eyebrow text-amber-600">Visit or call</p>
            <h2 className="mt-2 max-w-xl font-display text-3xl font-semibold uppercase leading-tight tracking-wide text-ink-900 sm:text-4xl">
              Come in to the store — or send us your kitchen list.
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-steel-600">
              Walk into our Kakkanad showroom on Mavelipuram Road to see and feel the cookware, or call and we&apos;ll check the
              shelves for you. Every purchase is billed with GST, and bulk orders for hotels, caterers and functions are welcome.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="card-industrial p-5">
                <span className="grid h-9 w-9 place-items-center rounded-md bg-amber-100 text-amber-700">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-[11px] font-bold uppercase tracking-wider text-steel-500">Store &amp; showroom</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-900">{settings.address}</p>
                <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-steel-500">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                  {STORE_MAP.rating} / 5 · {STORE_MAP.reviewCount} Google reviews
                </p>
              </div>
              <div className="card-industrial p-5">
                <span className="grid h-9 w-9 place-items-center rounded-md bg-amber-100 text-amber-700">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-[11px] font-bold uppercase tracking-wider text-steel-500">Business hours</h3>
                <div className="mt-1 space-y-0.5 text-sm text-ink-900">
                  {hours.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </div>
              <div className="card-industrial p-5">
                <span className="grid h-9 w-9 place-items-center rounded-md bg-amber-100 text-amber-700">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-[11px] font-bold uppercase tracking-wider text-steel-500">Call / WhatsApp</h3>
                <p className="mt-1 text-sm text-ink-900">
                  <a href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`} className="font-semibold hover:text-amber-700">{settings.phone}</a>
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-steel-600">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <a href={`mailto:${settings.email}`} className="break-all hover:text-amber-700">{settings.email}</a>
                </p>
              </div>
              <div className="card-industrial p-5">
                <span className="grid h-9 w-9 place-items-center rounded-md bg-amber-100 text-amber-700">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-[11px] font-bold uppercase tracking-wider text-steel-500">GSTIN</h3>
                <p className="mt-1 font-mono text-sm font-semibold tracking-wide text-ink-900">{settings.gstin || 'Available on invoice'}</p>
                <p className="mt-1 text-xs text-steel-500">Registered in Kerala · Tax invoice on every sale</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/contact#quote" className="btn btn-amber">
                Request a quote
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={waLink(settings.whatsapp, `Hello ${settings.companyName}, I would like a quotation for kitchenware.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-wa"
              >
                <WhatsAppIcon />
                Chat on WhatsApp
              </a>
            </div>
          </div>

          {/* Quote checklist card */}
          <div className="relative flex flex-col overflow-hidden rounded-2xl bg-ink-900 p-7 text-white shadow-industrial lg:p-8">
            <div className="hero-grid-bg absolute inset-0 opacity-60" aria-hidden="true" />
            <div className="relative flex flex-1 flex-col">
              <p className="eyebrow text-amber-400">Faster quotes</p>
              <h3 className="mt-2 font-display text-2xl font-semibold uppercase leading-tight tracking-wide sm:text-3xl">
                Need a price today? Send these four things.
              </h3>
              <ul className="mt-6 space-y-4">
                {QUOTE_CHECKLIST.map((item, i) => (
                  <li key={item} className="flex items-start gap-3.5">
                    <span className="grid h-7 w-7 flex-none place-items-center rounded-md bg-amber-500 font-display text-sm font-semibold text-ink-950">
                      {i + 1}
                    </span>
                    <span className="pt-0.5 text-sm leading-relaxed text-steel-200">{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-8">
                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <p className="flex items-start gap-2.5 text-sm leading-relaxed text-steel-200">
                    <ClipboardList className="mt-0.5 h-4 w-4 flex-none text-amber-400" aria-hidden="true" />
                    Prices are indicative and exclusive of GST. Bulk discounts and delivery are confirmed on quotation before dispatch.
                  </p>
                </div>
                <Link href="/contact#quote" className="btn btn-amber mt-4 w-full">
                  Send your requirement
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-steel-400">
                  <ChefHat className="h-3.5 w-3.5" aria-hidden="true" />
                  Bulk orders &amp; catering enquiries welcome.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
