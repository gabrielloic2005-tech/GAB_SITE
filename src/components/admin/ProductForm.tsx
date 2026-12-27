'use client';

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Check,
  ImagePlus,
  Info,
  Link2,
  RefreshCw,
  Save,
  Trash2,
  TriangleAlert,
  Upload,
  X
} from 'lucide-react';
import { slugify } from '@/lib/text';
import { STOCK_META, STOCK_STATUSES, UNIT_OPTIONS, isStockStatus, isUnit, type StockStatus } from '@/lib/constants';
import type { AdminProductDTO } from '@/lib/admin-types';
import { Spinner, Toast, type ToastState } from './feedback';

type CategoryOption = { id: string; name: string };

const MAX_FILES = 6;
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

type Props = {
  mode: 'create' | 'edit';
  categories: CategoryOption[];
  product?: AdminProductDTO;
};

export function ProductForm({ mode, categories, product }: Props) {
  const router = useRouter();
  const [name, setName] = useState(product?.name ?? '');
  const [slug, setSlug] = useState(product?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(mode === 'edit');
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? categories[0]?.id ?? '');
  const [grade, setGrade] = useState(product?.grade ?? '');
  const [dimensions, setDimensions] = useState(product?.dimensions ?? '');
  const [finish, setFinish] = useState(product?.finish ?? '');
  const [unit, setUnit] = useState<string>(product?.unit ?? 'piece');
  const [indicativeRate, setIndicativeRate] = useState(
    product?.indicativeRate !== null && product?.indicativeRate !== undefined ? String(product.indicativeRate) : ''
  );
  const [showPrice, setShowPrice] = useState(product?.showPrice ?? true);
  const [stockStatus, setStockStatus] = useState<StockStatus>(
    product && isStockStatus(product.stockStatus) ? product.stockStatus : 'IN_STOCK'
  );
  const [description, setDescription] = useState(product?.description ?? '');
  const [technicalNotes, setTechnicalNotes] = useState(product?.technicalNotes ?? '');
  const [isActive, setIsActive] = useState(product?.isActive ?? true);
  const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? false);
  const [sortOrder, setSortOrder] = useState(String(product?.sortOrder ?? 0));

  const [existingImages, setExistingImages] = useState(product?.images ?? []);
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [newFiles, setNewFiles] = useState<{ file: File; preview: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const newFilesRef = useRef(newFiles);
  newFilesRef.current = newFiles;

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  useEffect(() => {
    return () => {
      for (const nf of newFilesRef.current) URL.revokeObjectURL(nf.preview);
    };
  }, []);

  function clearError(key: string) {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function handleNameChange(value: string) {
    setName(value);
    clearError('name');
    if (!slugTouched) {
      setSlug(slugify(value));
      clearError('slug');
    }
  }

  function regenerateSlug() {
    setSlug(slugify(name));
    setSlugTouched(false);
    clearError('slug');
  }

  const keptExisting = existingImages.filter((img) => !removedIds.includes(img.id));
  const totalImages = keptExisting.length + newFiles.length;

  function toggleRemoveExisting(id: string) {
    clearError('images');
    setRemovedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function handleFilesSelected(e: ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files || []);
    e.target.value = '';
    if (picked.length === 0) return;

    const accepted: { file: File; preview: string }[] = [];
    const problems: string[] = [];
    let slots = MAX_FILES - totalImages;

    for (const file of picked) {
      if (!ALLOWED.includes(file.type)) {
        problems.push(`${file.name}: only JPEG, PNG or WebP images are allowed.`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        problems.push(`${file.name}: larger than 5 MB.`);
        continue;
      }
      if (slots <= 0) {
        problems.push(`${file.name}: limit of ${MAX_FILES} images per product reached.`);
        continue;
      }
      accepted.push({ file, preview: URL.createObjectURL(file) });
      slots -= 1;
    }

    if (accepted.length > 0) setNewFiles((prev) => [...prev, ...accepted]);
    if (problems.length > 0) setErrors((prev) => ({ ...prev, images: problems.join(' ') }));
    else clearError('images');
  }

  function removeNewFile(index: number) {
    setNewFiles((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((_, i) => i !== index);
    });
    clearError('images');
  }

  function validate(): Record<string, string> {
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = 'Product name is required (at least 2 characters).';
    if (!slug.trim()) errs.slug = 'Slug is required — enter a name or type a slug.';
    else if (!slugify(slug)) errs.slug = 'Slug can only contain letters, numbers and hyphens.';
    if (!categoryId) errs.categoryId = 'Please choose a category.';
    if (indicativeRate.trim() !== '') {
      const rate = Number(indicativeRate);
      if (!Number.isFinite(rate) || rate < 0) errs.indicativeRate = 'Enter a valid price of ₹0 or more, or leave blank.';
    }
    return errs;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const localErrors = validate();
    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      setFormError('Please fix the highlighted fields before saving.');
      const firstKey = Object.keys(localErrors)[0];
      document.getElementById(`pf-${firstKey}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setErrors({});
    setSaving(true);

    const fd = new FormData();
    fd.set('name', name.trim());
    fd.set('slug', slug.trim());
    fd.set('categoryId', categoryId);
    fd.set('grade', grade.trim());
    fd.set('dimensions', dimensions.trim());
    fd.set('finish', finish.trim());
    fd.set('unit', unit);
    fd.set('indicativeRate', indicativeRate.trim());
    fd.set('showPrice', showPrice ? 'true' : 'false');
    fd.set('stockStatus', stockStatus);
    fd.set('description', description.trim());
    fd.set('technicalNotes', technicalNotes.trim());
    fd.set('isActive', isActive ? 'true' : 'false');
    fd.set('isFeatured', isFeatured ? 'true' : 'false');
    fd.set('sortOrder', sortOrder.trim() || '0');
    if (mode === 'edit') {
      for (const id of removedIds) fd.append('removeImageIds', id);
    }
    for (const nf of newFiles) fd.append('images', nf.file);

    try {
      const url = mode === 'create' ? '/api/admin/products' : `/api/admin/products/${product!.id}`;
      const res = await fetch(url, { method: mode === 'create' ? 'POST' : 'PATCH', body: fd });
      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        errors?: Record<string, string>;
        product?: AdminProductDTO;
      };
      if (!res.ok || !data.ok) {
        if (data.errors) setErrors(data.errors);
        setFormError(data.error || 'Could not save the product. Please try again.');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      setToast({ kind: 'success', message: mode === 'create' ? 'Product created and published.' : 'Product changes saved.' });
      router.push('/admin/products');
      router.refresh();
    } catch {
      setFormError('Network error. Please check your connection and try again.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-xs font-semibold text-steel-500 transition hover:text-ink-900">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to products
          </Link>
          <h1 className="mt-2 font-display text-3xl font-semibold uppercase tracking-wide text-ink-900 sm:text-4xl">
            {mode === 'create' ? 'Add product' : 'Edit product'}
          </h1>
          <p className="mt-1.5 text-sm text-steel-600">
            {mode === 'create'
              ? 'New products go live on the website as soon as you save (unless you switch visibility off).'
              : `Editing “${product?.name}”. Changes reflect on the public site immediately.`}
          </p>
        </div>
        <div className="flex flex-none gap-2.5">
          <Link href="/admin/products" className="btn btn-outline btn-sm">
            Cancel
          </Link>
          <button type="submit" disabled={saving} className="btn btn-amber btn-sm">
            {saving ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" aria-hidden="true" />}
            {saving ? 'Saving…' : mode === 'create' ? 'Create product' : 'Save changes'}
          </button>
        </div>
      </div>

      {formError && (
        <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
          <TriangleAlert className="mt-0.5 h-4 w-4 flex-none" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* Main column */}
        <div className="space-y-6">
          {/* Basic details */}
          <section className="card-industrial overflow-hidden">
            <div className="border-b border-steel-200 bg-steel-50 px-5 py-3.5">
              <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-ink-900">Basic details</h2>
            </div>
            <div className="grid gap-5 p-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="pf-name" className="field-label">
                  Product name <span className="text-amber-600">*</span>
                </label>
                <input
                  id="pf-name"
                  type="text"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className={`field-input ${errors.name ? 'field-input-error' : ''}`}
                  placeholder="e.g. Stainless Steel Pressure Cooker — 5 L"
                  maxLength={140}
                  aria-invalid={errors.name ? 'true' : undefined}
                />
                {errors.name ? <p className="mt-1.5 text-xs font-medium text-red-600">{errors.name}</p> : null}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="pf-slug" className="field-label">
                  URL slug <span className="text-amber-600">*</span>
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-steel-400">/products/</span>
                    <input
                      id="pf-slug"
                      type="text"
                      value={slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setSlug(e.target.value);
                        clearError('slug');
                      }}
                      onBlur={() => setSlug(slugify(slug))}
                      className={`field-input pl-[78px] font-mono text-[13px] ${errors.slug ? 'field-input-error' : ''}`}
                      placeholder="stainless-steel-pressure-cooker-5l"
                      maxLength={100}
                      aria-invalid={errors.slug ? 'true' : undefined}
                    />
                  </div>
                  <button type="button" onClick={regenerateSlug} className="btn btn-outline btn-sm flex-none" title="Regenerate slug from product name">
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> From name
                  </button>
                </div>
                {errors.slug ? (
                  <p className="mt-1.5 text-xs font-medium text-red-600">{errors.slug}</p>
                ) : (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-steel-500">
                    <Link2 className="h-3.5 w-3.5 flex-none" aria-hidden="true" />
                    {slugTouched
                      ? 'Customised slug. A duplicate automatically gets a numeric suffix when saved.'
                      : 'Auto-generated from the name. Edit to customise; duplicates get a numeric suffix.'}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="pf-categoryId" className="field-label">
                  Category <span className="text-amber-600">*</span>
                </label>
                <select
                  id="pf-categoryId"
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    clearError('categoryId');
                  }}
                  className={`field-input ${errors.categoryId ? 'field-input-error' : ''}`}
                  aria-invalid={errors.categoryId ? 'true' : undefined}
                >
                  <option value="">Select a category…</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {errors.categoryId && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.categoryId}</p>}
              </div>

              <div>
                <label htmlFor="pf-unit" className="field-label">Unit of sale</label>
                <select id="pf-unit" value={unit} onChange={(e) => setUnit(e.target.value)} className="field-input">
                  {UNIT_OPTIONS.map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.label}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-steel-500">Used for the rate suffix and quantity hints on the website.</p>
              </div>

              <div>
                <label htmlFor="pf-grade" className="field-label">Material / grade</label>
                <input
                  id="pf-grade"
                  type="text"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="field-input"
                  placeholder="e.g. Stainless steel (SS 304) · Triply"
                  maxLength={100}
                />
              </div>

              <div>
                <label htmlFor="pf-finish" className="field-label">Finish</label>
                <input
                  id="pf-finish"
                  type="text"
                  value={finish}
                  onChange={(e) => setFinish(e.target.value)}
                  className="field-input"
                  placeholder="e.g. Mirror polish · Induction ready"
                  maxLength={100}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="pf-dimensions" className="field-label">Size / capacity</label>
                <input
                  id="pf-dimensions"
                  type="text"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  className="field-input"
                  placeholder="e.g. 5 L · 24 cm base"
                  maxLength={180}
                />
                <p className="mt-1.5 text-xs text-steel-500">Shown on product cards and used by the catalog search on the website.</p>
              </div>
            </div>
          </section>

          {/* Description */}
          <section className="card-industrial overflow-hidden">
            <div className="border-b border-steel-200 bg-steel-50 px-5 py-3.5">
              <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-ink-900">Description &amp; care notes</h2>
            </div>
            <div className="space-y-5 p-5">
              <div>
                <label htmlFor="pf-description" className="field-label">Product description</label>
                <textarea
                  id="pf-description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="field-input resize-y"
                  placeholder="What is this product used for, what sizes or capacities are ready in stock, and anything the buyer should know…"
                  maxLength={3000}
                />
                <p className="mt-1.5 text-right text-[11px] text-steel-400">{description.length} / 3000</p>
              </div>
              <div>
                <label htmlFor="pf-technicalNotes" className="field-label">Care &amp; specification notes</label>
                <textarea
                  id="pf-technicalNotes"
                  rows={3}
                  value={technicalNotes}
                  onChange={(e) => setTechnicalNotes(e.target.value)}
                  className="field-input resize-y"
                  placeholder="Food-grade SS 304 · Induction compatible · Hand wash recommended. Separate points with a dot (·) or a new line."
                  maxLength={3000}
                />
                <p className="mt-1.5 text-xs text-steel-500">
                  Each point separated by “·” or a new line is shown as a bullet in the Care &amp; specifications panel on the product page.
                </p>
              </div>
            </div>
          </section>

          {/* Images */}
          <section className="card-industrial overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-steel-200 bg-steel-50 px-5 py-3.5">
              <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-ink-900">Product images</h2>
              <span className="text-xs font-semibold text-steel-500">
                {totalImages} / {MAX_FILES}
              </span>
            </div>
            <div className="p-5">
              {existingImages.length === 0 && newFiles.length === 0 ? (
                <div className="rounded-xl border-2 border-dashed border-steel-300 bg-steel-50 px-5 py-8 text-center">
                  <ImagePlus className="mx-auto h-8 w-8 text-steel-400" aria-hidden="true" />
                  <p className="mt-2 text-sm font-semibold text-ink-900">No photos uploaded yet</p>
                  <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-steel-500">
                    Without photos, the website shows an illustration for the product&apos;s kitchen category. Upload JPEG, PNG or
                    WebP images (up to 5 MB each).
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {existingImages.map((img) => {
                    const removed = removedIds.includes(img.id);
                    return (
                      <div
                        key={img.id}
                        className={`group relative aspect-[4/3] overflow-hidden rounded-lg border bg-ink-900 ${
                          removed ? 'border-red-300 opacity-50' : 'border-steel-200'
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/uploads/${img.filename}`} alt={img.alt || ''} className="h-full w-full object-cover" />
                        {removed ? (
                          <div className="absolute inset-0 grid place-items-center bg-ink-950/50 p-2 text-center">
                            <button
                              type="button"
                              onClick={() => toggleRemoveExisting(img.id)}
                              className="rounded-md bg-white px-2.5 py-1.5 text-xs font-semibold text-ink-900 shadow"
                            >
                              Undo remove
                            </button>
                          </div>
                        ) : (
                          <>
                            <span className="absolute left-2 top-2 rounded bg-ink-950/75 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                              Saved
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleRemoveExisting(img.id)}
                              className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-md bg-white/90 text-steel-600 shadow transition hover:bg-red-600 hover:text-white"
                              aria-label="Remove image"
                              title="Remove image (applied on save)"
                            >
                              <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </>
                        )}
                      </div>
                    );
                  })}
                  {newFiles.map((nf, i) => (
                    <div key={nf.preview} className="relative aspect-[4/3] overflow-hidden rounded-lg border border-amber-300 bg-ink-900">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={nf.preview} alt="" className="h-full w-full object-cover" />
                      <span className="absolute left-2 top-2 rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ink-950">
                        New
                      </span>
                      <button
                        type="button"
                        onClick={() => removeNewFile(i)}
                        className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-md bg-white/90 text-steel-600 shadow transition hover:bg-red-600 hover:text-white"
                        aria-label={`Remove ${nf.file.name}`}
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <p className="absolute inset-x-0 bottom-0 truncate bg-ink-950/70 px-2 py-1 text-[10px] text-white">{nf.file.name}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <input
                  ref={fileInputRef}
                  id="pf-images"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="sr-only"
                  onChange={handleFilesSelected}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={totalImages >= MAX_FILES}
                  className="btn btn-outline btn-sm"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  {totalImages >= MAX_FILES ? 'Image limit reached' : 'Choose images'}
                </button>
                <p className="text-xs text-steel-500">JPEG, PNG or WebP · max 5 MB each · up to {MAX_FILES} per product</p>
              </div>
              {removedIds.length > 0 && (
                <p className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  <Trash2 className="mt-0.5 h-3.5 w-3.5 flex-none" aria-hidden="true" />
                  {removedIds.length} saved image{removedIds.length === 1 ? '' : 's'} will be deleted from the server when you save.
                </p>
              )}
              {errors.images && (
                <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700" role="alert">
                  {errors.images}
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Side column */}
        <div className="space-y-6">
          {/* Pricing */}
          <section className="card-industrial overflow-hidden">
            <div className="border-b border-steel-200 bg-steel-50 px-5 py-3.5">
              <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-ink-900">Pricing</h2>
            </div>
            <div className="space-y-4 p-5">
              <div>
                <label htmlFor="pf-indicativeRate" className="field-label">Indicative price (₹)</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-steel-500">₹</span>
                  <input
                    id="pf-indicativeRate"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={indicativeRate}
                    onChange={(e) => {
                      setIndicativeRate(e.target.value);
                      clearError('indicativeRate');
                    }}
                    className={`field-input pl-8 ${errors.indicativeRate ? 'field-input-error' : ''}`}
                    placeholder="Leave blank for price on request"
                    aria-invalid={errors.indicativeRate ? 'true' : undefined}
                  />
                </div>
                {errors.indicativeRate ? (
                  <p className="mt-1.5 text-xs font-medium text-red-600">{errors.indicativeRate}</p>
                ) : (
                  <p className="mt-1.5 text-xs text-steel-500">
                    Price per {isUnit(unit) ? (UNIT_OPTIONS.find((u) => u.value === unit)?.rateSuffix.replace('per ', '') ?? unit) : unit} · excludes GST &amp; freight
                  </p>
                )}
              </div>

              <ToggleRow
                label="Show indicative price on website"
                hint={showPrice ? 'The price is displayed publicly when set.' : 'Public site shows “Price on request”.'}
                checked={showPrice}
                onChange={(v) => setShowPrice(v)}
              />
            </div>
          </section>

          {/* Availability */}
          <section className="card-industrial overflow-hidden">
            <div className="border-b border-steel-200 bg-steel-50 px-5 py-3.5">
              <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-ink-900">Availability</h2>
            </div>
            <div className="space-y-2 p-5" role="radiogroup" aria-label="Stock status">
              {STOCK_STATUSES.map((s) => {
                const meta = STOCK_META[s];
                const selected = stockStatus === s;
                return (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setStockStatus(s)}
                    className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition ${
                      selected ? 'border-ink-900 bg-ink-900 text-white shadow-card' : 'border-steel-200 bg-white hover:border-steel-300'
                    }`}
                  >
                    <span className={`mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full border-2 ${selected ? 'border-amber-400 bg-amber-400 text-ink-950' : 'border-steel-300'}`}>
                      {selected && <Check className="h-3 w-3" aria-hidden="true" />}
                    </span>
                    <span>
                      <span className={`block text-sm font-semibold leading-tight ${selected ? 'text-white' : 'text-ink-900'}`}>{meta.label}</span>
                      <span className={`mt-0.5 block text-xs leading-snug ${selected ? 'text-steel-300' : 'text-steel-500'}`}>{meta.description}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Visibility */}
          <section className="card-industrial overflow-hidden">
            <div className="border-b border-steel-200 bg-steel-50 px-5 py-3.5">
              <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-ink-900">Visibility &amp; ordering</h2>
            </div>
            <div className="space-y-4 p-5">
              <ToggleRow
                label="Live on website"
                hint={isActive ? 'Visible in the public catalog and search.' : 'Hidden from visitors. Still visible here in admin.'}
                checked={isActive}
                onChange={(v) => setIsActive(v)}
              />
              <ToggleRow
                label="Feature on home page"
                hint={isFeatured ? 'Highlighted in the “Featured kitchenware” section.' : 'Shown in normal catalog order only.'}
                checked={isFeatured}
                onChange={(v) => setIsFeatured(v)}
              />
              <div>
                <label htmlFor="pf-sortOrder" className="field-label">Sort order</label>
                <input
                  id="pf-sortOrder"
                  type="number"
                  step="1"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="field-input"
                />
                <p className="mt-1.5 text-xs text-steel-500">Lower numbers appear first within the same view.</p>
              </div>
            </div>
          </section>

          <div className="rounded-xl border border-steel-200 bg-white p-4 text-xs leading-relaxed text-steel-500">
            <p className="flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 flex-none text-amber-600" aria-hidden="true" />
              Inline toggles on the Products list (live switch, stock status, featured star) save instantly without opening this
              form.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom action bar */}
      <div className="sticky bottom-0 z-20 -mx-4 flex items-center justify-between gap-3 border-t border-steel-200 bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <p className="hidden text-xs text-steel-500 sm:block">
          {mode === 'create' ? 'The product is created immediately when you save.' : 'Changes reflect on the public site immediately.'}
        </p>
        <div className="flex w-full justify-end gap-2.5 sm:w-auto">
          <Link href="/admin/products" className="btn btn-outline btn-sm flex-1 sm:flex-none">
            Cancel
          </Link>
          <button type="submit" disabled={saving} className="btn btn-amber btn-sm flex-1 sm:flex-none">
            {saving ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" aria-hidden="true" />}
            {saving ? 'Saving…' : mode === 'create' ? 'Create product' : 'Save changes'}
          </button>
        </div>
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </form>
  );
}

function ToggleRow({
  label,
  hint,
  checked,
  onChange
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-semibold leading-tight text-ink-900">{label}</p>
        <p className="mt-1 text-xs leading-snug text-steel-500">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 flex-none items-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 ${
          checked ? 'bg-emerald-500' : 'bg-steel-300'
        }`}
      >
        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
    </div>
  );
}
