import { normalizeIndianPhone, isValidEmail } from './text';
import { PUBLIC_INQUIRY_SOURCES } from './constants';

export type InquiryPayload = {
  name: string;
  company: string | null;
  phone: string;
  email: string | null;
  city: string | null;
  productId: string | null;
  grade: string | null;
  dimensions: string | null;
  quantity: string | null;
  message: string | null;
  source: (typeof PUBLIC_INQUIRY_SOURCES)[number];
};

export type InquiryParseResult =
  | { ok: true; data: InquiryPayload }
  | { ok: false; errors: Record<string, string> };

function cleanLine(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, max);
}

function cleanMultiline(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\r\n/g, '\n').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
}

/** Validate and normalise a public inquiry submission. Status is never taken from the client. */
export function parseInquiry(input: unknown): InquiryParseResult {
  const body = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const errors: Record<string, string> = {};

  const name = cleanLine(body.name, 100);
  if (name.length < 2) errors.name = 'Please enter your full name.';

  const rawPhone = typeof body.phone === 'string' ? body.phone : '';
  const phone = normalizeIndianPhone(rawPhone);
  if (!/^[6-9]\d{9}$/.test(phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number (starting with 6–9).';
  }

  const email = cleanLine(body.email, 160).toLowerCase();
  if (email && !isValidEmail(email)) errors.email = 'Enter a valid email address, or leave it blank.';

  const company = cleanLine(body.company, 120);
  const city = cleanLine(body.city, 80);
  const grade = cleanLine(body.grade, 100);
  const dimensions = cleanLine(body.dimensions, 160);
  const quantity = cleanLine(body.quantity, 80);
  const message = cleanMultiline(body.message, 2000);
  if (message.length < 5) errors.message = 'Tell us what you need — product, size or capacity, quantity or delivery location.';

  const productId = typeof body.productId === 'string' && body.productId.trim() ? body.productId.trim().slice(0, 60) : '';
  const rawSource = typeof body.source === 'string' ? body.source : 'WEBSITE';
  const source = (PUBLIC_INQUIRY_SOURCES as readonly string[]).includes(rawSource)
    ? (rawSource as InquiryPayload['source'])
    : 'WEBSITE';

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: {
      name,
      company: company || null,
      phone,
      email: email || null,
      city: city || null,
      productId: productId || null,
      grade: grade || null,
      dimensions: dimensions || null,
      quantity: quantity || null,
      message: message || null,
      source
    }
  };
}
