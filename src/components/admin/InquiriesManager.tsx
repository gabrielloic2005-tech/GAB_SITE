'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Building2,
  CalendarClock,
  Check,
  ChevronRight,
  Download,
  Inbox,
  Mail,
  MapPin,
  MessageSquareText,
  Package,
  Phone,
  RotateCcw,
  Save,
  Search,
  StickyNote,
  User,
  X
} from 'lucide-react';
import { formatIST } from '@/lib/format';
import { INQUIRY_STATUSES, INQUIRY_STATUS_META, SOURCE_LABELS, isInquiryStatus, type InquiryStatus } from '@/lib/constants';
import { waLink } from '@/lib/text';
import type { AdminInquiryDTO } from '@/lib/admin-types';
import { Spinner, Toast, type ToastState } from './feedback';
import { WhatsAppIcon } from '@/components/public/WhatsAppIcon';

type Props = {
  initialInquiries: AdminInquiryDTO[];
  initialCounts: Record<string, number>;
  initialStatus?: string;
  initialQuery?: string;
  openId?: string;
};

function statusMeta(status: string) {
  return isInquiryStatus(status) ? INQUIRY_STATUS_META[status] : INQUIRY_STATUS_META.NEW;
}

function replyMessage(inq: AdminInquiryDTO, companyName = 'NPS Metals Tower'): string {
  const firstName = inq.name.trim().split(/\s+/)[0] || 'there';
  const productLabel = inq.product?.name || inq.productName;
  const lines = [
    `Hello ${firstName}, this is ${companyName}, Kakkanad.`,
    `Thank you for your enquiry${productLabel ? ` for ${productLabel}` : ''}${inq.quantity ? ` (${inq.quantity})` : ''}.`,
    'We have checked the item in store — here is our best price, bulk discount (if any) and availability:'
  ];
  return lines.join(' ');
}

