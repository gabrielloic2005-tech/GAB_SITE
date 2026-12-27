export const UNITS = ['piece', 'set', 'pack', 'dozen'] as const;
export type Unit = (typeof UNITS)[number];

export const UNIT_OPTIONS: { value: Unit; label: string; rateSuffix: string }[] = [
  { value: 'piece', label: 'Piece (nos.)', rateSuffix: 'per piece' },
  { value: 'set', label: 'Set', rateSuffix: 'per set' },
  { value: 'pack', label: 'Pack', rateSuffix: 'per pack' },
  { value: 'dozen', label: 'Dozen (12 pcs)', rateSuffix: 'per dozen' }
];

export const UNIT_RATE_SUFFIX: Record<string, string> = {
  piece: 'per piece',
  set: 'per set',
  pack: 'per pack',
  dozen: 'per dozen'
};

/** Plural hints used for quantity placeholders, e.g. "10 pieces" / "3 sets". */
export const UNIT_QUANTITY_HINT: Record<string, string> = {
  piece: 'pieces',
  set: 'sets',
  pack: 'packs',
  dozen: 'dozen'
};

export const STOCK_STATUSES = ['IN_STOCK', 'LOW_STOCK', 'ON_ORDER'] as const;
export type StockStatus = (typeof STOCK_STATUSES)[number];

export const STOCK_META: Record<StockStatus, { label: string; description: string; badge: string; dot: string }> = {
  IN_STOCK: {
    label: 'In Stock',
    description: 'Ready stock on our Kakkanad shelves',
    badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    dot: 'bg-emerald-500'
  },
  LOW_STOCK: {
    label: 'Low Stock',
    description: 'Limited quantity remaining — confirm early',
    badge: 'border-amber-200 bg-amber-50 text-amber-800',
    dot: 'bg-amber-500'
  },
  ON_ORDER: {
    label: 'On Order',
    description: 'Arranged against confirmed order (2–5 working days)',
    badge: 'border-slate-200 bg-slate-100 text-slate-700',
    dot: 'bg-slate-400'
  }
};

export function isStockStatus(value: unknown): value is StockStatus {
  return typeof value === 'string' && (STOCK_STATUSES as readonly string[]).includes(value);
}

export function isUnit(value: unknown): value is Unit {
  return typeof value === 'string' && (UNITS as readonly string[]).includes(value);
}

export const INQUIRY_STATUSES = ['NEW', 'CONTACTED', 'QUOTED', 'WON', 'ARCHIVED'] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const INQUIRY_STATUS_META: Record<InquiryStatus, { label: string; badge: string; dot: string; description: string }> = {
  NEW: {
    label: 'New',
    badge: 'border-amber-300 bg-amber-100 text-amber-900',
    dot: 'bg-amber-500',
    description: 'Just received — needs a first response'
  },
  CONTACTED: {
    label: 'Contacted',
    badge: 'border-sky-300 bg-sky-100 text-sky-800',
    dot: 'bg-sky-500',
    description: 'We have spoken or messaged the customer'
  },
  QUOTED: {
    label: 'Quoted',
    badge: 'border-violet-300 bg-violet-100 text-violet-800',
    dot: 'bg-violet-500',
    description: 'Price shared, awaiting confirmation'
  },
  WON: {
    label: 'Won',
    badge: 'border-emerald-300 bg-emerald-100 text-emerald-800',
    dot: 'bg-emerald-500',
    description: 'Order confirmed'
  },
  ARCHIVED: {
    label: 'Archived',
    badge: 'border-slate-300 bg-slate-100 text-slate-600',
    dot: 'bg-slate-400',
    description: 'Closed or not proceeding'
  }
};

export function isInquiryStatus(value: unknown): value is InquiryStatus {
  return typeof value === 'string' && (INQUIRY_STATUSES as readonly string[]).includes(value);
}

export const PUBLIC_INQUIRY_SOURCES = ['WEBSITE', 'PRODUCT_PAGE', 'CONTACT_PAGE'] as const;
export type InquirySource = (typeof PUBLIC_INQUIRY_SOURCES)[number];

export const SOURCE_LABELS: Record<string, string> = {
  WEBSITE: 'Website',
  PRODUCT_PAGE: 'Product page enquiry',
  CONTACT_PAGE: 'Contact / quote form',
  ADMIN: 'Added by admin'
};

/**
 * Verified store details from the Google Maps listing — used for the embedded map,
 * "Open in Maps" / directions links and the Google rating shown on the public site.
 */
export const STORE_MAP = {
  lat: 10.0218395,
  lng: 76.3434003,
  placeId: 'ChIJJ9soCQANCDsRFtSf5VfXHlQ',
  rating: 4.3,
  reviewCount: 19,
  embedUrl: 'https://www.google.com/maps?q=10.0218395,76.3434003&z=17&output=embed',
  listingUrl:
    'https://www.google.com/maps/search/?api=1&query=NPS+METALS+TOWER+Mavelipuram+Rd+Thrikkakara+Kakkanad&query_place_id=ChIJJ9soCQANCDsRFtSf5VfXHlQ',
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=10.0218395,76.3434003&destination_place_id=ChIJJ9soCQANCDsRFtSf5VfXHlQ'
} as const;
