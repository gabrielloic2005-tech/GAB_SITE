'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, ChevronDown, CookingPot, Megaphone, Menu, Phone, X } from 'lucide-react';

export type HeaderSettings = {
  companyName: string;
  phone: string;
  whatsapp: string;
  email: string;
  announcementText: string | null;
  announcementActive: boolean;
};

export type NavCategory = { name: string; slug: string };

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Products' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' }
];

export function SiteHeader({ settings, categories }: { settings: HeaderSettings; categories: NavCategory[] }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/'));
  const showAnnouncement = settings.announcementActive && !!settings.announcementText;

  return (
    <header className="sticky top-0 z-50">
      {showAnnouncement && (
        <div className="bg-amber-500 text-ink-950">
          <div className="container-x flex items-center justify-center gap-2 py-2 text-center text-[12.5px] font-semibold leading-snug">
            <Megaphone className="hidden h-4 w-4 flex-none sm:block" aria-hidden="true" />
            <span>{settings.announcementText}</span>
          </div>
        </div>
      )}

      <div className="border-b border-white/10 bg-ink-900/95 text-white backdrop-blur">
        <div className="container-x flex h-16 items-center justify-between gap-4 lg:h-[72px]">
          {/* Brand */}
          <Link href="/" className="group flex min-w-0 items-center gap-3" aria-label={`${settings.companyName} — home`}>
            <span className="relative grid h-10 w-10 flex-none place-items-center overflow-hidden rounded-md bg-amber-500 text-ink-950 shadow-[inset_0_-3px_0_rgba(0,0,0,0.18)] lg:h-11 lg:w-11">
              <CookingPot className="h-5 w-5 lg:h-[22px] lg:w-[22px]" aria-hidden="true" />
              <span className="absolute inset-x-0 bottom-0 h-1 bg-ink-950/25" />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-display text-xl font-bold uppercase leading-none tracking-[0.06em] text-white lg:text-[22px]">
                {settings.companyName}
              </span>
              <span className="mt-1 block truncate text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-400/90">
                Kitchenware store · Kakkanad
              </span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {NAV.map((item) =>
              item.href === '/products' ? (
                <div key={item.href} className="group relative">
                  <Link
                    href={item.href}
                    className={`relative flex items-center gap-1 px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.12em] transition ${
                      isActive(item.href) ? 'text-amber-400' : 'text-steel-200 hover:text-white'
                    }`}
                  >
                    {item.label}
                    <ChevronDown className="h-3.5 w-3.5 opacity-70 transition group-hover:rotate-180" aria-hidden="true" />
                    <span
                      className={`absolute inset-x-4 -bottom-[21px] h-0.5 bg-amber-400 transition lg:-bottom-[26px] ${
                        isActive(item.href) ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </Link>
                  <div className="invisible absolute left-0 top-full z-50 w-80 translate-y-2 pt-3 opacity-0 transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                    <div className="overflow-hidden rounded-lg border border-steel-200 bg-white p-2 text-ink-900 shadow-industrial">
                      <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-widest2 text-steel-400">Kitchen categories</p>
                      {categories.map((c) => (
                        <Link
                          key={c.slug}
                          href={`/products?category=${c.slug}`}
                          className="flex items-center justify-between gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-ink-800 transition hover:bg-steel-100"
                        >
                          <span>{c.name}</span>
                          <ArrowRight className="h-3.5 w-3.5 text-steel-400" aria-hidden="true" />
                        </Link>
                      ))}
                      <Link
                        href="/products"
                        className="mt-1 flex items-center justify-between rounded-md bg-ink-900 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-700"
                      >
                        View full catalog
                        <ArrowRight className="h-4 w-4 text-amber-400" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.12em] transition ${
                    isActive(item.href) ? 'text-amber-400' : 'text-steel-200 hover:text-white'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute inset-x-4 -bottom-[21px] h-0.5 bg-amber-400 transition lg:-bottom-[26px] ${
                      isActive(item.href) ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </Link>
              )
            )}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <a
              href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}
              className="hidden items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-steel-100 transition hover:text-amber-300 xl:flex"
            >
              <Phone className="h-4 w-4 text-amber-400" aria-hidden="true" />
              {settings.phone}
            </a>
            <Link href="/contact#quote" className="btn btn-amber btn-sm hidden sm:inline-flex">
              Get a quote
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-md border border-white/15 text-white transition hover:border-amber-400 hover:text-amber-300 lg:hidden"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <div id="mobile-nav" className="border-t border-white/10 bg-ink-900 lg:hidden">
            <nav className="container-x flex flex-col py-3" aria-label="Mobile">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-md px-3 py-3 text-sm font-semibold uppercase tracking-[0.12em] ${
                    isActive(item.href) ? 'bg-white/5 text-amber-400' : 'text-steel-100 hover:bg-white/5'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <p className="px-3 pb-1 pt-3 text-[10px] font-bold uppercase tracking-widest2 text-steel-400">Kitchen categories</p>
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/products?category=${c.slug}`}
                  className="rounded-md px-3 py-2.5 text-sm text-steel-200 hover:bg-white/5 hover:text-white"
                >
                  {c.name}
                </Link>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-4">
                <a href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`} className="btn btn-outline-light btn-sm">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Call now
                </a>
                <Link href="/contact#quote" className="btn btn-amber btn-sm">
                  Get a quote
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
