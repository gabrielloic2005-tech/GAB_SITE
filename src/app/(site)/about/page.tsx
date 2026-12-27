import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Boxes,
  CheckCircle2,
  ChefHat,
  Clock,
  CookingPot,
  Flame,
  HandPlatter,
  Handshake,
  HeartHandshake,
  MapPin,
  PlugZap,
  Star,
  Target,
  Users
} from 'lucide-react';
import { getSettings, hoursLines } from '@/lib/settings';
import { STORE_MAP } from '@/lib/constants';
import { waLink } from '@/lib/text';
import { WhatsAppIcon } from '@/components/public/WhatsAppIcon';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About us — Kitchenware & Cookware Store in Kakkanad, Kochi',
  description:
    'NPS Metals Tower is an independent kitchenware and cookware store on Mavelipuram Rd, Thrikkakara, Kakkanad, Kochi — stainless steel cookware, pressure cookers, brass & triply utensils, dining sets, small appliances and hotel & catering supplies.'
};

const GALLERY = [
  { src: '/images/store/gallery-cookware-wall.jpg', caption: 'Cookware wall', alt: 'Cookware and stainless steel vessels displayed on the wall shelves at NPS Metals Tower' },
  { src: '/images/store/gallery-utensils-aisle.jpg', caption: 'Utensils & storage aisle', alt: 'Aisle of utensils, storage containers and kitchen helpers inside the store' },
  { src: '/images/store/gallery-appliances.jpg', caption: 'Appliances & mixers', alt: 'Mixer grinders and kitchen appliances on the showroom shelves' },
  { src: '/images/store/gallery-brass-lamps.jpg', caption: 'Brass lamps & pooja items', alt: 'Brass lamps and traditional items displayed at the store' },
  { src: '/images/store/gallery-entrance.jpg', caption: 'Inside the store', alt: 'Entrance and counter area inside NPS Metals Tower' },
  { src: '/images/store/gallery-storefront.jpg', caption: 'Storefront on Mavelipuram Rd', alt: 'NPS Metals Tower storefront on Mavelipuram Road, Thrikkakara, Kakkanad' },
  { src: '/images/store/gallery-counter.jpg', caption: 'Billing & enquiry counter', alt: 'Billing and enquiry counter at NPS Metals Tower' },
  { src: '/images/store/hero-store.jpg', caption: 'Shelves full of cookware', alt: 'Shelves stacked with pressure cookers, cookware and kitchenware at NPS Metals Tower' }
];

const CAPABILITIES = [
  {
    icon: CookingPot,
    title: 'Cookware & pressure cookers',
    text: 'Triply kadas, non-stick tawas, enamel cast-iron casseroles and stainless steel or aluminium pressure cookers in 2 L to 7 L family sizes.'
  },
  {
    icon: Flame,
    title: 'Triply & brass utensils',
    text: 'Heavy-base triply stainless steel cookware and traditional brass and pooja items alongside everyday stainless steel utensils for daily Kerala cooking.'
  },
  {
    icon: Boxes,
    title: 'Utensils & storage',
    text: 'Hot pots and serving bowls, tumblers, tiffin carriers, stackable steel containers and airtight ceramic canisters to keep the kitchen organised.'
  },
  {
    icon: HandPlatter,
    title: 'Dining & serving',
    text: 'Ceramic and fine porcelain dinner sets, festive serving platters and mirror-polished cutlery for everyday family meals and celebrations.'
  },
  {
    icon: PlugZap,
    title: 'Small appliances',
    text: 'Mixer grinders, induction cooktops, blenders and other countertop helpers from trusted brands, with genuine bills and warranty support.'
  },
  {
    icon: ChefHat,
    title: 'Hotel & catering supplies',
    text: 'Commercial idli pots and steamers, heavy-gauge aluminium and stainless steel vessels and catering hot cases for hotels, caterers and canteens.'
  }
];

const VALUES = [
  {
    icon: BadgeCheck,
    title: 'Genuine brands',
    text: 'We stock cookware and appliances from names you know, and every appliance carries its brand bill and warranty — no grey-market surprises.'
  },
  {
    icon: Target,
    title: 'Fair shelf prices',
    text: 'Our prices are clearly marked and honest for the quality on the shelf. Bulk buyers get a clear, written quotation with GST.'
  },
  {
    icon: Handshake,
    title: 'Home & bulk orders',
    text: 'From a single tawa for a home kitchen to a full set of idli pots for a caterer — both get the same careful attention and a GST invoice.'
  },
  {
    icon: HeartHandshake,
    title: 'Friendly help',
    text: 'Not sure which size pressure cooker or mixer jar suits your family? Ask us — we’ll help you pick the right one without upselling.'
  }
];

