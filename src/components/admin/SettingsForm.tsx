'use client';

import { useCallback, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  Building2,
  Clock,
  ExternalLink,
  Info,
  Megaphone,
  Phone,
  Save,
  ShieldCheck,
  TriangleAlert
} from 'lucide-react';
import { formatIST } from '@/lib/format';
import type { AdminSettingsDTO } from '@/lib/admin-types';
import { Spinner, Toast, type ToastState } from './feedback';

type FormValues = {
  companyName: string;
  tagline: string;
  gstin: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  businessHours: string;
  announcementText: string;
  announcementActive: boolean;
};

function toFormValues(s: AdminSettingsDTO): FormValues {
  return {
    companyName: s.companyName,
    tagline: s.tagline || '',
    gstin: s.gstin || '',
    address: s.address,
    phone: s.phone,
    whatsapp: s.whatsapp,
    email: s.email,
    businessHours: s.businessHours,
    announcementText: s.announcementText || '',
    announcementActive: s.announcementActive
  };
}

export function SettingsForm({ initialSettings }: { initialSettings: AdminSettingsDTO }) {
  const router = useRouter();
  const [settings, setSettings] = useState<AdminSettingsDTO>(initialSettings);
  const [values, setValues] = useState<FormValues>(() => toFormValues(initialSettings));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const closeToast = useCallback(() => setToast(null), []);

  function setField<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  function validate(): Record<string, string> {
    const errs: Record<string, string> = {};
    if (values.companyName.trim().length < 2) errs.companyName = 'Company name is required.';
    if (values.address.trim().length < 6) errs.address = 'A full business address is required.';
    if (values.phone.replace(/\D/g, '').length < 8) errs.phone = 'Enter a valid phone number.';
    const wa = values.whatsapp.replace(/\D/g, '');
    if (wa.length < 10 || wa.length > 15) errs.whatsapp = 'WhatsApp number must be 10–15 digits including country code (e.g. 919074227563).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) errs.email = 'Enter a valid email address.';
    if (values.gstin.trim() && !/^[0-9A-Za-z]{15}$/.test(values.gstin.trim())) errs.gstin = 'GSTIN should be 15 letters/digits, or leave blank.';
    if (values.businessHours.trim().length < 3) errs.businessHours = 'Add at least one line of business hours.';
    if (values.announcementActive && values.announcementText.trim().length < 3) {
      errs.announcementText = 'Write an announcement before switching it on.';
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
      const first = Object.keys(localErrors)[0];
      document.getElementById(`sf-${first}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: values.companyName.trim(),
          tagline: values.tagline.trim(),
          gstin: values.gstin.trim(),
          address: values.address.trim(),
          phone: values.phone.trim(),
          whatsapp: values.whatsapp.trim(),
          email: values.email.trim(),
          businessHours: values.businessHours.trim(),
          announcementText: values.announcementText.trim(),
          announcementActive: values.announcementActive
        })
      });
      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        errors?: Record<string, string>;
        settings?: AdminSettingsDTO;
      };
      if (!res.ok || !data.ok || !data.settings) {
        if (data.errors) setErrors(data.errors);
        setFormError(data.error || 'Could not save settings. Please try again.');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      setSettings(data.settings);
      setValues(toFormValues(data.settings));
      setToast({ kind: 'success', message: 'Settings saved — the public website is updated.' });
      router.refresh();
    } catch {
      setFormError('Network error. Please check your connection and try again.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  }

  const previewHours = values.businessHours
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-amber-600">Configuration</p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold uppercase tracking-wide text-ink-900 sm:text-4xl">Site settings</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-steel-600">
            Company details, contact numbers, business hours and the site-wide announcement. Saved changes appear on the public
            website immediately.
          </p>
        </div>
        <div className="flex flex-none items-center gap-2.5">
          <a href="/" target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> View site
          </a>
          <button type="submit" disabled={saving} className="btn btn-amber btn-sm">
            {saving ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" aria-hidden="true" />}
            {saving ? 'Saving…' : 'Save settings'}
          </button>
        </div>
      </div>

      {formError && (
        <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
          <TriangleAlert className="mt-0.5 h-4 w-4 flex-none" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_330px]">
        <div className="space-y-6">
          {/* Business identity */}
          <section className="card-industrial overflow-hidden">
            <div className="flex items-center gap-2 border-b border-steel-200 bg-steel-50 px-5 py-3.5">
              <Building2 className="h-4 w-4 text-amber-600" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-ink-900">Business identity</h2>
            </div>
            <div className="grid gap-5 p-5 sm:grid-cols-2">
              <div>
                <label htmlFor="sf-companyName" className="field-label">
                  Company name <span className="text-amber-600">*</span>
                </label>
                <input
                  id="sf-companyName"
                  type="text"
                  value={values.companyName}
                  onChange={(e) => setField('companyName', e.target.value)}
                  className={`field-input ${errors.companyName ? 'field-input-error' : ''}`}
                  maxLength={100}
                />
                {errors.companyName && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.companyName}</p>}
              </div>
              <div>
                <label htmlFor="sf-gstin" className="field-label">GSTIN</label>
                <input
                  id="sf-gstin"
                  type="text"
                  value={values.gstin}
                  onChange={(e) => setField('gstin', e.target.value.toUpperCase())}
                  className={`field-input font-mono uppercase tracking-wide ${errors.gstin ? 'field-input-error' : ''}`}
                  placeholder="32ABCDE1234F1Z5"
                  maxLength={15}
                />
                {errors.gstin ? (
                  <p className="mt-1.5 text-xs font-medium text-red-600">{errors.gstin}</p>
                ) : (
                  <p className="mt-1.5 text-xs text-steel-500">15 characters · shown in the footer and contact page.</p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="sf-tagline" className="field-label">Tagline</label>
                <input
                  id="sf-tagline"
                  type="text"
                  value={values.tagline}
                  onChange={(e) => setField('tagline', e.target.value)}
                  className="field-input"
                  placeholder="e.g. Kitchenware, cookware & kitchen essentials — Kakkanad, Kochi"
                  maxLength={140}
                />
                <p className="mt-1.5 text-xs text-steel-500">Shown under the brand name in the footer and on the contact page.</p>
              </div>
            </div>
          </section>

          {/* Contact */}
          <section className="card-industrial overflow-hidden">
            <div className="flex items-center gap-2 border-b border-steel-200 bg-steel-50 px-5 py-3.5">
              <Phone className="h-4 w-4 text-amber-600" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-ink-900">Contact details</h2>
            </div>
            <div className="grid gap-5 p-5 sm:grid-cols-2">
              <div>
                <label htmlFor="sf-phone" className="field-label">
                  Phone number <span className="text-amber-600">*</span>
                </label>
                <input
                  id="sf-phone"
                  type="text"
                  value={values.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  className={`field-input ${errors.phone ? 'field-input-error' : ''}`}
                  placeholder="+91 90742 27563"
                  maxLength={40}
                />
                {errors.phone ? (
                  <p className="mt-1.5 text-xs font-medium text-red-600">{errors.phone}</p>
                ) : (
                  <p className="mt-1.5 text-xs text-steel-500">Displayed in the header, footer and contact page.</p>
                )}
              </div>
              <div>
                <label htmlFor="sf-whatsapp" className="field-label">
                  WhatsApp number <span className="text-amber-600">*</span>
                </label>
                <input
                  id="sf-whatsapp"
                  type="text"
                  value={values.whatsapp}
                  onChange={(e) => setField('whatsapp', e.target.value)}
                  className={`field-input ${errors.whatsapp ? 'field-input-error' : ''}`}
                  placeholder="919074227563"
                  maxLength={30}
                />
                {errors.whatsapp ? (
                  <p className="mt-1.5 text-xs font-medium text-red-600">{errors.whatsapp}</p>
                ) : (
                  <p className="mt-1.5 text-xs text-steel-500">Digits with country code, e.g. 919074227563. Used for all wa.me links.</p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="sf-email" className="field-label">
                  Email address <span className="text-amber-600">*</span>
                </label>
                <input
                  id="sf-email"
                  type="email"
                  value={values.email}
                  onChange={(e) => setField('email', e.target.value)}
                  className={`field-input ${errors.email ? 'field-input-error' : ''}`}
                  placeholder="sales@npsmetals.in"
                  maxLength={160}
                />
                {errors.email && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.email}</p>}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="sf-address" className="field-label">
                  Business address <span className="text-amber-600">*</span>
                </label>
                <textarea
                  id="sf-address"
                  rows={3}
                  value={values.address}
                  onChange={(e) => setField('address', e.target.value)}
                  className={`field-input resize-y ${errors.address ? 'field-input-error' : ''}`}
                  maxLength={300}
                />
                {errors.address ? (
                  <p className="mt-1.5 text-xs font-medium text-red-600">{errors.address}</p>
                ) : (
                  <p className="mt-1.5 text-xs text-steel-500">
                    Used in the footer, contact page, home page and to build the Google Maps embed.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Hours */}
          <section className="card-industrial overflow-hidden">
            <div className="flex items-center gap-2 border-b border-steel-200 bg-steel-50 px-5 py-3.5">
              <Clock className="h-4 w-4 text-amber-600" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-ink-900">Business hours</h2>
            </div>
            <div className="p-5">
              <label htmlFor="sf-businessHours" className="field-label">
                Hours <span className="text-amber-600">*</span>
              </label>
              <textarea
                id="sf-businessHours"
                rows={4}
                value={values.businessHours}
                onChange={(e) => setField('businessHours', e.target.value)}
                className={`field-input resize-y ${errors.businessHours ? 'field-input-error' : ''}`}
                placeholder={'Mon–Sat: 8:00 AM – 8:00 PM\nSunday: 8:00 AM – 7:00 PM'}
                maxLength={300}
              />
              {errors.businessHours ? (
                <p className="mt-1.5 text-xs font-medium text-red-600">{errors.businessHours}</p>
              ) : (
                <p className="mt-1.5 text-xs text-steel-500">One line per row — each line is displayed separately on the website.</p>
              )}
            </div>
          </section>
        </div>

        {/* Side column */}
        <div className="space-y-6">
          {/* Announcement */}
          <section className="card-industrial overflow-hidden">
            <div className="flex items-center gap-2 border-b border-steel-200 bg-steel-50 px-5 py-3.5">
              <Megaphone className="h-4 w-4 text-amber-600" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-ink-900">Announcement bar</h2>
            </div>
            <div className="space-y-4 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold leading-tight text-ink-900">Show announcement on website</p>
                  <p className="mt-1 text-xs leading-snug text-steel-500">
                    Displays an amber strip at the top of every public page.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={values.announcementActive}
                  aria-label="Show announcement on website"
                  onClick={() => setField('announcementActive', !values.announcementActive)}
                  className={`relative inline-flex h-6 w-11 flex-none items-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 ${
                    values.announcementActive ? 'bg-emerald-500' : 'bg-steel-300'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${values.announcementActive ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              <div>
                <label htmlFor="sf-announcementText" className="field-label">Announcement text</label>
                <textarea
                  id="sf-announcementText"
                  rows={3}
                  value={values.announcementText}
                  onChange={(e) => setField('announcementText', e.target.value)}
                  className={`field-input resize-y ${errors.announcementText ? 'field-input-error' : ''}`}
                  placeholder="e.g. Festive cookware sets & combo offers in store — bulk orders on WhatsApp."
                  maxLength={240}
                />
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  {errors.announcementText ? (
                    <p className="text-xs font-medium text-red-600">{errors.announcementText}</p>
                  ) : (
                    <p className="text-xs text-steel-500">Keep it short — one clear sentence works best.</p>
                  )}
                  <span className="flex-none text-[11px] text-steel-400">{values.announcementText.length}/240</span>
                </div>
              </div>

              {/* Mini preview */}
              <div>
                <p className="field-label">Preview</p>
                {values.announcementActive && values.announcementText.trim() ? (
                  <div className="overflow-hidden rounded-lg border border-steel-200">
                    <div className="bg-amber-500 px-3 py-2 text-center text-[11.5px] font-semibold leading-snug text-ink-950">
                      {values.announcementText.trim()}
                    </div>
                    <div className="flex items-center justify-between bg-ink-900 px-3 py-2.5">
                      <span className="font-display text-sm font-bold uppercase tracking-wider text-white">{values.companyName || 'NPS Metals Tower'}</span>
                      <span className="h-2 w-14 rounded-sm bg-amber-500" />
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed border-steel-300 bg-steel-50 px-3 py-4 text-center text-xs text-steel-500">
                    Announcement bar is hidden on the website.
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Live summary */}
          <section className="rounded-xl border border-steel-200 bg-ink-900 p-5 text-white">
            <p className="eyebrow text-amber-400">How visitors see it</p>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-steel-400">Brand</dt>
                <dd className="font-semibold text-white">{values.companyName || '—'}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-steel-400">Phone</dt>
                <dd className="text-steel-200">{values.phone || '—'}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-steel-400">Hours</dt>
                <dd className="space-y-0.5 text-steel-200">
                  {previewHours.length > 0 ? previewHours.map((line) => <span key={line} className="block">{line}</span>) : '—'}
                </dd>
              </div>
            </dl>
            <p className="mt-4 flex items-start gap-2 border-t border-white/10 pt-3.5 text-[11px] leading-relaxed text-steel-400">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 flex-none text-amber-400" aria-hidden="true" />
              Last saved {formatIST(settings.updatedAt)}. Public pages are rendered dynamically, so no cache clear is needed.
            </p>
          </section>

          <div className="rounded-xl border border-steel-200 bg-white p-4 text-xs leading-relaxed text-steel-500">
            <p className="flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 flex-none text-amber-600" aria-hidden="true" />
              Admin sign-in credentials (email &amp; password) are configured through environment variables and the seed script —
              they are not editable from this screen.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom save bar */}
      <div className="sticky bottom-0 z-20 -mx-4 flex items-center justify-between gap-3 border-t border-steel-200 bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <p className="hidden text-xs text-steel-500 sm:block">Changes apply to the live website as soon as you save.</p>
        <div className="flex w-full justify-end gap-2.5 sm:w-auto">
          <button
            type="button"
            onClick={() => {
              setValues(toFormValues(settings));
              setErrors({});
              setFormError(null);
            }}
            disabled={saving}
            className="btn btn-outline btn-sm flex-1 sm:flex-none"
          >
            Discard changes
          </button>
          <button type="submit" disabled={saving} className="btn btn-amber btn-sm flex-1 sm:flex-none">
            {saving ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" aria-hidden="true" />}
            {saving ? 'Saving…' : 'Save settings'}
          </button>
        </div>
      </div>

      <Toast toast={toast} onClose={closeToast} />
    </form>
  );
}
