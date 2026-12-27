'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { UNIT_QUANTITY_HINT } from '@/lib/constants';
import { isValidEmail, normalizeIndianPhone, waLink } from '@/lib/text';
import { WhatsAppIcon } from './WhatsAppIcon';

export type InquiryProduct = {
  id: string;
  name: string;
  grade: string | null;
  dimensions: string | null;
  unit: string;
};

type Props = {
  source: 'CONTACT_PAGE' | 'PRODUCT_PAGE' | 'WEBSITE';
  product?: InquiryProduct | null;
  whatsappNumber: string;
  companyName: string;
  title?: string;
  subtitle?: string;
  id?: string;
};

type FormState = {
  name: string;
  phone: string;
  company: string;
  email: string;
  city: string;
  quantity: string;
  grade: string;
  dimensions: string;
  message: string;
};

function initialState(product: InquiryProduct | null | undefined, companyName: string): FormState {
  const message = product
    ? `Hello ${companyName}, I would like a quotation for ${product.name}${product.grade ? ` (${product.grade})` : ''}. Please share your best price, bulk discount if any and availability.`
    : '';
  return {
    name: '',
    phone: '',
    company: '',
    email: '',
    city: '',
    quantity: '',
    grade: product?.grade || '',
    dimensions: product?.dimensions || '',
    message
  };
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
      {message}
    </p>
  );
}