export default async function AboutPage() {
  const settings = await getSettings();
  const hours = hoursLines(settings.businessHours);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink-900 text-white">
        <div className="hero-grid-bg absolute inset-0" aria-hidden="true" />
        <div className="steel-sheen absolute inset-0" aria-hidden="true" />
        <div className="container-x relative py-12 lg:py-16">
          <nav className="flex items-center gap-2 text-xs text-steel-400" aria-label="Breadcrumb">
            <Link href="/" className="transition hover:text-amber-300">Home</Link>
            <span aria-hidden="true">/</span>
            <span className="text-steel-200">About</span>
          </nav>
          <div className="mt-5 max-w-3xl">
            <p className="eyebrow inline-flex items-center gap-2.5 text-amber-400">
              <span className="h-px w-8 bg-amber-400" aria-hidden="true" />
              About {settings.companyName}
            </p>
            <h1 className="mt-4 font-display text-4xl font-semibold uppercase leading-[1.06] tracking-wide sm:text-5xl lg:text-[54px]">
              A Kakkanad kitchenware store built around <span className="text-amber-400">home cooks &amp; busy kitchens</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-steel-300">
              {settings.companyName} is an independent kitchenware and cookware store on Mavelipuram Road, Thrikkakara, Kakkanad.
              We stock food-grade cookware, pressure cookers, brass &amp; triply utensils, dining sets, small appliances and
              commercial kitchen essentials for households, caterers and restaurants across Ernakulam and Kerala.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              { value: `${STORE_MAP.rating}★`, label: `Rated by ${STORE_MAP.reviewCount} customers on Google Maps` },
              { value: '6', label: 'Kitchen categories stocked on our shelves' },
              { value: '100%', label: 'Orders billed with GST invoice' }
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-white/10 bg-white/[0.04] p-5">
                <p className="font-display text-3xl font-semibold uppercase leading-none tracking-wide text-amber-400">{s.value}</p>
                <p className="mt-2 text-sm text-steel-300">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="bg-white py-16 lg:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div>
            <p className="eyebrow text-amber-600">Who we are</p>
            <h2 className="mt-2 font-display text-3xl font-semibold uppercase leading-tight tracking-wide text-ink-900 sm:text-4xl">
              Stock on the shelves, not just a catalog online.
            </h2>
            <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-steel-600">
              <p>
                Most families in Kakkanad don&apos;t want to wait three days to find out whether a pressure cooker is in stock.
                They want to walk in, pick it up, feel its weight and hear a straight answer. That is the gap {settings.companyName}{' '}
                was set up to fill from our store on Mavelipuram Road, Thrikkakara.
              </p>
              <p>
                We run a compact, fast-moving shelf of stainless steel cookware, triply and brass utensils, pressure cookers, hot
                pots, tumblers, dinner sets and small appliances from trusted brands like Preethi. For larger vessels, festive
                sets and bulk requirements we work through a network of suppliers to arrange them quickly — and we tell you the
                realistic lead time up front.
              </p>
              <p>
                Our team helps you the way a good neighbourhood store should: food-grade materials, honest guidance on the right
                size or capacity, careful packing, delivery arranged across Kerala and a proper GST bill with every sale. Many of
                our customers have been coming back for years because the product is what we said it was, and it is ready when we
                said it would be.
              </p>
            </div>

            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {[
                'Food-grade stainless steel, triply, brass and ceramic cookware',
                'Trusted appliance brands with genuine bills and warranty',
                'Bulk orders for hotels, caterers, hostels and events',
                'Pickup from Kakkanad or delivery across Ernakulam & Kerala'
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-steel-600">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-amber-600" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <aside className="space-y-5">
            <div className="overflow-hidden rounded-2xl bg-ink-900 p-6 text-white shadow-industrial sm:p-7">
              <p className="eyebrow text-amber-400">Visit the store</p>
              <h3 className="mt-2 font-display text-2xl font-semibold uppercase leading-tight tracking-wide">
                See the collection before you buy.
              </h3>
              <ul className="mt-5 space-y-4 text-sm">
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 flex-none text-amber-400" aria-hidden="true" />
                  <span className="leading-relaxed text-steel-200">{settings.address}</span>
                </li>
                <li className="flex gap-3">
                  <Clock className="mt-0.5 h-4 w-4 flex-none text-amber-400" aria-hidden="true" />
                  <span className="space-y-0.5 text-steel-200">
                    {hours.map((line) => (
                      <span key={line} className="block">{line}</span>
                    ))}
                  </span>
                </li>
                <li className="flex gap-3">
                  <Users className="mt-0.5 h-4 w-4 flex-none text-amber-400" aria-hidden="true" />
                  <span className="leading-relaxed text-steel-200">
                    Ask the counter team — walk-ins welcome during business hours.
                  </span>
                </li>
              </ul>
              <div className="mt-6 flex flex-col gap-2.5">
                <Link href="/contact#quote" className="btn btn-amber w-full">
                  Request a quote <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={waLink(settings.whatsapp, `Hello ${settings.companyName}, I would like to visit your Kakkanad store. Please share the location.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-wa w-full"
                >
                  <WhatsAppIcon />
                  WhatsApp the store
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-steel-200 bg-steel-50 p-6">
              <p className="eyebrow text-steel-500">Business details</p>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-steel-500">Legal name</dt>
                  <dd className="text-right font-semibold text-ink-900">{settings.companyName}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-steel-500">Google rating</dt>
                  <dd className="inline-flex items-center gap-1.5 text-right font-semibold text-ink-900">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                    {STORE_MAP.rating} / 5 ({STORE_MAP.reviewCount} reviews)
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-steel-500">GSTIN</dt>
                  <dd className="font-mono font-semibold text-ink-900">{settings.gstin || '—'}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-steel-500">Phone</dt>
                  <dd className="text-right font-semibold text-ink-900">{settings.phone}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-steel-500">Email</dt>
                  <dd className="break-all text-right font-semibold text-ink-900">{settings.email}</dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </section>

      {/* Store gallery — real photos from the Google Maps listing */}
      <section className="border-y border-steel-200 bg-steel-50 py-16 lg:py-20">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow text-amber-600">Store gallery</p>
              <h2 className="mt-2 font-display text-3xl font-semibold uppercase leading-tight tracking-wide text-ink-900 sm:text-4xl">
                A look inside the store
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-steel-600">
                Real photos from our Google Maps listing — shelves of cookware and utensils, mixer grinders, brass items and the
                storefront on Mavelipuram Road, Thrikkakara.
              </p>
            </div>
            <a
              href={STORE_MAP.listingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm self-start md:self-auto"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              View on Google Maps
            </a>
          </div>

          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {GALLERY.map((photo, i) => (
              <figure
                key={photo.src}
                className={`group relative overflow-hidden rounded-xl border border-steel-200 bg-ink-900 shadow-card ${
                  i === 0 ? 'sm:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <div className={i === 0 ? 'aspect-[16/10] sm:aspect-[16/9]' : 'aspect-[4/3]'}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading={i < 2 ? 'eager' : 'lazy'}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink-950/85 to-transparent" aria-hidden="true" />
                <figcaption className="absolute bottom-3 left-3.5 right-3.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white">
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-4 text-xs text-steel-500">
            Photos: {settings.companyName} store listing on Google Maps. Product colours and shelf stock may vary day to day.
          </p>
        </div>
      </section>

      {/* Capabilities */}
      <section className="bg-white py-16 lg:py-20">
        <div className="container-x">
          <div className="max-w-2xl">
            <p className="eyebrow text-amber-600">What we stock</p>
            <h2 className="mt-2 font-display text-3xl font-semibold uppercase leading-tight tracking-wide text-ink-900 sm:text-4xl">
              Kitchenware for every kind of kitchen
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-steel-600">
              Whether you need a single tawa for a home kitchen or a full set of vessels for a catering kitchen, the same team
              helps you from enquiry to pickup or delivery.
            </p>
          </div>
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((c) => (
              <div key={c.title} className="card-industrial p-6">
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-ink-900 text-amber-400">
                  <c.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold uppercase leading-tight tracking-wide text-ink-900">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-steel-600">{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="border-t border-steel-200 bg-steel-50 py-16 lg:py-20">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow text-amber-600">How we work</p>
              <h2 className="mt-2 font-display text-3xl font-semibold uppercase leading-tight tracking-wide text-ink-900 sm:text-4xl">
                Four things we don&apos;t compromise on
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-steel-600">
              Kitchenware is personal — it is used every day. We would rather take a minute to understand your kitchen than sell
              you the wrong size.
            </p>
          </div>
          <div className="mt-9 grid gap-5 sm:grid-cols-2">
            {VALUES.map((v) => (
              <div key={v.title} className="flex gap-4 rounded-xl border border-steel-200 bg-white p-5">
                <span className="grid h-11 w-11 flex-none place-items-center rounded-lg bg-amber-500 text-ink-950">
                  <v.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold uppercase leading-tight tracking-wide text-ink-900">{v.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-steel-600">{v.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="relative overflow-hidden bg-ink-950 py-14 text-white">
        <div className="hero-grid-bg absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="container-x relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <p className="eyebrow text-amber-400">Ready when you are</p>
            <h2 className="mt-2 font-display text-3xl font-semibold uppercase leading-tight tracking-wide sm:text-4xl">
              Ready to cook? Visit the store or send your list.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-steel-300">
              Call {settings.phone}, WhatsApp your kitchen list, or use the quote form. A real person from the store will respond.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/products" className="btn btn-amber">
              Browse catalog <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/contact#quote" className="btn btn-outline-light">
              Request a quote
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
