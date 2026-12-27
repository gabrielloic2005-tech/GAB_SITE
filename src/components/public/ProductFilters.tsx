'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, RotateCcw, Search } from 'lucide-react';
import { STOCK_META, STOCK_STATUSES } from '@/lib/constants';

type Props = {
  categories: { id: string; name: string; slug: string; count: number }[];
  grades: string[];
  current: { q: string; category: string; grade: string; stock: string };
};

type Filters = { q: string; category: string; grade: string; stock: string };

export function ProductFilters({ categories, grades, current }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [filters, setFilters] = useState<Filters>(current);

  useEffect(() => {
    setFilters(current);
  }, [current.q, current.category, current.grade, current.stock]);

  function navigate(next: Filters) {
    const params = new URLSearchParams();
    if (next.q.trim()) params.set('q', next.q.trim());
    if (next.category) params.set('category', next.category);
    if (next.grade) params.set('grade', next.grade);
    if (next.stock) params.set('stock', next.stock);
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/products?${qs}` : '/products', { scroll: false });
    });
  }

  function update(patch: Partial<Filters>, immediate = true) {
    const next = { ...filters, ...patch };
    setFilters(next);
    if (immediate) navigate(next);
  }

  const hasAny = !!(filters.q || filters.category || filters.grade || filters.stock);

  return (
    <form
      className="card-industrial overflow-hidden"
      onSubmit={(e) => {
        e.preventDefault();
        navigate(filters);
      }}
      role="search"
      aria-label="Filter products"
    >
      <div className="flex items-center justify-between gap-2 border-b border-steel-200 bg-steel-50 px-4 py-3">
        <p className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-ink-900">Refine products</p>
        {pending && <Loader2 className="h-4 w-4 animate-spin text-amber-600" aria-label="Updating results" />}
      </div>

      <div className="space-y-5 p-4">
        {/* Search */}
        <div>
          <label htmlFor="filter-q" className="field-label">
            Name, size, capacity or brand
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel-400" aria-hidden="true" />
              <input
                id="filter-q"
                type="search"
                value={filters.q}
                onChange={(e) => setFilters({ ...filters, q: e.target.value })}
                placeholder="e.g. kadai, 5 L, Prestige"
                className="field-input pl-9"
                autoComplete="off"
              />
            </div>
            <button type="submit" className="btn btn-dark btn-sm px-3.5" aria-label="Apply search">
              Go
            </button>
          </div>
        </div>

        {/* Category */}
        <fieldset>
          <legend className="field-label">Kitchen category</legend>
          <div className="space-y-1.5">
            <label className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-sm transition hover:bg-steel-50 has-[:checked]:bg-ink-900 has-[:checked]:text-white">
              <span className="flex items-center gap-2.5">
                <input
                  type="radio"
                  name="category"
                  value=""
                  checked={filters.category === ''}
                  onChange={() => update({ category: '' })}
                  className="h-3.5 w-3.5 accent-amber-500"
                />
                All categories
              </span>
            </label>
            {categories.map((c) => (
              <label
                key={c.id}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-sm transition hover:bg-steel-50 has-[:checked]:bg-ink-900 has-[:checked]:text-white"
              >
                <span className="flex items-start gap-2.5">
                  <input
                    type="radio"
                    name="category"
                    value={c.slug}
                    checked={filters.category === c.slug}
                    onChange={() => update({ category: c.slug })}
                    className="mt-0.5 h-3.5 w-3.5 accent-amber-500"
                  />
                  <span>{c.name}</span>
                </span>
                <span className="flex-none rounded-full bg-steel-100 px-2 py-0.5 text-[11px] font-semibold text-steel-600">
                  {c.count}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* Grade */}
        <div>
          <label htmlFor="filter-grade" className="field-label">
            Material / grade
          </label>
          <select
            id="filter-grade"
            value={filters.grade}
            onChange={(e) => update({ grade: e.target.value })}
            className="field-input"
          >
            <option value="">All materials</option>
            {grades.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        {/* Availability */}
        <div>
          <label htmlFor="filter-stock" className="field-label">
            Availability
          </label>
          <select
            id="filter-stock"
            value={filters.stock}
            onChange={(e) => update({ stock: e.target.value })}
            className="field-input"
          >
            <option value="">All availability</option>
            {STOCK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STOCK_META[s].label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            const cleared: Filters = { q: '', category: '', grade: '', stock: '' };
            setFilters(cleared);
            navigate(cleared);
          }}
          disabled={!hasAny && !pending}
          className="btn btn-outline btn-sm w-full"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset filters
        </button>
      </div>
    </form>
  );
}
