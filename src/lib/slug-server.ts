import { prisma } from './prisma';
import { slugify } from './text';

function withSuffix(base: string, n: number): string {
  return `${base}-${n}`.slice(0, 90).replace(/-+$/g, '');
}

/** Generate a unique product slug, appending -2, -3 … when the base is already taken. */
export async function uniqueProductSlug(input: string, excludeId?: string): Promise<string> {
  const base = slugify(input) || 'product';
  let candidate = base;
  let n = 2;
  for (;;) {
    const existing = await prisma.product.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!existing || existing.id === excludeId) return candidate;
    candidate = withSuffix(base, n++);
  }
}

/** Generate a unique category slug. */
export async function uniqueCategorySlug(input: string, excludeId?: string): Promise<string> {
  const base = slugify(input) || 'category';
  let candidate = base;
  let n = 2;
  for (;;) {
    const existing = await prisma.category.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!existing || existing.id === excludeId) return candidate;
    candidate = withSuffix(base, n++);
  }
}
