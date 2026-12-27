import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Inbox,
  Layers,
  Package,
  Plus,
  Settings,
  TrendingUp
} from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { formatIST, istMonthBounds } from '@/lib/format';
import { INQUIRY_STATUS_META, SOURCE_LABELS, STOCK_META, isInquiryStatus, isStockStatus } from '@/lib/constants';
import { toInquiryDTO } from '@/lib/admin-types';
import { StockBadge } from '@/components/public/StockBadge';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Dashboard'
};

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  const month = istMonthBounds();

  const [activeProducts, totalProducts, lowStockCount, onOrderCount, newInquiries, monthInquiries, recentInquiries, lowStockItems] =
    await Promise.all([
      prisma.product.count({ where: { isActive: true } }),
      prisma.product.count(),
      prisma.product.count({ where: { isActive: true, stockStatus: 'LOW_STOCK' } }),
      prisma.product.count({ where: { isActive: true, stockStatus: 'ON_ORDER' } }),
      prisma.inquiry.count({ where: { status: 'NEW' } }),
      prisma.inquiry.count({ where: { createdAt: { gte: month.start, lt: month.end } } }),
      prisma.inquiry.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { product: { select: { id: true, name: true, slug: true } } }
      }),
      prisma.product.findMany({
        where: { isActive: true, stockStatus: { in: ['LOW_STOCK', 'ON_ORDER'] } },
        orderBy: { updatedAt: 'desc' },
        take: 5,
        include: { category: { select: { name: true } } }
      })
    ]);

  const recent = recentInquiries.map(toInquiryDTO);
  const monthLabel = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date());

  const cards = [
    {
      label: 'Active products',
      value: activeProducts,
      hint: `${totalProducts - activeProducts} hidden · ${totalProducts} total`,
      icon: Package,
      href: '/admin/products',
      accent: 'bg-ink-900 text-amber-400'
    },
    {
      label: 'Low stock / on order',
      value: lowStockCount + onOrderCount,
      hint: `${lowStockCount} low stock · ${onOrderCount} on order`,
      icon: AlertTriangle,
      href: '/admin/products?stock=attention',
      accent: 'bg-amber-500 text-ink-950'
    },
    {
      label: 'New inquiries',
      value: newInquiries,
      hint: 'Waiting for a first response',
      icon: Inbox,
      href: '/admin/inquiries?status=NEW',
      accent: 'bg-sky-600 text-white'
    },
    {
      label: 'Inquiries this month',
      value: monthInquiries,
      hint: monthLabel,
      icon: TrendingUp,
      href: '/admin/inquiries',
      accent: 'bg-emerald-600 text-white'
    }
  ];

  const shortcuts = [
    { href: '/admin/products/new', label: 'Add a product', desc: 'Publish a new product', icon: Plus },
    { href: '/admin/categories', label: 'Manage categories', desc: 'Create, reorder or merge categories', icon: Layers },
    { href: '/admin/inquiries', label: 'Review inquiries', desc: 'Follow up on open enquiries', icon: Inbox },
    { href: '/admin/settings', label: 'Site settings', desc: 'Hours, phone, announcement', icon: Settings }
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-amber-600">Overview</p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold uppercase tracking-wide text-ink-900 sm:text-4xl">Dashboard</h1>
          <p className="mt-1.5 text-sm text-steel-600">
            Welcome back{session?.email ? `, ${session.email}` : ''}. Here&apos;s what&apos;s happening at the store.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/admin/products/new" className="btn btn-amber btn-sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add product
          </Link>
          <a href="/" target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            View site
          </a>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="group card-industrial flex flex-col p-5 transition duration-200 hover:-translate-y-0.5 hover:border-ink-900/30 hover:shadow-industrial"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-steel-500">{card.label}</p>
              <span className={`grid h-10 w-10 flex-none place-items-center rounded-lg ${card.accent}`}>
                <card.icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-2 font-display text-[42px] font-semibold leading-none text-ink-900">{card.value}</p>
            <p className="mt-2.5 flex items-center justify-between gap-2 text-xs text-steel-500">
              <span>{card.hint}</span>
              <ArrowUpRight className="h-4 w-4 text-steel-400 transition group-hover:text-amber-600" aria-hidden="true" />
            </p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.45fr_0.85fr]">
        {/* Recent inquiries */}
        <section className="card-industrial overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-steel-200 px-5 py-4">
            <div>
              <h2 className="font-display text-xl font-semibold uppercase tracking-wide text-ink-900">Recent inquiries</h2>
              <p className="mt-0.5 text-xs text-steel-500">Latest 5 enquiries received from the website</p>
            </div>
            <Link href="/admin/inquiries" className="inline-flex items-center gap-1 text-sm font-semibold text-amber-700 transition hover:text-amber-800">
              View all <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="font-display text-xl font-semibold uppercase tracking-wide text-ink-900">No inquiries yet</p>
              <p className="mx-auto mt-1.5 max-w-sm text-sm text-steel-500">
                When a customer submits the quote form or a product enquiry, it will appear here with status New.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-steel-100">
              {recent.map((inq) => {
                const statusMeta = isInquiryStatus(inq.status) ? INQUIRY_STATUS_META[inq.status] : INQUIRY_STATUS_META.NEW;
                return (
                  <li key={inq.id}>
                    <Link
                      href={`/admin/inquiries?open=${inq.id}`}
                      className="flex flex-col gap-2.5 px-5 py-4 transition hover:bg-steel-50 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-ink-900">{inq.name}</p>
                          {inq.company && <span className="text-sm text-steel-500">· {inq.company}</span>}
                          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold leading-none ${statusMeta.badge}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} aria-hidden="true" />
                            {statusMeta.label}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-sm text-steel-600">
                          {inq.product ? inq.product.name : inq.productName || 'General enquiry'}
                          {inq.quantity ? ` · ${inq.quantity}` : ''}
                        </p>
                        <p className="mt-0.5 text-xs text-steel-400">
                          {SOURCE_LABELS[inq.source] || inq.source} · {formatIST(inq.createdAt, 'short')} · +91 {inq.phone}
                        </p>
                      </div>
                      <span className="inline-flex flex-none items-center gap-1 text-xs font-semibold text-amber-700">
                        Open <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Side column: stock watch + shortcuts */}
        <div className="space-y-6">
          <section className="card-industrial overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-steel-200 px-5 py-4">
              <div>
                <h2 className="font-display text-xl font-semibold uppercase tracking-wide text-ink-900">Stock watch</h2>
                <p className="mt-0.5 text-xs text-steel-500">Products that are low or arranged on order</p>
              </div>
            </div>
            {lowStockItems.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-steel-500">All active products are marked In Stock.</p>
            ) : (
              <ul className="divide-y divide-steel-100">
                {lowStockItems.map((p) => (
                  <li key={p.id}>
                    <Link href={`/admin/products/${p.id}`} className="flex items-center justify-between gap-3 px-5 py-3 transition hover:bg-steel-50">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink-900">{p.name}</p>
                        <p className="mt-0.5 truncate text-xs text-steel-500">
                          {p.category.name}
                          {p.grade ? ` · ${p.grade}` : ''}
                        </p>
                      </div>
                      <StockBadge status={p.stockStatus} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card-industrial overflow-hidden">
            <div className="border-b border-steel-200 px-5 py-4">
              <h2 className="font-display text-xl font-semibold uppercase tracking-wide text-ink-900">Shortcuts</h2>
            </div>
            <div className="grid grid-cols-2 gap-px bg-steel-200">
              {shortcuts.map((s) => (
                <Link key={s.href} href={s.href} className="group bg-white p-4 transition hover:bg-steel-50">
                  <span className="grid h-9 w-9 place-items-center rounded-md bg-ink-900 text-amber-400 transition group-hover:bg-amber-500 group-hover:text-ink-950">
                    <s.icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <p className="mt-2.5 text-sm font-semibold leading-tight text-ink-900">{s.label}</p>
                  <p className="mt-0.5 text-xs leading-snug text-steel-500">{s.desc}</p>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
