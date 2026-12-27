import { isStockStatus, isUnit, type StockStatus, type Unit } from './constants';
import { slugify } from './text';

export type ProductFieldData = {
  name?: string;
  slug?: string;
  categoryId?: string;
  grade?: string | null;
  dimensions?: string | null;
  finish?: string | null;
  unit?: Unit;
  indicativeRate?: number | null;
  showPrice?: boolean;
  stockStatus?: StockStatus;
  description?: string | null;
  technicalNotes?: string | null;
  isActive?: boolean;
  isFeatured?: boolean;
  sortOrder?: number;
};

export type ProductInputResult =
  | { ok: true; data: ProductFieldData }
  | { ok: false; errors: Record<string, string> };

function has(obj: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key) && obj[key] !== undefined;
}

function cleanText(value: unknown, max: number): string {
  if (value === null || value === undefined) return '';
  return String(value).replace(/\r\n/g, '\n').replace(/[ \t]+\n/g, '\n').trim().slice(0, max);
}

function parseBoolean(value: unknown): boolean | undefined {
  if (typeof value === 'boolean') return value;
  if (value === 'true' || value === 'on' || value === '1') return true;
  if (value === 'false' || value === '0') return false;
  return undefined;
}

/**
 * Validate product fields coming from JSON (partial updates) or FormData (create / full edit).
 * `full` = true means every editable field is present in the source (create or edit form submit).
 */
export function parseProductInput(
  source: Record<string, unknown>,
  options: { mode: 'create' | 'update'; full: boolean }
): ProductInputResult {
  const errors: Record<string, string> = {};
  const data: ProductFieldData = {};
  const check = (key: string) => options.full || options.mode === 'create' || has(source, key);

  if (check('name')) {
    const name = cleanText(source.name, 140).replace(/\s{2,}/g, ' ');
    if (name.length < 2) errors.name = 'Product name is required (at least 2 characters).';
    else data.name = name;
  }

  if (options.full || has(source, 'slug')) {
    const rawSlug = cleanText(source.slug, 100);
    const fromName = data.name ? slugify(data.name) : '';
    const slug = slugify(rawSlug || fromName);
    if (slug) data.slug = slug;
    else if (rawSlug) errors.slug = 'Slug can only contain letters, numbers and hyphens.';
  }

  if (check('categoryId')) {
    const categoryId = cleanText(source.categoryId, 60);
    if (!categoryId) errors.categoryId = 'Please choose a category.';
    else data.categoryId = categoryId;
  }

  if (check('grade')) data.grade = cleanText(source.grade, 100) || null;
  if (check('dimensions')) data.dimensions = cleanText(source.dimensions, 180) || null;
  if (check('finish')) data.finish = cleanText(source.finish, 100) || null;

  if (check('unit')) {
    const unit = cleanText(source.unit, 20) || 'piece';
    if (!isUnit(unit)) errors.unit = 'Unit must be piece, set, pack or dozen.';
    else data.unit = unit;
  }

  if (check('indicativeRate')) {
    const raw = source.indicativeRate;
    const text = raw === null || raw === undefined ? '' : String(raw).trim();
    if (text === '') {
      data.indicativeRate = null;
    } else {
      const rate = Number(text);
      if (!Number.isFinite(rate) || rate < 0) errors.indicativeRate = 'Enter a valid rate of ₹0 or more, or leave blank.';
      else data.indicativeRate = Math.round(rate * 100) / 100;
    }
  }

  if (check('showPrice')) {
    data.showPrice = parseBoolean(source.showPrice) ?? true;
  }

  if (check('stockStatus')) {
    const stockStatus = cleanText(source.stockStatus, 20) || 'IN_STOCK';
    if (!isStockStatus(stockStatus)) errors.stockStatus = 'Invalid stock status.';
    else data.stockStatus = stockStatus;
  }

  if (check('description')) data.description = cleanText(source.description, 3000) || null;
  if (check('technicalNotes')) data.technicalNotes = cleanText(source.technicalNotes, 3000) || null;

  if (check('isActive')) data.isActive = parseBoolean(source.isActive) ?? true;
  if (check('isFeatured')) data.isFeatured = parseBoolean(source.isFeatured) ?? false;

  if (check('sortOrder')) {
    const sortOrder = Number(source.sortOrder);
    data.sortOrder = Number.isFinite(sortOrder) ? Math.trunc(sortOrder) : 0;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, data };
}

export function formDataToRecord(form: FormData): Record<string, unknown> {
  const record: Record<string, unknown> = {};
  form.forEach((value, key) => {
    if (typeof value === 'string') record[key] = value;
  });
  return record;
}
