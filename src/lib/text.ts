/** Pure text helpers — safe to import from both client and server components. */

export function slugify(input: string): string {
  const base = String(input || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 80)
    .replace(/-+$/g, '');
  return base;
}

export function digitsOnly(input: string): string {
  return String(input || '').replace(/\D/g, '');
}

/** Normalise an Indian mobile number to 10 digits (strips +91 / 0 prefixes). */
export function normalizeIndianPhone(input: string): string {
  let d = digitsOnly(input);
  if (d.length === 13 && d.startsWith('091')) d = d.slice(3);
  else if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d;
}

/** Convert a phone/whatsapp value to wa.me digits (with 91 country code for 10-digit numbers). */
export function waNumber(input: string): string {
  let d = digitsOnly(input);
  if (d.length === 10) d = '91' + d;
  else if (d.length === 11 && d.startsWith('0')) d = '91' + d.slice(1);
  return d;
}

export function waLink(number: string, text?: string): string {
  const n = waNumber(number);
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export function initials(name: string): string {
  return String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}
