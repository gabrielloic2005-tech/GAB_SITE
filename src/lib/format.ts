export const IST_TZ = 'Asia/Kolkata';
const IST_OFFSET_MS = 330 * 60 * 1000;

/** Format a number as Indian Rupees, e.g. 123456.5 -> "₹1,23,456.50", 285 -> "₹285". */
export function formatINR(value: number | null | undefined): string {
  if (value === null || value === undefined) return '';
  const n = Number(value);
  if (!Number.isFinite(n)) return '';
  const hasPaise = Math.abs(n % 1) > 0.0001;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: hasPaise ? 2 : 0
  }).format(n);
}

export type ISTStyle = 'datetime' | 'date' | 'time' | 'short';

/** Format a date in IST (Asia/Kolkata) with an explicit "IST" suffix for times. */
export function formatIST(date: Date | string | number, style: ISTStyle = 'datetime'): string {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '—';
  let options: Intl.DateTimeFormatOptions;
  if (style === 'date') {
    options = { timeZone: IST_TZ, day: '2-digit', month: 'short', year: 'numeric' };
  } else if (style === 'time') {
    options = { timeZone: IST_TZ, hour: 'numeric', minute: '2-digit', hour12: true };
  } else if (style === 'short') {
    options = { timeZone: IST_TZ, day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true };
  } else {
    options = { timeZone: IST_TZ, day: '2-digit', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true };
  }
  const formatted = new Intl.DateTimeFormat('en-IN', options)
    .format(d)
    .replace(/\b(am|pm)\b/gi, (m) => m.toUpperCase())
    .replace(/\s+/g, ' ');
  return style === 'date' ? formatted : `${formatted} IST`;
}

/** UTC instants for the start (inclusive) and end (exclusive) of the current IST calendar month. */
export function istMonthBounds(now: Date = new Date()): { start: Date; end: Date } {
  const ist = new Date(now.getTime() + IST_OFFSET_MS);
  const year = ist.getUTCFullYear();
  const month = ist.getUTCMonth();
  return {
    start: new Date(Date.UTC(year, month, 1, 0, 0, 0) - IST_OFFSET_MS),
    end: new Date(Date.UTC(year, month + 1, 1, 0, 0, 0) - IST_OFFSET_MS)
  };
}

/** YYYYMMDD stamp in IST — used for CSV file names. */
export function istDayStamp(now: Date = new Date()): string {
  const shifted = new Date(now.getTime() + IST_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

export function truncate(text: string | null | undefined, max: number): string {
  const value = String(text || '').trim();
  if (value.length <= max) return value;
  return value.slice(0, max - 1).trimEnd() + '…';
}

export function pluralize(count: number, singular: string, plural?: string): string {
  return `${count} ${count === 1 ? singular : plural || singular + 's'}`;
}
