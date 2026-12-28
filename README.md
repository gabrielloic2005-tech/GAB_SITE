# NPS Metals Tower — Website & Admin Portal

A full-stack website and staff portal for **NPS METALS TOWER**, a kitchenware, cookware and kitchen equipment store on Mavelipuram Rd, Thrikkakara, Edappally, Kakkanad, Keralam 682030 (stainless steel cookware, pressure cookers, triply & brass utensils, utensils & storage, dining & serving, small appliances and hotel & catering supplies).

> Despite the historic name, this is a **kitchenware store** — not a heavy-metallurgy or raw-steel supplier. The public website and the admin portal are written for retail and bulk kitchenware buyers.

The public website presents the kitchenware catalog, six kitchen categories, real store photography and quote request forms. A password-protected admin portal lets the store team manage products, prices, stock, photos, categories, customer enquiries and site settings without touching code.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router) + React 19 + TypeScript |
| Styling | Tailwind CSS 3 (dark charcoal ink / steel / amber design system, Oswald + Inter via `next/font`) |
| Database | PostgreSQL via Prisma ORM 6 (Supabase — transaction-mode pooler on port 6543 at runtime, session-mode pooler on port 5432 for schema commands; see `.env.example`) |
| Auth | Server-signed HMAC-SHA256 session cookie (Web Crypto, works in Edge middleware + Node), `scrypt` password hashing |
| Uploads | Local disk (`public/uploads/`), served through a validating route handler |
| Icons | lucide-react |

---

## Features

### Public website

- **Home** (`/`) — two-column hero with a real in-store photo background, "In-store catalog / Featured kitchenware" panel (4 featured products with real thumbnails, prices and stock labels), live stats (products in store, kitchen categories, Google rating, GST), six kitchen categories, featured grid, services, quote checklist, and hours / address / GSTIN from settings.
- **Products** (`/products`) — filter by kitchen category, material / grade, availability (In Stock / Low Stock / On Order) and free-text search across name, material, capacity, finish and description. Filters live in the URL so results are shareable.
- **Product detail** (`/products/[slug]`) — photo gallery (or per-category kitchenware SVG illustration when a product has no photo), material / grade, size / capacity, finish, supply unit (`piece` / `set` / `pack` / `dozen`), indicative price or "Price on request", care & specification notes, WhatsApp enquiry button and a pre-filled product enquiry form. Related products from the same category.
- **About** (`/about`) — story, **Store gallery** with real photos from the store's Google Maps listing, business details (4.3 / 5 from 19 Google reviews), capabilities and values.
- **Contact** (`/contact`) — store address, phone, WhatsApp, email, GSTIN, business hours, embedded Google Map (place `ChIJJ9soCQANCDsRFtSf5VfXHlQ`) and the quote form (stored with status `NEW`).
- Floating WhatsApp button, announcement bar (when enabled in settings), responsive header/footer.
- Prices formatted in Indian Rupees (`en-IN`), timestamps shown in IST.

### Admin portal (`/admin`)

- **Login** (`/admin/login`) — email + password, rate limited (5 failed attempts in 15 minutes locks that IP for 15 minutes), signed session cookie valid for 8 hours.
- **Dashboard** — active products, low-stock / on-order count, new inquiries, inquiries received this month, 5 most recent inquiries, stock watch list and shortcuts.
- **Products** (`/admin/products`) — search, category filter, stock-level filter, inline toggles for **Live on website**, **Stock status** and **Featured**, edit and safe delete with confirmation modal. The product form supports auto-generated unique slugs, all specification fields (material / grade, size / capacity, finish, supply unit, price), show/hide price, image upload (JPEG/PNG/WebP, max 5 MB, up to 6 per product) and image removal.
- **Categories** (`/admin/categories`) — create, rename, reorder (up/down), hide/show and delete. Deleting a category that still has products requires choosing a destination category to move them to; the last remaining category cannot be deleted.
- **Inquiries** (`/admin/inquiries`) — status tabs with counts (New / Contacted / Quoted / Won / Archived), search by name, phone or company, detail drawer with full requirement, linked product, IST timestamps, status selector, internal admin notes, one-click WhatsApp reply and CSV export of the filtered list.
- **Site settings** (`/admin/settings`) — company name, tagline, GSTIN, address, phone, WhatsApp number, email, business hours and announcement bar. Changes reflect on the public website immediately (all public pages are rendered dynamically).

---

## Getting started

### Prerequisites

- Node.js 18.18+ (Node 20 LTS recommended) and npm
- Network access on first run so `next/font/google` can download Oswald and Inter at build time

### 1. Install dependencies

```bash
cd nps-metals-portal
npm install
```

`postinstall` runs `prisma generate`.

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in real values:

