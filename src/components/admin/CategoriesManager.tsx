'use client';

import { useCallback, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  FolderPlus,
  Layers,
  Pencil,
  Plus,
  Trash2,
  TriangleAlert,
  X
} from 'lucide-react';
import type { AdminCategoryDTO } from '@/lib/admin-types';
import { Modal, Spinner, Toast, type ToastState } from './feedback';

export function CategoriesManager({ initialCategories }: { initialCategories: AdminCategoryDTO[] }) {
  const router = useRouter();
  const [categories, setCategories] = useState<AdminCategoryDTO[]>(initialCategories);

  /* Create form */
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  /* Inline edit */
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  /* Reorder + toggle */
  const [ordering, setOrdering] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  /* Delete */
  const [deleteTarget, setDeleteTarget] = useState<AdminCategoryDTO | null>(null);
  const [reassignTo, setReassignTo] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [toast, setToast] = useState<ToastState>(null);
  const closeToast = useCallback(() => setToast(null), []);

  function sortByOrder(list: AdminCategoryDTO[]): AdminCategoryDTO[] {
    return [...list].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  }

  async function handleCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCreateError(null);
    if (newName.trim().length < 2) {
      setCreateError('Enter a category name (at least 2 characters).');
      return;
    }
    setCreating(true);
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName.trim(), description: newDescription.trim() })
      });
      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        errors?: Record<string, string>;
        category?: AdminCategoryDTO;
      };
      if (!res.ok || !data.ok || !data.category) {
        setCreateError(data.errors?.name || data.error || 'Could not create the category.');
        return;
      }
      setCategories((prev) => sortByOrder([...prev, data.category!]));
      setNewName('');
      setNewDescription('');
      setToast({ kind: 'success', message: `Category “${data.category.name}” created.` });
      router.refresh();
    } catch {
      setCreateError('Network error. Please try again.');
    } finally {
      setCreating(false);
    }
  }

  function startEdit(c: AdminCategoryDTO) {
    setEditingId(c.id);
    setEditName(c.name);
    setEditDescription(c.description || '');
    setEditError(null);
  }

  async function saveEdit(id: string) {
    setEditError(null);
    if (editName.trim().length < 2) {
      setEditError('Category name must be at least 2 characters.');
      return;
    }
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editName.trim(), description: editDescription.trim() })
      });
      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        errors?: Record<string, string>;
        category?: AdminCategoryDTO;
      };
      if (!res.ok || !data.ok || !data.category) {
        setEditError(data.errors?.name || data.error || 'Could not update the category.');
        return;
      }
      setCategories((prev) => prev.map((c) => (c.id === id ? data.category! : c)));
      setEditingId(null);
      setToast({ kind: 'success', message: 'Category updated.' });
      router.refresh();
    } catch {
      setEditError('Network error. Please try again.');
    } finally {
      setSavingEdit(false);
    }
  }

  async function toggleActive(c: AdminCategoryDTO) {
    const next = !c.isActive;
    setBusyId(c.id);
    setCategories((prev) => prev.map((x) => (x.id === c.id ? { ...x, isActive: next } : x)));
    try {
      const res = await fetch(`/api/admin/categories/${c.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: next })
      });
      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setCategories((prev) => prev.map((x) => (x.id === c.id ? { ...x, isActive: c.isActive } : x)));
        setToast({ kind: 'error', message: data.error || 'Could not update visibility.' });
        return;
      }
      setToast({
        kind: 'success',
        message: next ? `“${c.name}” is now visible on the website.` : `“${c.name}” hidden from the website navigation.`
      });
      router.refresh();
    } catch {
      setCategories((prev) => prev.map((x) => (x.id === c.id ? { ...x, isActive: c.isActive } : x)));
      setToast({ kind: 'error', message: 'Network error. Visibility was not changed.' });
    } finally {
      setBusyId(null);
    }
  }

  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= categories.length || ordering) return;
    const previous = categories;
    const next = [...categories];
    [next[index], next[target]] = [next[target], next[index]];
    const renumbered = next.map((c, i) => ({ ...c, sortOrder: i + 1 }));
    setCategories(renumbered);
    setOrdering(true);
    try {
      const res = await fetch('/api/admin/categories/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: renumbered.map((c) => c.id) })
      });
      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setCategories(previous);
        setToast({ kind: 'error', message: data.error || 'Could not save the new order.' });
        return;
      }
      setToast({ kind: 'success', message: 'Category order saved.' });
      router.refresh();
    } catch {
      setCategories(previous);
      setToast({ kind: 'error', message: 'Network error. Order was not saved.' });
    } finally {
      setOrdering(false);
    }
  }

  function askDelete(c: AdminCategoryDTO) {
    setDeleteTarget(c);
    setReassignTo('');
    setDeleteError(null);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    if (deleteTarget.productCount > 0 && !reassignTo) {
      setDeleteError('Choose a category to move the existing products to.');
      return;
    }
    setDeleting(true);
    setDeleteError(null);
    try {
      const qs = reassignTo ? `?reassignTo=${encodeURIComponent(reassignTo)}` : '';
      const res = await fetch(`/api/admin/categories/${deleteTarget.id}${qs}`, { method: 'DELETE' });
      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; reassigned?: number };
      if (!res.ok || !data.ok) {
        setDeleteError(data.error || 'Could not delete the category.');
        return;
      }
      setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      setToast({
        kind: 'success',
        message:
          data.reassigned && data.reassigned > 0
            ? `Category deleted — ${data.reassigned} product${data.reassigned === 1 ? '' : 's'} moved to the new category.`
            : `Category “${deleteTarget.name}” deleted.`
      });
      setDeleteTarget(null);
      router.refresh();
    } catch {
      setDeleteError('Network error. Please try again.');
    } finally {
      setDeleting(false);
    }
  }

  const otherCategories = deleteTarget ? categories.filter((c) => c.id !== deleteTarget.id) : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="eyebrow text-amber-600">Catalog structure</p>
        <h1 className="mt-1.5 font-display text-3xl font-semibold uppercase tracking-wide text-ink-900 sm:text-4xl">Categories</h1>
        <p className="mt-1.5 max-w-2xl text-sm text-steel-600">
          Kitchen categories organise the public catalog, the product filter and the home page grid. Rename, reorder, hide or merge
          them — changes go live immediately.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_330px]">
        {/* Category list */}
        <section className="card-industrial overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-steel-200 bg-steel-50 px-5 py-3.5">
            <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-ink-900">
              Kitchen categories <span className="ml-1 text-steel-400">({categories.length})</span>
            </h2>
            {ordering && (
              <span className="inline-flex items-center gap-1.5 text-xs text-amber-700">
                <Spinner className="h-3.5 w-3.5" /> Saving order…
              </span>
            )}
          </div>

          {categories.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Layers className="mx-auto h-8 w-8 text-steel-400" aria-hidden="true" />
              <p className="mt-3 font-display text-xl font-semibold uppercase tracking-wide text-ink-900">No categories yet</p>
              <p className="mt-1 text-sm text-steel-500">Create your first kitchen category using the form.</p>
            </div>
          ) : (
            <ul className="divide-y divide-steel-100">
              {categories.map((c, index) => {
                const isEditing = editingId === c.id;
                const busy = busyId === c.id;
                return (
                  <li key={c.id} className={`px-4 py-4 transition sm:px-5 ${busy ? 'opacity-60' : ''}`}>
                    {isEditing ? (
                      <div className="space-y-3">
                        <div>
                          <label htmlFor={`edit-name-${c.id}`} className="field-label">Category name</label>
                          <input
                            id={`edit-name-${c.id}`}
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="field-input"
                            maxLength={80}
                            autoFocus
                          />
                        </div>
                        <div>
                          <label htmlFor={`edit-desc-${c.id}`} className="field-label">Short description</label>
                          <input
                            id={`edit-desc-${c.id}`}
                            type="text"
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            className="field-input"
                            maxLength={300}
                            placeholder="One line shown on the home page card"
                          />
                        </div>
                        {editError && <p className="text-xs font-medium text-red-600">{editError}</p>}
                        <div className="flex gap-2">
                          <button type="button" onClick={() => saveEdit(c.id)} disabled={savingEdit} className="btn btn-amber btn-sm">
                            {savingEdit ? <Spinner className="h-4 w-4" /> : <Check className="h-4 w-4" aria-hidden="true" />}
                            {savingEdit ? 'Saving…' : 'Save changes'}
                          </button>
                          <button type="button" onClick={() => setEditingId(null)} disabled={savingEdit} className="btn btn-outline btn-sm">
                            <X className="h-4 w-4" aria-hidden="true" /> Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex min-w-0 items-start gap-3.5">
                          {/* Reorder buttons */}
                          <div className="flex flex-none flex-col gap-1">
                            <button
                              type="button"
                              onClick={() => move(index, -1)}
                              disabled={index === 0 || ordering}
                              className="grid h-7 w-7 place-items-center rounded-md border border-steel-200 text-steel-500 transition hover:border-ink-900 hover:text-ink-900 disabled:cursor-not-allowed disabled:opacity-30"
                              aria-label={`Move ${c.name} up`}
                              title="Move up"
                            >
                              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => move(index, 1)}
                              disabled={index === categories.length - 1 || ordering}
                              className="grid h-7 w-7 place-items-center rounded-md border border-steel-200 text-steel-500 transition hover:border-ink-900 hover:text-ink-900 disabled:cursor-not-allowed disabled:opacity-30"
                              aria-label={`Move ${c.name} down`}
                              title="Move down"
                            >
                              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded bg-ink-900 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-400">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                              <h3 className="font-display text-lg font-semibold uppercase leading-tight tracking-wide text-ink-900">
                                {c.name}
                              </h3>
                              {!c.isActive && (
                                <span className="rounded-full border border-steel-300 bg-steel-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-steel-600">
                                  Hidden
                                </span>
                              )}
                            </div>
                            <p className="mt-1 truncate font-mono text-[11px] text-steel-400">/{c.slug}</p>
                            {c.description && <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-steel-600">{c.description}</p>}
                            <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-steel-500">
                              <span className="rounded-full bg-steel-100 px-2 py-0.5">
                                {c.productCount} product{c.productCount === 1 ? '' : 's'}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-none flex-wrap items-center gap-1.5 sm:justify-end">
                          <button
                            type="button"
                            onClick={() => toggleActive(c)}
                            disabled={busy}
                            className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition ${
                              c.isActive
                                ? 'border-steel-200 text-steel-600 hover:border-ink-900 hover:text-ink-900'
                                : 'border-amber-300 bg-amber-50 text-amber-800 hover:border-amber-500'
                            }`}
                            title={c.isActive ? 'Visible on the website — click to hide' : 'Hidden from the website — click to show'}
                          >
                            {c.isActive ? <Eye className="h-3.5 w-3.5" aria-hidden="true" /> : <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />}
                            {c.isActive ? 'Visible' : 'Hidden'}
                          </button>
                          <button
                            type="button"
                            onClick={() => startEdit(c)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-steel-200 px-2.5 text-xs font-semibold text-ink-900 transition hover:border-ink-900"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Rename
                          </button>
                          <button
                            type="button"
                            onClick={() => askDelete(c)}
                            className="grid h-8 w-8 place-items-center rounded-md border border-steel-200 text-steel-500 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                            aria-label={`Delete ${c.name}`}
                            title="Delete category"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Add category */}
        <aside>
          <form onSubmit={handleCreate} noValidate className="card-industrial overflow-hidden xl:sticky xl:top-6">
            <div className="border-b border-steel-200 bg-steel-50 px-5 py-3.5">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold uppercase tracking-wide text-ink-900">
                <FolderPlus className="h-4 w-4 text-amber-600" aria-hidden="true" />
                Add category
              </h2>
            </div>
            <div className="space-y-4 p-5">
              <div>
                <label htmlFor="new-cat-name" className="field-label">
                  Name <span className="text-amber-600">*</span>
                </label>
                <input
                  id="new-cat-name"
                  type="text"
                  value={newName}
                  onChange={(e) => {
                    setNewName(e.target.value);
                    setCreateError(null);
                  }}
                  className={`field-input ${createError ? 'field-input-error' : ''}`}
                  placeholder="e.g. Cookware & Bakeware"
                  maxLength={80}
                />
              </div>
              <div>
                <label htmlFor="new-cat-desc" className="field-label">Short description</label>
                <textarea
                  id="new-cat-desc"
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="field-input resize-y"
                  placeholder="One line describing what this category covers"
                  maxLength={300}
                />
              </div>
              {createError && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700" role="alert">
                  {createError}
                </p>
              )}
              <button type="submit" disabled={creating} className="btn btn-amber btn-sm w-full">
                {creating ? <Spinner className="h-4 w-4" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
                {creating ? 'Creating…' : 'Create category'}
              </button>
              <p className="text-xs leading-relaxed text-steel-500">
                New categories are added at the end of the list and are visible on the website straight away.
              </p>
            </div>
          </form>
        </aside>
      </div>

      {/* Delete modal */}
      <Modal open={!!deleteTarget} title="Delete category?" onClose={() => (!deleting ? setDeleteTarget(null) : undefined)}>
        {deleteTarget && (
          <div className="p-5">
            <div className="flex items-start gap-3.5">
              <span className="grid h-11 w-11 flex-none place-items-center rounded-full bg-red-100 text-red-600">
                <TriangleAlert className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-semibold leading-snug text-ink-900">{deleteTarget.name}</p>
                {deleteTarget.productCount > 0 ? (
                  <p className="mt-1 text-sm leading-relaxed text-steel-600">
                    This category still has <strong className="text-ink-900">{deleteTarget.productCount} product{deleteTarget.productCount === 1 ? '' : 's'}</strong>.
                    Choose another category to move {deleteTarget.productCount === 1 ? 'it' : 'them'} to before this category is removed.
                  </p>
                ) : (
                  <p className="mt-1 text-sm leading-relaxed text-steel-600">
                    This category has no products and will be removed from the website. <strong className="text-ink-900">This cannot be undone.</strong>
                  </p>
                )}
              </div>
            </div>

            {deleteTarget.productCount > 0 && (
              <div className="mt-5">
                <label htmlFor="reassign-select" className="field-label">
                  Move {deleteTarget.productCount === 1 ? 'product' : `${deleteTarget.productCount} products`} to
                </label>
                <select
                  id="reassign-select"
                  value={reassignTo}
                  onChange={(e) => {
                    setReassignTo(e.target.value);
                    setDeleteError(null);
                  }}
                  className="field-input"
                >
                  <option value="">Select destination category…</option>
                  {otherCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.productCount} product{c.productCount === 1 ? '' : 's'})
                    </option>
                  ))}
                </select>
                {otherCategories.length === 0 && (
                  <p className="mt-2 text-xs font-medium text-red-600">
                    This is the only category — create another category first, then delete this one.
                  </p>
                )}
              </div>
            )}

            {deleteError && (
              <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700" role="alert">
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setDeleteTarget(null)} disabled={deleting}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-sm bg-red-600 text-white hover:bg-red-700"
                onClick={confirmDelete}
                disabled={deleting || (deleteTarget.productCount > 0 && !reassignTo)}
              >
                {deleting ? <Spinner className="h-4 w-4" /> : <Trash2 className="h-4 w-4" aria-hidden="true" />}
                {deleting ? 'Deleting…' : deleteTarget.productCount > 0 ? 'Move products & delete' : 'Delete category'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Toast toast={toast} onClose={closeToast} />
    </div>
  );
}
