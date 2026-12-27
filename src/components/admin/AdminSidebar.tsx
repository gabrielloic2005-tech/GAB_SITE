'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CookingPot,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  Package,
  Settings,
  X
} from 'lucide-react';
import { Spinner } from './feedback';

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: number;
  exact?: boolean;
};

export function AdminSidebar({ email, newInquiries }: { email: string; newInquiries: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const items: NavItem[] = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { href: '/admin/products', label: 'Products', icon: Package },
    { href: '/admin/categories', label: 'Categories', icon: Layers },
    { href: '/admin/inquiries', label: 'Inquiries', icon: Inbox, badge: newInquiries },
    { href: '/admin/settings', label: 'Site settings', icon: Settings }
  ];

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + '/');

  async function logout() {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      /* proceed to login anyway */
    }
    window.location.href = '/admin/login';
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="border-b border-white/10 px-5 py-5">
        <Link href="/admin" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="grid h-10 w-10 flex-none place-items-center rounded-md bg-amber-500 text-ink-950">
            <CookingPot className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>
            <span className="block font-display text-xl font-bold uppercase leading-none tracking-[0.06em] text-white">NPS Metals Tower</span>
            <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-400">Admin portal</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin">
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest2 text-steel-500">Manage</p>
        {items.map((item) => {
          const active = isActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active ? 'bg-amber-500 text-ink-950' : 'text-steel-200 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <item.icon className="h-4 w-4 flex-none" aria-hidden="true" />
                {item.label}
              </span>
              {!!item.badge && item.badge > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold leading-none ${
                    active ? 'bg-ink-950 text-amber-400' : 'bg-amber-500 text-ink-950'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}

        <div className="pt-4">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest2 text-steel-500">Website</p>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-steel-200 transition hover:bg-white/5 hover:text-white"
          >
            <span className="flex items-center gap-3">
              <ExternalLink className="h-4 w-4 flex-none" aria-hidden="true" />
              View public site
            </span>
          </a>
        </div>
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="rounded-lg bg-white/5 px-3 py-2.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-steel-500">Signed in as</p>
          <p className="mt-0.5 truncate text-xs font-semibold text-steel-100" title={email}>
            {email}
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          disabled={loggingOut}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2.5 text-sm font-semibold text-steel-100 transition hover:border-red-400/60 hover:bg-red-500/10 hover:text-red-200 disabled:opacity-60"
        >
          {loggingOut ? <Spinner className="h-4 w-4" /> : <LogOut className="h-4 w-4" aria-hidden="true" />}
          {loggingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-white/10 bg-ink-900 px-4 py-3 text-white lg:hidden">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-amber-500 text-ink-950">
            <CookingPot className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-display text-base font-bold uppercase leading-none tracking-[0.06em]">NPS Metals Tower</span>
          <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-400">Admin</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="grid h-9 w-9 place-items-center rounded-md border border-white/15 text-white transition hover:border-amber-400 hover:text-amber-300"
          aria-label="Open admin menu"
          aria-expanded={open}
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-white/10 bg-ink-900 lg:block">{sidebarContent}</aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin navigation">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-ink-950/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="animate-fade-up absolute inset-y-0 left-0 w-[280px] max-w-[85vw] bg-ink-900 shadow-industrial">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-4 z-10 grid h-8 w-8 place-items-center rounded-md text-steel-300 transition hover:bg-white/10 hover:text-white"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
