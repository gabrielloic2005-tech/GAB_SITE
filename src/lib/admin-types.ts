import type { Category, Inquiry, Product, ProductImage, SiteSettings } from '@prisma/client';

/** Plain, JSON-safe shapes shared between admin server pages, API responses and client components. */

export type AdminCategoryDTO = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
  updatedAt: string;
};

export type AdminProductImageDTO = {
  id: string;
  filename: string;
  alt: string | null;
  sortOrder: number;
};

export type AdminProductDTO = {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  grade: string | null;
  dimensions: string | null;
  finish: string | null;
  unit: string;
  indicativeRate: number | null;
  showPrice: boolean;
  stockStatus: string;
  description: string | null;
  technicalNotes: string | null;
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  category: { id: string; name: string; slug: string };
  images: AdminProductImageDTO[];
};

export type AdminInquiryDTO = {
  id: string;
  name: string;
  company: string | null;
  phone: string;
  email: string | null;
  city: string | null;
  productId: string | null;
  productName: string | null;
  grade: string | null;
  dimensions: string | null;
  quantity: string | null;
  message: string | null;
  source: string;
  status: string;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
  product: { id: string; name: string; slug: string } | null;
};

export type AdminSettingsDTO = {
  companyName: string;
  tagline: string | null;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  gstin: string | null;
  businessHours: string;
  announcementText: string | null;
  announcementActive: boolean;
  updatedAt: string;
};

export function toCategoryDTO(c: Category & { _count?: { products: number } }): AdminCategoryDTO {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    sortOrder: c.sortOrder,
    isActive: c.isActive,
    productCount: c._count?.products ?? 0,
    updatedAt: c.updatedAt.toISOString()
  };
}

export function toProductDTO(
  p: Product & {
    category: { id: string; name: string; slug: string };
    images: ProductImage[];
  }
): AdminProductDTO {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    categoryId: p.categoryId,
    grade: p.grade,
    dimensions: p.dimensions,
    finish: p.finish,
    unit: p.unit,
    indicativeRate: p.indicativeRate,
    showPrice: p.showPrice,
    stockStatus: p.stockStatus,
    description: p.description,
    technicalNotes: p.technicalNotes,
    isActive: p.isActive,
    isFeatured: p.isFeatured,
    sortOrder: p.sortOrder,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    category: { id: p.category.id, name: p.category.name, slug: p.category.slug },
    images: p.images.map((img) => ({
      id: img.id,
      filename: img.filename,
      alt: img.alt,
      sortOrder: img.sortOrder
    }))
  };
}

export function toInquiryDTO(
  i: Inquiry & { product?: { id: string; name: string; slug: string } | null }
): AdminInquiryDTO {
  return {
    id: i.id,
    name: i.name,
    company: i.company,
    phone: i.phone,
    email: i.email,
    city: i.city,
    productId: i.productId,
    productName: i.productName,
    grade: i.grade,
    dimensions: i.dimensions,
    quantity: i.quantity,
    message: i.message,
    source: i.source,
    status: i.status,
    adminNotes: i.adminNotes,
    createdAt: i.createdAt.toISOString(),
    updatedAt: i.updatedAt.toISOString(),
    product: i.product ? { id: i.product.id, name: i.product.name, slug: i.product.slug } : null
  };
}

export function toSettingsDTO(s: SiteSettings): AdminSettingsDTO {
  return {
    companyName: s.companyName,
    tagline: s.tagline,
    address: s.address,
    phone: s.phone,
    whatsapp: s.whatsapp,
    email: s.email,
    gstin: s.gstin,
    businessHours: s.businessHours,
    announcementText: s.announcementText,
    announcementActive: s.announcementActive,
    updatedAt: s.updatedAt.toISOString()
  };
}