```bash
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
```

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Runtime PostgreSQL connection string. For Supabase use the **transaction-mode pooler** (IPv4-compatible): `postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1`. One connection per serverless instance avoids exhausting the session pooler's 15-client limit on hosts like Vercel. The direct `db.<project-ref>.supabase.co` host is IPv6-only and fails on IPv4 networks |
| `DIRECT_URL` | Yes (Prisma CLI) | **Session-mode pooler** URI (port `5432`) on the same host, used only by Prisma schema commands (`prisma db push`, `prisma db seed`). Not needed at runtime |
| `ADMIN_EMAIL` | Yes | Admin sign-in email used by the seed script |
| `ADMIN_PASSWORD` | Yes | Admin password (min. 8 characters). Re-running the seed updates the password |
| `ADMIN_SESSION_SECRET` | Yes (prod) | Random secret of at least 16 characters used to sign session cookies. Generate with `openssl rand -hex 32`. In production, sessions are rejected if it is missing or too short |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | No | Fallback WhatsApp number with country code (the live value is managed in `/admin/settings`) |

### 3. Create the database schema

The schema targets PostgreSQL (Supabase). Push it to the database configured in `DIRECT_URL` (via the schema's `directUrl`):

```bash
npx prisma db push
# or start from an empty database (drops existing tables/data):
npx prisma db push --force-reset --skip-generate
```

> `prisma/migrations/20261221031614_init` is the old SQLite migration and is not compatible with PostgreSQL — use `prisma db push` (as above) rather than `prisma migrate deploy` for Supabase.

### 4. Seed the database

```bash
npx prisma db seed
# or: npm run db:seed
```

The seed script (`prisma/seed.ts`) sets up:

- the admin user from `ADMIN_EMAIL` / `ADMIN_PASSWORD` (password hashed with scrypt);
- **6 kitchen categories** — Cookware, Pressure Cookers, Utensils & Storage, Dining & Serving, Small Appliances, Hotel & Catering Supplies;
- **20 kitchenware products** (4 marked as featured, 15 with real product photos; the rest use the kitchenware SVG illustration);
- default site settings (created once — later edits in `/admin/settings` are never overwritten);
- 3 sample inquiries (only when the inquiries table is empty).

> **Resetting after older seed versions:** settings are inserted with an empty `update`, so a database seeded by an earlier version keeps its old company name, address and phone. Reset it before re-seeding:
>
> ```bash
> npx prisma db push --force-reset
> npx prisma db seed
> ```

### 5. Run in development

```bash
npm run dev
```

- Public website: <http://localhost:3000>
- Admin portal: <http://localhost:3000/admin> (sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`)

### 6. Production build

```bash
npm run build
npm run start
```

`npm run build` runs `prisma generate && next build`. Use `npm run start -- -p 3100` to pick a port.

---

## npm scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Generate Prisma client and build for production |
| `npm run start` | Start the production server |
| `npm run lint` | Run Next.js lint (linting is skipped during builds by config) |
| `npm run db:migrate` | `prisma migrate dev` (create/apply migrations in development) |
| `npm run db:deploy` | `prisma migrate deploy` (apply committed migrations in production) |
| `npm run db:seed` | Seed the database |
| `npm run db:studio` | Open Prisma Studio to inspect data |

---

## Business details used in the seed

| Field | Value |
| --- | --- |
| Name | NPS Metals Tower |
| Type | Kitchenware, cookware & kitchen equipment store |
| Address | Mavelipuram Rd, Mavelipuram, Thrikkakara, Edappally, Kakkanad, Keralam 682030, India |
| Phone / WhatsApp | +91 90742 27563 (`wa.me/919074227563`) |
| Hours | Mon–Sat: 8:00 AM – 8:00 PM · Sunday: 8:00 AM – 7:00 PM |
| Google rating | 4.3 / 5 from 19 reviews |
| Google Maps place | `ChIJJ9soCQANCDsRFtSf5VfXHlQ` · `10.0218395, 76.3434003` |
| Email / GSTIN | `sales@npsmetals.in` · `32ABCDE1234F1Z5` (placeholder — edit in admin settings) |

---

## Images and media

| Location | Contents | Source |
| --- | --- | --- |
| `public/images/store/` | `hero-store.jpg` (hero background) and 7 `gallery-*.jpg` photos used in the About store gallery | Real photos from the NPS Metals Tower Google Maps listing (cropped/optimised for web) |
| `public/uploads/` (seeded products) | 9 product crops from the store's Google Maps listing (pressure cooker shelf, mixer grinder shelf & close-up, idli pot, SS hot pots, steel tumblers, induction cooktop, SS storage containers, commercial aluminium pot) + 6 kitchenware product photos (casserole pot, ceramic dinner set, festive serving set, ceramic canisters, cutlery set, blender) | Store listing photos; remaining product shots are clean kitchenware photography |
| `public/uploads/` (runtime) | New images uploaded through `/admin/products` | Store staff |

Products without a photo automatically show a kitchenware SVG illustration (`src/components/public/ProductArt.tsx`) matched to the product's category (cookware, pressure cooker, storage, dining, appliance or catering).

---

## Project structure

```
nps-metals-portal/
├─ prisma/
│  ├─ schema.prisma          # AdminUser, Category, Product, ProductImage, Inquiry, SiteSettings
│  ├─ seed.ts                # Seed (admin, 6 categories, 20 products, settings, sample inquiries)
│  ├─ migrations/            # Legacy SQLite init migration (not used with PostgreSQL — use `prisma db push`)
│  └─ dev.db                 # Old local SQLite file (unused; DATABASE_URL now points to PostgreSQL)
├─ public/
│  ├─ images/store/          # Real store photos (hero background + About gallery)
│  └─ uploads/               # Seeded product photos + runtime-uploaded product images (served via /uploads/[filename])
├─ src/
│  ├─ middleware.ts          # Guards /admin/* and /api/admin/* using the signed session cookie
│  ├─ lib/
│  │  ├─ prisma.ts           # PrismaClient singleton
│  │  ├─ session.ts          # HMAC-SHA256 session tokens (Edge + Node)
│  │  ├─ password.ts         # scrypt password hashing/verification
│  │  ├─ auth.ts             # Session helper, 401 helper, same-origin CSRF check, client IP
│  │  ├─ rate-limit.ts       # Login lockout + fixed-window limiter for public forms
│  │  ├─ uploads.ts          # Image validation (MIME + magic bytes), safe names, 5 MB limit
│  │  ├─ inquiries.ts        # Public inquiry validation/normalisation
│  │  ├─ inquiry-query.ts    # Shared admin inquiry filter builder (list + CSV export)
│  │  ├─ product-input.ts    # Product field validation for JSON + multipart payloads
│  │  ├─ slug-server.ts      # Unique slug generation (products, categories)
│  │  ├─ settings.ts         # Site settings loader + defaults
│  │  ├─ constants.ts        # Units (piece/set/pack/dozen), stock statuses, inquiry statuses, sources, STORE_MAP
│  │  ├─ format.ts           # INR (en-IN) formatting, IST dates, month bounds
│  │  ├─ text.ts             # slugify, phone normalisation, wa.me links, email check
│  │  └─ admin-types.ts      # JSON-safe DTOs for admin client components
│  ├─ components/
│  │  ├─ public/             # SiteHeader, SiteFooter, ProductCard, ProductArt, ProductFilters,
│  │  │                      # ProductGallery, StockBadge, InquiryForm, FloatingWhatsApp, WhatsAppIcon
│  │  └─ admin/              # AdminSidebar, LoginForm, ProductsManager, ProductForm,
│  │                         # CategoriesManager, InquiriesManager, SettingsForm, feedback (Toast/Modal)
│  └─ app/
│     ├─ layout.tsx          # Fonts + metadata
│     ├─ globals.css         # Tailwind layers + design-system component classes
│     ├─ not-found.tsx
│     ├─ (site)/             # Public website (header/footer layout)
│     │  ├─ page.tsx                     # /
│     │  ├─ products/page.tsx            # /products
│     │  ├─ products/[slug]/page.tsx     # /products/[slug]
│     │  ├─ about/page.tsx               # /about (store gallery)
│     │  └─ contact/page.tsx             # /contact
│     ├─ admin/
│     │  ├─ layout.tsx                   # Admin shell metadata (noindex)
│     │  ├─ login/page.tsx               # /admin/login
│     │  └─ (dashboard)/                 # Authenticated area with sidebar
│     │     ├─ layout.tsx, page.tsx      # /admin (dashboard)
│     │     ├─ products/page.tsx, new/page.tsx, [id]/page.tsx
│     │     ├─ categories/page.tsx
│     │     ├─ inquiries/page.tsx
│     │     └─ settings/page.tsx
│     ├─ api/
│     │  ├─ inquiries/route.ts           # Public POST → new inquiry (status NEW, rate limited)
│     │  ├─ auth/login/route.ts, logout/route.ts
│     │  └─ admin/
│     │     ├─ products/route.ts, [id]/route.ts
│     │     ├─ categories/route.ts, [id]/route.ts, reorder/route.ts
│     │     ├─ inquiries/route.ts, [id]/route.ts, export/route.ts
│     │     └─ settings/route.ts
│     └─ uploads/[filename]/route.ts     # Serves uploaded images with strict filename checks
├─ .env.example
├─ next.config.ts            # Security headers, no-store for /admin & /api
├─ tailwind.config.ts
└─ package.json
```

---

## Data model (Prisma / PostgreSQL)

- **AdminUser** — `email` (unique), `passwordHash` (`scrypt$salt$hash`), `name`.
- **Category** — `name`, `slug` (unique), `description`, `sortOrder`, `isActive`; deleting is restricted while products reference it (the API offers reassignment).
- **Product** — `name`, `slug` (unique), `categoryId`, `grade` (shown as *Material / grade*), `dimensions` (shown as *Size / capacity*), `finish`, `unit` (`piece` | `set` | `pack` | `dozen`), `indicativeRate` (nullable, ₹ per unit), `showPrice`, `stockStatus` (`IN_STOCK` | `LOW_STOCK` | `ON_ORDER`), `description`, `technicalNotes` (shown as *Care & specifications*), `isActive`, `isFeatured`, `sortOrder`, `images`.
- **ProductImage** — `productId` (cascade delete), `filename`, `alt`, `sortOrder`.
- **Inquiry** — `name`, `company`, `phone`, `email`, `city`, `productId` (set null on delete) + `productName` snapshot, `grade` (material / specification), `dimensions` (size / capacity), `quantity`, `message`, `source` (`WEBSITE` | `PRODUCT_PAGE` | `CONTACT_PAGE`), `status` (`NEW` | `CONTACTED` | `QUOTED` | `WON` | `ARCHIVED`), `adminNotes`, timestamps.
- **SiteSettings** — single row (`id = 1`): company name, tagline, address, phone, WhatsApp, email, GSTIN, business hours, announcement text + active flag.

---

## Security notes

- **Sessions** — HMAC-SHA256 signed tokens (`base64url(payload).base64url(signature)`) stored in the `nps_admin_session` cookie: `HttpOnly`, `SameSite=Lax`, `Secure` in production, 8-hour expiry. Changing `ADMIN_SESSION_SECRET` invalidates all sessions.
- **Passwords** — hashed with Node's `crypto.scrypt` and a per-password random salt; compared in constant time.
- **Authorisation** — `src/middleware.ts` redirects unauthenticated page requests to `/admin/login?next=…` and returns `401` JSON for `/api/admin/*`. Every admin route handler and layout re-verifies the session server-side.
- **CSRF hardening** — mutating admin/auth requests that carry an `Origin` header must match the serving host.
- **Rate limiting** — login: 5 failures per IP within 15 minutes locks sign-in for 15 minutes (`429` + `Retry-After`); public inquiry endpoint: 12 submissions per IP per 10 minutes.
- **Uploads** — only JPEG, PNG and WebP up to 5 MB; file contents are checked by magic bytes and must match the declared MIME type; files are stored with generated safe names (`img-<base36>-<hex>.<ext>`); the serving route rejects any name that does not match `SAFE_FILENAME`.
- **Headers** — `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `poweredByHeader: false`; `Cache-Control: no-store` on `/admin/*` and `/api/*`.
- **Public forms** — the client can never set inquiry `status` (always forced to `NEW`); product IDs are validated against active products and the product name is snapshotted.

> The rate limiter keeps state in memory (per server process), which is sufficient for a single-instance deployment. If you scale horizontally, move the counters to a shared store such as Redis.

---

## Deployment notes

1. Set environment variables on the host — `DATABASE_URL` (transaction pooler, port 6543, `?pgbouncer=true&connection_limit=1`), `DIRECT_URL` (session pooler, port 5432), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` (≥ 16 characters), `NEXT_PUBLIC_WHATSAPP_NUMBER`. Never commit `.env`. On Vercel every serverless instance opens its own connection: do **not** point production `DATABASE_URL` at session mode (port 5432) without a strict `connection_limit` — bursts of cold functions trigger `EMAXCONNSESSION: max clients reached in session mode ... pool_size: 15` and 500 errors.
2. Push the schema to the PostgreSQL database (`npx prisma db push`, or `--force-reset` on a fresh database), then `npx prisma db seed` (optional, for initial data). `prisma migrate deploy` is not usable with the old SQLite migration in `prisma/migrations/`.
3. Run `npm run build` then `npm run start` behind HTTPS (the session cookie is marked `Secure` in production, so serve over HTTPS).
4. **Persistent storage** — the database is PostgreSQL on Supabase (connection via the IPv4-compatible pooler host). Uploaded product images are still written to `public/uploads/`, which requires a persistent disk; on serverless hosts with an ephemeral filesystem (e.g. Vercel) admin-uploaded images will not survive a redeploy — move uploads to object storage (e.g. Supabase Storage) for production. The seeded photos bundled in `public/uploads/` are part of the build and serve normally.
5. All public pages are dynamic (`force-dynamic`), so edits made in the admin portal appear on the next page load without a rebuild.