export function InquiriesManager({ initialInquiries, initialCounts, initialStatus = '', initialQuery = '', openId = '' }: Props) {
  const router = useRouter();
  const [inquiries, setInquiries] = useState<AdminInquiryDTO[]>(initialInquiries);
  const [counts, setCounts] = useState<Record<string, number>>(initialCounts);
  const [status, setStatus] = useState(initialStatus && isInquiryStatus(initialStatus) ? initialStatus : '');
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery.trim());
  const [fetching, setFetching] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const closeToast = useCallback(() => setToast(null), []);

  /* Drawer state */
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selected, setSelected] = useState<AdminInquiryDTO | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);

  const firstRun = useRef(true);
  const requestSeq = useRef(0);

  /* Debounce the search box */
  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => window.clearTimeout(t);
  }, [query]);

  /* Reload the list whenever the status tab or debounced search changes */
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    const seq = ++requestSeq.current;
    setFetching(true);
    (async () => {
      try {
        const params = new URLSearchParams();
        if (status) params.set('status', status);
        if (debouncedQuery) params.set('q', debouncedQuery);
        const res = await fetch(`/api/admin/inquiries${params.toString() ? `?${params.toString()}` : ''}`, { cache: 'no-store' });
        if (res.status === 401) {
          window.location.href = '/admin/login';
          return;
        }
        const data = (await res.json().catch(() => ({}))) as {
          inquiries?: AdminInquiryDTO[];
          counts?: Record<string, number>;
          error?: string;
        };
        if (seq !== requestSeq.current) return;
        if (res.ok && data.inquiries && data.counts) {
          setInquiries(data.inquiries);
          setCounts(data.counts);
        } else {
          setToast({ kind: 'error', message: data.error || 'Could not load inquiries.' });
        }
      } catch {
        if (seq === requestSeq.current) setToast({ kind: 'error', message: 'Network error while loading inquiries.' });
      } finally {
        if (seq === requestSeq.current) setFetching(false);
      }
    })();
  }, [status, debouncedQuery]);

  const openInquiry = useCallback(async (id: string) => {
    setDrawerOpen(true);
    setDetailLoading(true);
    setSelected((prev) => {
      if (prev && prev.id === id) return prev;
      return initialInquiries.find((i) => i.id === id) || null;
    });
    try {
      const res = await fetch(`/api/admin/inquiries/${id}`, { cache: 'no-store' });
      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { inquiry?: AdminInquiryDTO; error?: string };
      if (res.ok && data.inquiry) {
        setSelected(data.inquiry);
        setNotesDraft(data.inquiry.adminNotes || '');
      } else {
        setToast({ kind: 'error', message: data.error || 'Could not load the inquiry.' });
      }
    } catch {
      setToast({ kind: 'error', message: 'Network error while loading the inquiry.' });
    } finally {
      setDetailLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Open the drawer directly when arriving from the dashboard (?open=id) */
  const openedFromQuery = useRef(false);
  useEffect(() => {
    if (openId && !openedFromQuery.current) {
      openedFromQuery.current = true;
      void openInquiry(openId);
    }
  }, [openId, openInquiry]);

  /* Keep the notes draft in sync when a different inquiry is loaded */
  useEffect(() => {
    if (selected) setNotesDraft(selected.adminNotes || '');
  }, [selected?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Drawer: Escape to close + lock page scroll */
  useEffect(() => {
    if (!drawerOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setDrawerOpen(false);
    }
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [drawerOpen]);

  function closeDrawer() {
    setDrawerOpen(false);
  }

  async function updateStatus(next: InquiryStatus) {
    if (!selected || savingStatus || selected.status === next) return;
    const target = selected;
    const previousStatus = target.status;
    setSavingStatus(true);
    try {
      const res = await fetch(`/api/admin/inquiries/${target.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next })
      });
      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; inquiry?: AdminInquiryDTO; error?: string };
      if (!res.ok || !data.ok || !data.inquiry) {
        setToast({ kind: 'error', message: data.error || 'Could not update the status.' });
        return;
      }
      const updated = data.inquiry;
      setSelected(updated);
      setCounts((prev) => {
        const n = { ...prev };
        if (isInquiryStatus(previousStatus)) n[previousStatus] = Math.max(0, (n[previousStatus] || 0) - 1);
        n[next] = (n[next] || 0) + 1;
        return n;
      });
      setInquiries((prev) => {
        if (status && next !== status) return prev.filter((i) => i.id !== updated.id);
        return prev.map((i) => (i.id === updated.id ? updated : i));
      });
      setToast({ kind: 'success', message: `Status changed to ${INQUIRY_STATUS_META[next].label}.` });
      router.refresh();
    } catch {
      setToast({ kind: 'error', message: 'Network error. Status was not updated.' });
    } finally {
      setSavingStatus(false);
    }
  }

  async function saveNotes() {
    if (!selected || savingNotes) return;
    setSavingNotes(true);
    try {
      const res = await fetch(`/api/admin/inquiries/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminNotes: notesDraft })
      });
      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; inquiry?: AdminInquiryDTO; error?: string };
      if (!res.ok || !data.ok || !data.inquiry) {
        setToast({ kind: 'error', message: data.error || 'Could not save notes.' });
        return;
      }
      const updated = data.inquiry;
      setSelected(updated);
      setNotesDraft(updated.adminNotes || '');
      setInquiries((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
      setToast({ kind: 'success', message: 'Admin notes saved.' });
    } catch {
      setToast({ kind: 'error', message: 'Network error. Notes were not saved.' });
    } finally {
      setSavingNotes(false);
    }
  }

  const tabs: { value: string; label: string }[] = [
    { value: '', label: 'All' },
    ...INQUIRY_STATUSES.map((s) => ({ value: s, label: INQUIRY_STATUS_META[s].label }))
  ];

  const exportParams = new URLSearchParams();
  if (status) exportParams.set('status', status);
  if (debouncedQuery) exportParams.set('q', debouncedQuery);
  const exportHref = `/api/admin/inquiries/export${exportParams.toString() ? `?${exportParams.toString()}` : ''}`;

  const hasFilters = !!(query.trim() || status);
  const notesDirty = !!selected && notesDraft.trim() !== (selected.adminNotes || '').trim();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-amber-600">Sales pipeline</p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold uppercase tracking-wide text-ink-900 sm:text-4xl">Inquiries</h1>
          <p className="mt-1.5 text-sm text-steel-600">
            Every quote request from the website lands here as <strong className="text-ink-900">New</strong>. Move each one
            through the pipeline as you follow up.
          </p>
        </div>
        <a href={exportHref} className="btn btn-dark btn-sm self-start sm:self-auto" download>
          <Download className="h-4 w-4" aria-hidden="true" />
          Export CSV{status ? ` (${INQUIRY_STATUS_META[status as InquiryStatus].label})` : ''}
        </a>
      </div>

      <section className="card-industrial overflow-hidden">
        {/* Status tabs */}
        <div className="thin-scroll flex gap-1 overflow-x-auto border-b border-steel-200 bg-steel-50 px-3 pt-3">
          {tabs.map((tab) => {
            const active = status === tab.value;
            const count = tab.value === '' ? counts.ALL ?? 0 : counts[tab.value] ?? 0;
            return (
              <button
                key={tab.value || 'ALL'}
                type="button"
                onClick={() => setStatus(tab.value)}
                aria-pressed={active}
                className={`inline-flex flex-none items-center gap-1.5 rounded-t-lg border-b-2 px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? 'border-amber-500 bg-white text-ink-900'
                    : 'border-transparent text-steel-500 hover:bg-white/60 hover:text-ink-900'
                }`}
              >
                {tab.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                    active
                      ? tab.value === 'NEW'
                        ? 'bg-amber-500 text-ink-950'
                        : 'bg-ink-900 text-amber-400'
                      : 'bg-steel-200 text-steel-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="flex flex-col gap-3 border-b border-steel-200 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel-400" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, phone number or company…"
              className="field-input pl-9"
              aria-label="Search inquiries"
              autoComplete="off"
            />
          </div>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setStatus('');
              }}
              className="btn btn-outline btn-sm flex-none"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
            </button>
          )}
          <span className="inline-flex items-center gap-1.5 text-xs text-steel-500">
            {fetching ? (
              <>
                <Spinner className="h-3.5 w-3.5 text-amber-700" /> Refreshing…
              </>
            ) : (
              <>
                <strong className="text-ink-900">{inquiries.length}</strong> result{inquiries.length === 1 ? '' : 's'}
              </>
            )}
          </span>
        </div>

        {inquiries.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-steel-100 text-steel-500">
              <Inbox className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-xl font-semibold uppercase tracking-wide text-ink-900">
              {hasFilters ? 'No inquiries match these filters' : 'No inquiries yet'}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-steel-500">
              {hasFilters
                ? 'Try a different status tab or search term.'
                : 'When customers send the quote form or a product enquiry, they will show up here.'}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setStatus('');
                }}
                className="btn btn-outline btn-sm mt-5"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="thin-scroll overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-steel-200 bg-white text-[11px] font-bold uppercase tracking-wider text-steel-500">
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-3 py-3">Requirement</th>
                  <th className="px-3 py-3">Received (IST)</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-steel-100">
                {inquiries.map((inq) => {
                  const meta = statusMeta(inq.status);
                  return (
                    <tr
                      key={inq.id}
                      onClick={() => void openInquiry(inq.id)}
                      className="cursor-pointer align-middle transition hover:bg-steel-50/80"
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-ink-900">{inq.name}</p>
                        {inq.company && (
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-steel-500">
                            <Building2 className="h-3 w-3 flex-none" aria-hidden="true" /> {inq.company}
                          </p>
                        )}
                        <p className="mt-1 text-xs text-steel-600">
                          +91 {inq.phone}
                          {inq.city ? ` · ${inq.city}` : ''}
                        </p>
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="max-w-[280px] truncate font-medium text-ink-900">
                          {inq.product ? inq.product.name : inq.productName || 'General enquiry'}
                        </p>
                        <p className="mt-0.5 max-w-[280px] truncate text-xs text-steel-500">
                          {[inq.grade, inq.dimensions, inq.quantity].filter(Boolean).join(' · ') || 'No material / size given'}
                        </p>
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="whitespace-nowrap text-[13px] text-steel-600">{formatIST(inq.createdAt, 'short')}</p>
                        <p className="mt-0.5 text-[11px] text-steel-400">{SOURCE_LABELS[inq.source] || inq.source}</p>
                      </td>
                      <td className="px-3 py-3.5">
                        <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none ${meta.badge}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void openInquiry(inq.id);
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-steel-200 px-2.5 py-1.5 text-xs font-semibold text-ink-900 transition hover:border-ink-900"
                          aria-label={`Open inquiry from ${inq.name}`}
                        >
                          View <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Detail drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Inquiry details">
          <button type="button" aria-label="Close details" className="absolute inset-0 bg-ink-950/55 backdrop-blur-sm" onClick={closeDrawer} />
          <aside className="animate-fade-up absolute inset-y-0 right-0 flex w-full max-w-xl flex-col bg-steel-50 shadow-industrial">
            {/* Drawer header */}
            <div className="flex items-start justify-between gap-4 border-b border-steel-200 bg-ink-900 px-5 py-4 text-white">
              <div className="min-w-0">
                <p className="eyebrow text-amber-400">Inquiry details</p>
                <h2 className="mt-1 truncate font-display text-2xl font-semibold uppercase tracking-wide">
                  {selected ? selected.name : 'Loading…'}
                </h2>
                {selected?.company && <p className="mt-0.5 truncate text-sm text-steel-300">{selected.company}</p>}
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                className="grid h-9 w-9 flex-none place-items-center rounded-md border border-white/15 text-white transition hover:border-amber-400 hover:text-amber-300"
                aria-label="Close details"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {!selected ? (
              <div className="grid flex-1 place-items-center p-8 text-sm text-steel-500">
                {detailLoading ? (
                  <span className="inline-flex items-center gap-2">
                    <Spinner className="h-4 w-4" /> Loading inquiry…
                  </span>
                ) : (
                  'Inquiry could not be loaded.'
                )}
              </div>
            ) : (
              <div className="thin-scroll flex-1 space-y-5 overflow-y-auto p-5">
                {/* Status */}
                <section className="card-industrial p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-steel-500">Pipeline status</h3>
                    {savingStatus && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-amber-700">
                        <Spinner className="h-3.5 w-3.5" /> Saving…
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {INQUIRY_STATUSES.map((s) => {
                      const active = selected.status === s;
                      const meta = INQUIRY_STATUS_META[s];
                      return (
                        <button
                          key={s}
                          type="button"
                          disabled={savingStatus || active}
                          onClick={() => void updateStatus(s)}
                          title={meta.description}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                            active ? `${meta.badge} ring-2 ring-ink-900/10` : 'border-steel-200 bg-white text-steel-600 hover:border-ink-900 hover:text-ink-900'
                          } disabled:cursor-default`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
                          {meta.label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2.5 text-xs text-steel-500">
                    {isInquiryStatus(selected.status) ? INQUIRY_STATUS_META[selected.status].description : ''}
                  </p>
                </section>

                {/* Contact + reply */}
                <section className="card-industrial p-4">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-steel-500">Contact &amp; reply</h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="flex items-start gap-2.5">
                      <Phone className="mt-0.5 h-4 w-4 flex-none text-amber-600" aria-hidden="true" />
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-steel-400">Phone</p>
                        <a href={`tel:+91${selected.phone}`} className="text-sm font-semibold text-ink-900 hover:text-amber-700">
                          +91 {selected.phone}
                        </a>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Mail className="mt-0.5 h-4 w-4 flex-none text-amber-600" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-steel-400">Email</p>
                        {selected.email ? (
                          <a href={`mailto:${selected.email}`} className="break-all text-sm font-semibold text-ink-900 hover:text-amber-700">
                            {selected.email}
                          </a>
                        ) : (
                          <p className="text-sm text-steel-400">Not provided</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 flex-none text-amber-600" aria-hidden="true" />
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-steel-400">City / district</p>
                        <p className="text-sm font-semibold text-ink-900">{selected.city || 'Not provided'}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <CalendarClock className="mt-0.5 h-4 w-4 flex-none text-amber-600" aria-hidden="true" />
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-steel-400">Received</p>
                        <p className="text-sm font-semibold text-ink-900">{formatIST(selected.createdAt)}</p>
                        <p className="text-[11px] text-steel-400">{SOURCE_LABELS[selected.source] || selected.source}</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2.5 border-t border-dashed border-steel-200 pt-4">
                    <a
                      href={waLink(selected.phone, replyMessage(selected))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-wa btn-sm"
                    >
                      <WhatsAppIcon />
                      Reply on WhatsApp
                    </a>
                    <a href={`tel:+91${selected.phone}`} className="btn btn-outline btn-sm">
                      <Phone className="h-4 w-4" aria-hidden="true" /> Call
                    </a>
                    {selected.email && (
                      <a href={`mailto:${selected.email}?subject=${encodeURIComponent('Your enquiry with NPS Metals Tower')}`} className="btn btn-outline btn-sm">
                        <Mail className="h-4 w-4" aria-hidden="true" /> Email
                      </a>
                    )}
                  </div>
                </section>

                {/* Requirement */}
                <section className="card-industrial p-4">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-steel-500">Requirement</h3>
                  <dl className="mt-3 grid gap-x-4 gap-y-3 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-steel-400">
                        <Package className="h-3.5 w-3.5" aria-hidden="true" /> Product / requirement
                      </dt>
                      <dd className="mt-0.5 text-sm font-semibold text-ink-900">
                        {selected.product ? (
                          <Link href={`/products/${selected.product.slug}`} target="_blank" rel="noopener noreferrer" className="text-amber-700 underline decoration-amber-300 underline-offset-2 hover:text-amber-800">
                            {selected.product.name}
                          </Link>
                        ) : (
                          selected.productName || 'General enquiry (no specific product)'
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-steel-400">Material / specification</dt>
                      <dd className="mt-0.5 text-sm text-ink-900">{selected.grade || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-steel-400">Quantity</dt>
                      <dd className="mt-0.5 text-sm text-ink-900">{selected.quantity || '—'}</dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-steel-400">Size / capacity</dt>
                      <dd className="mt-0.5 text-sm text-ink-900">{selected.dimensions || '—'}</dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-steel-400">
                        <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" /> Message
                      </dt>
                      <dd className="mt-1.5 whitespace-pre-line rounded-lg border border-steel-200 bg-steel-50 p-3.5 text-sm leading-relaxed text-ink-900">
                        {selected.message || 'No message provided.'}
                      </dd>
                    </div>
                  </dl>
                </section>

                {/* Admin notes */}
                <section className="card-industrial p-4">
                  <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-steel-500">
                    <StickyNote className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" /> Internal admin notes
                  </h3>
                  <p className="mt-1 text-xs text-steel-500">Only visible to staff — never shown on the public website.</p>
                  <textarea
                    rows={4}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    className="field-input mt-3 resize-y"
                    placeholder="e.g. Quoted ₹X on WhatsApp; follow up Friday…"
                    maxLength={4000}
                    aria-label="Admin notes"
                  />
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
                    <span className="text-[11px] text-steel-400">Last updated {formatIST(selected.updatedAt, 'short')}</span>
                    <button
                      type="button"
                      onClick={() => void saveNotes()}
                      disabled={savingNotes || !notesDirty}
                      className="btn btn-dark btn-sm"
                    >
                      {savingNotes ? <Spinner className="h-4 w-4" /> : notesDirty ? <Save className="h-4 w-4" aria-hidden="true" /> : <Check className="h-4 w-4" aria-hidden="true" />}
                      {savingNotes ? 'Saving…' : notesDirty ? 'Save notes' : 'Notes saved'}
                    </button>
                  </div>
                </section>

                <p className="flex items-center gap-1.5 px-1 text-[11px] text-steel-400">
                  <User className="h-3 w-3" aria-hidden="true" /> Inquiry ID: <span className="font-mono">{selected.id}</span>
                </p>
              </div>
            )}
          </aside>
        </div>
      )}

      <Toast toast={toast} onClose={closeToast} />
    </div>
  );
}