export function InquiryForm({ source, product = null, whatsappNumber, companyName, title, subtitle, id }: Props) {
  const [form, setForm] = useState<FormState>(() => initialState(product, companyName));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);

    const localErrors: Record<string, string> = {};
    if (form.name.trim().length < 2) localErrors.name = 'Please enter your full name.';
    const phone = normalizeIndianPhone(form.phone);
    if (!/^[6-9]\d{9}$/.test(phone)) localErrors.phone = 'Enter a valid 10-digit Indian mobile number (starting with 6–9).';
    if (form.email.trim() && !isValidEmail(form.email.trim())) localErrors.email = 'Enter a valid email address, or leave it blank.';
    if (form.message.trim().length < 5) {
      localErrors.message = 'Tell us what you need — product, size or capacity, quantity or delivery location.';
    }
    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, productId: product?.id || null, source })
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        id?: string;
        error?: string;
        errors?: Record<string, string>;
      };
      if (res.ok && data.ok && data.id) {
        setSuccessId(data.id);
        return;
      }
      if (data.errors) setErrors(data.errors);
      setServerError(data.error || 'Something went wrong. Please try again or message us on WhatsApp.');
    } catch {
      setServerError('Network error. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (successId) {
    const reference = `NPS-ENQ-${successId.slice(-6).toUpperCase()}`;
    const waText = `Hello ${companyName}, I just submitted an enquiry (${reference})${product ? ` for ${product.name}` : ''}. Please let me know the next step.`;
    return (
      <div id={id} className="animate-fade-up rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-center sm:p-8">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-600 text-white">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </span>
        <h3 className="mt-4 font-display text-2xl font-semibold uppercase tracking-wide text-ink-900">Enquiry received</h3>
        <p className="mt-1 inline-block rounded-full border border-emerald-300 bg-white px-3 py-1 font-mono text-xs font-bold tracking-wide text-emerald-800">
          Reference: {reference}
        </p>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-steel-600">
          Thank you{form.name ? `, ${form.name.trim().split(/\s+/)[0]}` : ''}. Our team will review your requirement and get back
          to you on <strong className="text-ink-900">{form.phone.trim()}</strong> within one business day.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href={waLink(whatsappNumber, waText)} target="_blank" rel="noopener noreferrer" className="btn btn-wa">
            <WhatsAppIcon />
            Send details on WhatsApp
          </a>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setSuccessId(null);
              setForm(initialState(product, companyName));
              setErrors({});
              setServerError(null);
            }}
          >
            Submit another enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id={id} className="card-industrial p-5 sm:p-7">
      <div className="mb-5">
        <p className="eyebrow text-amber-600">Request a quotation</p>
        <h2 className="mt-1.5 font-display text-2xl font-semibold uppercase leading-tight tracking-wide text-ink-900">
          {title || 'Tell us what you need'}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-steel-600">
          {subtitle || 'Share the product, size or capacity and quantity. We reply with price, bulk discount if any and availability — usually the same working day.'}
        </p>
      </div>

      {serverError && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${source}-name`} className="field-label">
              Full name <span className="text-amber-600">*</span>
            </label>
            <input
              id={`${source}-name`}
              type="text"
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              className={`field-input ${errors.name ? 'field-input-error' : ''}`}
              placeholder="e.g. Anjali Nair"
              autoComplete="name"
              aria-invalid={errors.name ? 'true' : undefined}
              maxLength={100}
            />
            <FieldError message={errors.name} />
          </div>

          <div>
            <label htmlFor={`${source}-phone`} className="field-label">
              Mobile number <span className="text-amber-600">*</span>
            </label>
            <div className="flex">
              <span className="inline-flex items-center rounded-l-md border border-r-0 border-steel-300 bg-steel-50 px-3 text-sm font-semibold text-steel-600">
                +91
              </span>
              <input
                id={`${source}-phone`}
                type="tel"
                inputMode="numeric"
                value={form.phone}
                onChange={(e) => setField('phone', e.target.value)}
                className={`field-input rounded-l-none ${errors.phone ? 'field-input-error' : ''}`}
                placeholder="10-digit mobile number"
                autoComplete="tel-national"
                aria-invalid={errors.phone ? 'true' : undefined}
                maxLength={16}
              />
            </div>
            <FieldError message={errors.phone} />
          </div>

          <div>
            <label htmlFor={`${source}-company`} className="field-label">
              Company / firm <span className="font-medium normal-case tracking-normal text-steel-400">(optional)</span>
            </label>
            <input
              id={`${source}-company`}
              type="text"
              value={form.company}
              onChange={(e) => setField('company', e.target.value)}
              className="field-input"
              placeholder="e.g. Salkara Caterers"
              autoComplete="organization"
              maxLength={120}
            />
          </div>

          <div>
            <label htmlFor={`${source}-email`} className="field-label">
              Email <span className="font-medium normal-case tracking-normal text-steel-400">(optional)</span>
            </label>
            <input
              id={`${source}-email`}
              type="email"
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
              className={`field-input ${errors.email ? 'field-input-error' : ''}`}
              placeholder="you@example.com"
              autoComplete="email"
              aria-invalid={errors.email ? 'true' : undefined}
              maxLength={160}
            />
            <FieldError message={errors.email} />
          </div>

          <div>
            <label htmlFor={`${source}-city`} className="field-label">
              City / district <span className="font-medium normal-case tracking-normal text-steel-400">(optional)</span>
            </label>
            <input
              id={`${source}-city`}
              type="text"
              value={form.city}
              onChange={(e) => setField('city', e.target.value)}
              className="field-input"
              placeholder="e.g. Kakkanad, Ernakulam"
              autoComplete="address-level2"
              maxLength={80}
            />
          </div>

          <div>
            <label htmlFor={`${source}-quantity`} className="field-label">
              Quantity required <span className="font-medium normal-case tracking-normal text-steel-400">(optional)</span>
            </label>
            <input
              id={`${source}-quantity`}
              type="text"
              value={form.quantity}
              onChange={(e) => setField('quantity', e.target.value)}
              className="field-input"
              placeholder={product ? `e.g. 10 ${UNIT_QUANTITY_HINT[product.unit] || product.unit}` : 'e.g. 3 sets / 12 pieces / 50 pieces'}
              maxLength={80}
            />
          </div>

          <div>
            <label htmlFor={`${source}-grade`} className="field-label">
              Material / specification <span className="font-medium normal-case tracking-normal text-steel-400">(optional)</span>
            </label>
            <input
              id={`${source}-grade`}
              type="text"
              value={form.grade}
              onChange={(e) => setField('grade', e.target.value)}
              className="field-input"
              placeholder="e.g. Stainless steel / Non-stick / Prestige"
              maxLength={100}
            />
          </div>

          <div>
            <label htmlFor={`${source}-dimensions`} className="field-label">
              Size / capacity <span className="font-medium normal-case tracking-normal text-steel-400">(optional)</span>
            </label>
            <input
              id={`${source}-dimensions`}
              type="text"
              value={form.dimensions}
              onChange={(e) => setField('dimensions', e.target.value)}
              className="field-input"
              placeholder="e.g. 5 L / 24 cm / 750 W"
              maxLength={160}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor={`${source}-message`} className="field-label">
              Requirement details <span className="text-amber-600">*</span>
            </label>
            <textarea
              id={`${source}-message`}
              rows={4}
              value={form.message}
              onChange={(e) => setField('message', e.target.value)}
              className={`field-input resize-y ${errors.message ? 'field-input-error' : ''}`}
              placeholder="Products, sizes or capacities, quantity, delivery location and required-by date…"
              aria-invalid={errors.message ? 'true' : undefined}
              maxLength={2000}
            />
            <FieldError message={errors.message} />
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button type="submit" disabled={submitting} className="btn btn-amber w-full sm:w-auto">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Sending…
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                Send enquiry
              </>
            )}
          </button>
          <p className="text-xs leading-relaxed text-steel-500">
            No spam — your details are used only to respond to this enquiry.
          </p>
        </div>
      </form>
    </div>
  );
}
