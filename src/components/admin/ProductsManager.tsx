'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Star,
  Trash2,
  TriangleAlert
} from 'lucide-react';
import { formatINR } from '@/lib/format';
import { STOCK_META, STOCK_STATUSES, UNIT_RATE_SUFFIX, isStockStatus } from '@/lib/constants';
import type { AdminProductDTO } from '@/lib/admin-types';
import { ProductArt } from '@/components/public/ProductArt';
import { Modal, Spinner, Toast, type ToastState } from './feedback';

type CategoryOption = { id: string; name: string };

const STOCK_FILTERS = [
  { value: '', label: 'All stock levels' },
  { value: 'attention', label: 'Needs attention (low / on order)' },
  { value: 'IN_STOCK', label: 'In Stock' },
  { value: 'LOW_STOCK', label: 'Low Stock' },
  { value: 'ON_ORDER', label: 'On Order' }
];

export function ProductsManager({
  initialProducts,
  categories,
  initialStock = ''
}: {
  initialProducts: AdminProductDTO[];
  categories: CategoryOption[];
  initialStock?: string;
}) {
  const router = useRouter();
  const [products, setProducts] = useState<AdminProductDTO[]>(initialProducts);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stockFilter, setStockFilter] = useState(STOCK_FILTERS.some((s) => s.value === initialStock) ? initialStock : '');
  const [fetching, setFetching] = useState(false);
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set());
  const [deleteTarget, setDeleteTarget] = useState<AdminProductDTO | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const closeToast = useCallback(() => setToast(null), []);
  const firstRun = useRef(true);
  const requestSeq = useRef(0);

  /* Fetch filtered list from the API whenever search / category changes (debounced). */
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    const seq = ++requestSeq.current;
    const timer = window.setTimeout(async () => {
      setFetching(true);
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set('q', query.trim());
        if (categoryFilter) params.set('categoryId', categoryFilter);
        const res = await fetch(`/api/admin/products${params.toString() ? `?${params.toString()}` : ''}`, { cache: 'no-store' });
        if (res.status === 401) {
          window.location.href = '/admin/login';
          return;
        }
        const data = (await res.json().catch(() => ({}))) as { products?: AdminProductDTO[]; error?: string };
        if (seq !== requestSeq.current) return;
        if (res.ok && data.products) {
          setProducts(data.products);
        } else {
          setToast({ kind: 'error', message: data.error || 'Could not load products.' });
        }
      } catch {
        if (seq === requestSeq.current) setToast({ kind: 'error', message: 'Network error while loading products.' });
      } finally {
        if (seq === requestSeq.current) setFetching(false);
      }
    }, 280);
    return () => window.clearTimeout(timer);
  }, [query, categoryFilter]);

  const visible = useMemo(() => {
    if (!stockFilter) return products;
    if (stockFilter === 'attention') return products.filter((p) => p.stockStatus === 'LOW_STOCK' || p.stockStatus === 'ON_ORDER');
    return products.filter((p) => p.stockStatus === stockFilter);
  }, [products, stockFilter]);

  const hasFilters = !!(query.trim() || categoryFilter || stockFilter);

  function setBusy(id: string, busy: boolean) {
    setBusyIds((prev) => {
      const next = new Set(prev);
      if (busy) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  /** Optimistically patch a product field (inline toggles). */
  async function patchProduct(product: AdminProductDTO, patch: Partial<Pick<AdminProductDTO, 'isActive' | 'isFeatured' | 'stockStatus'>>, successMessage: string) {
    const previous = products;
    setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, ...patch } : p)));
    setBusy(product.id, true);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch)
      });
      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; product?: AdminProductDTO };
      if (!res.ok || !data.ok) {
        setProducts(previous);
        setToast({ kind: 'error', message: data.error || 'Update failed. Please try again.' });
        return;
      }
      if (data.product) {
        setProducts((prev) => prev.map((p) => (p.id === product.id ? data.product! : p)));
      }
      setToast({ kind: 'success', message: successMessage });
      router.refresh();
    } catch {
      setProducts(previous);
      setToast({ kind: 'error', message: 'Network error. The change was not saved.' });
    } finally {
      setBusy(product.id, false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${deleteTarget.id}`, { method: 'DELETE' });
      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setToast({ kind: 'error', message: data.error || 'Could not delete the product.' });
        return;
      }
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setToast({ kind: 'success', message: `Deleted “${deleteTarget.name}”.` });
      setDeleteTarget(null);
      router.refresh();
    } catch {
      setToast({ kind: 'error', message: 'Network error. The product was not deleted.' });
    } finally {
      setDeleting(false);
    }
  }

  function clearFilters() {
    setQuery('');
    setCategoryFilter('');
    setStockFilter('');
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-amber-600">Catalog</p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold uppercase tracking-wide text-ink-900 sm:text-4xl">Products</h1>
          <p className="mt-1.5 text-sm text-steel-600">
            Add products, update prices and availability, or hide items from the public catalog.
          </p>
        </div>
        <Link href="/admin/products/new" className="btn btn-amber btn-sm self-start sm:self-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add product
        </Link>
      </div>

      {/* Filters + table */}
      <section className="card-industrial overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-steel-200 bg-steel-50 p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel-400" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, material, size or slug…"
              className="field-input pl-9"
              aria-label="Search products"
              autoComplete="off"
            />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="field-input sm:w-56"
              aria-label="Filter by category"
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="field-input sm:w-64"
              aria-label="Filter by stock level"
            >
              {STOCK_FILTERS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            {hasFilters && (
              <button type="button" onClick={clearFilters} className="btn btn-outline btn-sm flex-none">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-b border-steel-100 px-4 py-2.5 text-xs text-steel-500">
          <span>
            Showing <strong className="text-ink-900">{visible.length}</strong> of {products.length} loaded product{products.length === 1 ? '' : 's'}
          </span>
          {fetching && (
            <span className="inline-flex items-center gap-1.5 text-amber-700">
              <Spinner className="h-3.5 w-3.5" /> Refreshing…
            </span>
          )}
        </div>

        {visible.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-steel-100 text-steel-500">
              <Package className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-xl font-semibold uppercase tracking-wide text-ink-900">
              {products.length === 0 && !hasFilters ? 'No products yet' : 'No products match these filters'}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-steel-500">
              {products.length === 0 && !hasFilters
                ? 'Add your first product and it will appear on the public catalog immediately.'
                : 'Try a different search term, category or stock level.'}
            </p>
            <div className="mt-5 flex justify-center gap-2.5">
              {hasFilters && (
                <button type="button" onClick={clearFilters} className="btn btn-outline btn-sm">
                  Clear filters
                </button>
              )}
              <Link href="/admin/products/new" className="btn btn-amber btn-sm">
                <Plus className="h-4 w-4" aria-hidden="true" /> Add product
              </Link>
            </div>
          </div>
        ) : (
          <div className="thin-scroll overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-steel-200 bg-white text-[11px] font-bold uppercase tracking-wider text-steel-500">
                  <th className="px-4 py-3">Product</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">Indicative price</th>
                  <th className="px-3 py-3">Stock status</th>
                  <th className="px-3 py-3 text-center">Live</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-steel-100">
                {visible.map((p) => {
                  const busy = busyIds.has(p.id);
                  return (
                    <tr key={p.id} className={`align-middle transition ${busy ? 'opacity-60' : 'hover:bg-steel-50/70'}`}>
                      <td className="w-[38%] max-w-0 px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-14 w-[72px] flex-none overflow-hidden rounded-md border border-steel-200 bg-ink-900">
                            {p.images[0] ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={`/uploads/${p.images[0].filename}`} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <ProductArt categorySlug={p.category.slug} className="h-full w-full" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <Link href={`/admin/products/${p.id}`} className="truncate font-semibold text-ink-900 hover:text-amber-700">
                                {p.name}
                              </Link>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  patchProduct(p, { isFeatured: !p.isFeatured }, p.isFeatured ? 'Removed from featured products.' : 'Added to featured products.')
                                }
                                className={`rounded p-0.5 transition ${p.isFeatured ? 'text-amber-500 hover:text-amber-600' : 'text-steel-300 hover:text-amber-500'}`}
                                title={p.isFeatured ? 'Featured on home page — click to remove' : 'Not featured — click to feature on home page'}
                                aria-label={p.isFeatured ? 'Remove from featured' : 'Mark as featured'}
                                aria-pressed={p.isFeatured}
                              >
                                <Star className="h-4 w-4" fill={p.isFeatured ? 'currentColor' : 'none'} aria-hidden="true" />
                              </button>
                            </div>
                            <p className="mt-0.5 truncate font-mono text-[11px] text-steel-400">/{p.slug}</p>
                            <p className="mt-1 truncate text-xs text-steel-500">
                              {[p.grade, p.dimensions].filter(Boolean).join(' · ') || 'No material / size specified'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span className="inline-flex rounded-md border border-steel-200 bg-steel-50 px-2 py-1 text-xs font-medium text-steel-600">
                          {p.category.name}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        {p.showPrice && p.indicativeRate !== null ? (
                          <div>
                            <p className="font-semibold text-ink-900">{formatINR(p.indicativeRate)}</p>
                            <p className="text-xs text-steel-500">{UNIT_RATE_SUFFIX[p.unit] || `per ${p.unit}`}</p>
                          </div>
                        ) : (
                          <div>
                            <p className="font-medium text-steel-600">{p.showPrice ? 'No price set' : 'Price hidden'}</p>
                            <p className="text-xs text-steel-400">Public: {p.showPrice ? 'price hidden if blank' : '“Price on request”'}</p>
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <select
                          value={p.stockStatus}
                          disabled={busy}
                          onChange={(e) => {
                            const next = e.target.value;
                            if (!isStockStatus(next)) return;
                            patchProduct(p, { stockStatus: next }, `Stock status updated to ${STOCK_META[next].label}.`);
                          }}
                          aria-label={`Stock status for ${p.name}`}
                          className={`cursor-pointer rounded-md border px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                            isStockStatus(p.stockStatus) ? STOCK_META[p.stockStatus].badge : 'border-steel-200 bg-white text-ink-900'
                          }`}
                        >
                          {STOCK_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {STOCK_META[s].label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-3 text-center">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={p.isActive}
                          aria-label={`${p.isActive ? 'Hide' : 'Show'} ${p.name} on the public site`}
                          disabled={busy}
                          onClick={() => patchProduct(p, { isActive: !p.isActive }, p.isActive ? `“${p.name}” hidden from the public site.` : `“${p.name}” is now live.`)}
                          className={`relative inline-flex h-6 w-11 flex-none items-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 ${
                            p.isActive ? 'bg-emerald-500' : 'bg-steel-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${p.isActive ? 'translate-x-6' : 'translate-x-1'}`}
                          />
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/products/${p.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="grid h-8 w-8 place-items-center rounded-md border border-steel-200 text-steel-500 transition hover:border-ink-900 hover:text-ink-900"
                            title="View on public site"
                            aria-label={`View ${p.name} on the public site`}
                          >
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                          <Link
                            href={`/admin/products/${p.id}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-steel-200 px-2.5 text-xs font-semibold text-ink-900 transition hover:border-ink-900"
                            aria-label={`Edit ${p.name}`}
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(p)}
                            className="grid h-8 w-8 place-items-center rounded-md border border-steel-200 text-steel-500 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                            title="Delete product"
                            aria-label={`Delete ${p.name}`}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Delete confirmation */}
      <Modal open={!!deleteTarget} title="Delete product?" onClose={() => (!deleting ? setDeleteTarget(null) : undefined)}>
        {deleteTarget && (
          <div className="p-5">
            <div className="flex items-start gap-3.5">
              <span className="grid h-11 w-11 flex-none place-items-center rounded-full bg-red-100 text-red-600">
                <TriangleAlert className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-semibold leading-snug text-ink-900">{deleteTarget.name}</p>
                <p className="mt-1 text-sm leading-relaxed text-steel-600">
                  This removes the product and its uploaded images from the website. Past inquiries keep their product name for
                  reference. <strong className="text-ink-900">This cannot be undone.</strong>
                </p>
                <p className="mt-2 text-xs text-steel-500">
                  Prefer to keep the record? Edit the product and switch <strong>Live on website</strong> off instead.
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setDeleteTarget(null)} disabled={deleting}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-sm bg-red-600 text-white hover:bg-red-700"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? <Spinner className="h-4 w-4" /> : <Trash2 className="h-4 w-4" aria-hidden="true" />}
                {deleting ? 'Deleting…' : 'Delete product'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Toast toast={toast} onClose={closeToast} />
    </div>
  );
}
