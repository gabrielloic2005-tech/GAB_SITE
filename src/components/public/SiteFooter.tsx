import Link from 'next/link';
import { ArrowUpRight, Clock, CookingPot, Mail, MapPin, Phone } from 'lucide-react';
import type { SiteSettingsData } from '@/lib/settings';
import { hoursLines } from '@/lib/settings';
import { waLink } from '@/lib/text';
import type { NavCategory } from './SiteHeader';
import { WhatsAppIcon } from './WhatsAppIcon';

export function SiteFooter({ settings, categories }: { settings: SiteSettingsData; categories: NavCategory[] }) {
  const year = new Date().getFullYear();
  const hours = hoursLines(settings.businessHours);

  return (
    <footer className="relative bg-ink-950 text-steel-300">
      <div className="h-1.5 w-full hazard-stripes opacity-80" aria-hidden="true" />
      <div className="container-x grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_0.8fr_1.15fr] lg:gap-12 lg:py-16">
        {/* Brand */}
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-md bg-amber-500 text-ink-950">
              <CookingPot className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block font-display text-2xl font-bold uppercase leading-none tracking-[0.06em] text-white">
                {settings.companyName}
              </span>
              <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-400">
                {settings.tagline || 'Kitchenware & cookware store'}
              </span>
            </span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-steel-400">
            Stainless steel cookware, triply and brass utensils, mixer grinders and commercial kitchen essentials for households,
            caterers and restaurants across Ernakulam and Kerala.
          </p>
          {settings.gstin && (
            <p className="mt-4 inline-flex rounded border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-steel-300">
              GSTIN: <span className="ml-1.5 font-semibold text-white">{settings.gstin}</span>
            </p>
          )}
        </div>

        {/* Catalog */}
        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-white">Kitchenware</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/products?category=${c.slug}`} className="text-steel-300 transition hover:text-amber-300">
                  {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/products" className="inline-flex items-center gap-1 font-semibold text-amber-400 transition hover:text-amber-300">
                Full catalog <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </div>

        {/* Company */}
        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-white">Company</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/" className="text-steel-300 transition hover:text-amber-300">Home</Link></li>
            <li><Link href="/products" className="text-steel-300 transition hover:text-amber-300">Products</Link></li>
            <li><Link href="/about" className="text-steel-300 transition hover:text-amber-300">About us</Link></li>
            <li><Link href="/contact" className="text-steel-300 transition hover:text-amber-300">Contact</Link></li>
            <li><Link href="/contact#quote" className="text-steel-300 transition hover:text-amber-300">Request a quote</Link></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-white">Reach the store</h3>
          <ul className="mt-4 space-y-3.5 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 flex-none text-amber-400" aria-hidden="true" />
              <span className="leading-relaxed text-steel-300">{settings.address}</span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 flex-none text-amber-400" aria-hidden="true" />
              <a href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`} className="text-steel-200 transition hover:text-amber-300">
                {settings.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 h-4 w-4 flex-none text-amber-400" aria-hidden="true" />
              <a href={`mailto:${settings.email}`} className="break-all text-steel-200 transition hover:text-amber-300">
                {settings.email}
              </a>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 h-4 w-4 flex-none text-amber-400" aria-hidden="true" />
              <span className="space-y-1 text-steel-300">
                {hours.map((line) => (
                  <span key={line} className="block">{line}</span>
                ))}
              </span>
            </li>
            <li className="pt-1">
              <a href={waLink(settings.whatsapp, `Hello ${settings.companyName}, I have an enquiry about kitchenware.`)} target="_blank" rel="noopener noreferrer" className="btn btn-wa btn-sm">
                <WhatsAppIcon />
                Chat on WhatsApp
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-5 text-xs text-steel-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {settings.companyName}. All rights reserved.</p>
          <p>Prices are indicative and exclusive of GST unless stated. Confirm on quotation.</p>
        </div>
      </div>
    </footer>
  );
}
