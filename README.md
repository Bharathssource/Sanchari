# 🌿 SANCHARI — Master Project Documentation

> **"Count Memories, Not Years."**  
> SANCHARI is a premium travel, trekking, and experiential tour platform engineered for weekend escapes, spiritual journeys, and outdoor expeditions across Karnataka, Kerala, and South India.

---

## 🧭 Navigation & Documentation Quick Links

Whether you are the **business owner**, an **operations coordinator**, or a **software developer**, dedicated guides exist for your role:

| For Who | Read This Document | What It Covers |
| :--- | :--- | :--- |
| 🧑‍💼 **Business Owner / Non-Technical Client** | [**`docs/CLIENT-MANUAL.md`**](./docs/CLIENT-MANUAL.md) | Step-by-step guide with zero technical jargon: adding packages, changing prices, managing enquiries, editing the homepage, and website settings. |
| 📋 **Account Custody & Handover** | [**`docs/HANDOVER.md`**](./docs/HANDOVER.md) & [**`docs/HANDOVER-CHECKLIST.md`**](./docs/HANDOVER-CHECKLIST.md) | Official account ownership, handover protocol, credentials custody, and security rules. |
| 🛠️ **Developer & System Architecture** | [**`docs/ARCHITECTURE.md`**](./docs/ARCHITECTURE.md) | Technical architecture, database schemas, 36 API routes, RBAC security, dual-layer catalogue resilience, and performance specs. |
| ⚙️ **Developer Operations & Testing** | [**`docs/OPERATIONS.md`**](./docs/OPERATIONS.md) | Development setup, safe database migrations, backup routines, Playwright test suites, and production deployment. |
| 🚨 **Troubleshooting & Disaster Recovery** | [**`docs/TROUBLESHOOTING.md`**](./docs/TROUBLESHOOTING.md) | Problem-solving decision tree ("Website down", "Price wrong", "Login failed"), recovery procedures, and plain-English glossary. |
| ☁️ **Production Cloud Setup** | [**`docs/ACCOUNT-SETUP-CHECKLIST.md`**](./docs/ACCOUNT-SETUP-CHECKLIST.md) | Guide for client to set up Supabase, Cloudflare, Resend, and domain accounts. |
| 🗄️ **Database Migration Blueprint** | [**`docs/PRODUCTION-DATABASE-MIGRATION.md`**](./docs/PRODUCTION-DATABASE-MIGRATION.md) | Step-by-step technical script to migrate and seed the live PostgreSQL/Supabase database. |

---

## 🚀 Technology Stack

SANCHARI is built on a modern, high-performance TypeScript and React architecture:

- **Framework**: [Next.js 16.3.0](https://nextjs.org) (App Router, Turbopack, React Server Components)
- **UI Library**: [React 19.2.8](https://react.dev)
- **Styling**: [Tailwind CSS 4.0](https://tailwindcss.com) with `@tailwindcss/postcss`
- **Animation & Motion**: [Framer Motion 12](https://www.framer.com/motion/) & [Lenis Smooth Scroll](https://lenis.darkroom.engineering/)
- **Icons**: [Lucide React](https://lucide.dev)
- **Database & ORM**: [Prisma 6.4.0](https://www.prisma.io) with PostgreSQL (compatible with Supabase Cloud Postgres)
- **Authentication**: Dual-mode auth — Supabase Auth (Production) with PBKDF2/scrypt local cryptographic fallback (Development)
- **Admin Session Security**: Server-side HMAC-SHA256 signed `httpOnly` session cookies verified against database role (`ADMIN`)
- **Transactional Email**: [Resend API](https://resend.com) with database email audit logging and development simulated logging
- **Validation**: [Zod 4.4.3](https://zod.dev) schema validation across all mutations and API routes
- **Testing**: [Playwright 1.62.1](https://playwright.dev) end-to-end testing across 19 viewports and package verification suites

---

## 🗂️ Where Everything Lives (Project Structure)

Here is a clear map of every important directory in the project:

```text
sanchari/
├── app/                  # Next.js App Router (Public routes, Admin Portal, and API endpoints)
│   ├── (public)/         # Public pages (/, /one-day-trips, /two-day-trips, /search, /cart, etc.)
│   ├── admin/            # God-Level Admin Portal (/admin, /admin/trips, /admin/enquiries, etc.)
│   └── api/v1/           # 36 REST API Route Handlers (/api/v1/admin/*, /api/v1/auth/*, etc.)
├── components/           # Modular React Components
│   ├── admin/            # Dedicated admin management clients, modals, forms, and headers
│   ├── home/             # Homepage video hero, promotional notice bar, search bar, category cards
│   ├── layout/           # Global Navbar, Footer, Mobile Drawer, and unified header stack
│   ├── trips/            # Package detail client views, enquiry forms, and filter sidebars
│   └── ui/               # Reusable UI primitives (TripCard, PackagePrice, FloatingWidgets, etc.)
├── data/                 # Authoritative Static Data (Fallback catalogue, brand config, destinations)
│   ├── trips.ts          # Complete 23-package static catalogue (Fallback safety layer)
│   ├── site-config.ts    # Single source of truth for business contact details, phone, and WhatsApp
│   ├── destinations.ts   # Curated destination overviews (Gokarna, Coorg, Chikmagalur, etc.)
│   └── media-config.ts   # Video posters, video streams, and static media references
├── docs/                 # Complete Documentation Suite (Client manual, architecture, operations)
├── lib/                  # Core Business Logic, Database Clients, and Utility Libraries
│   ├── admin-auth.ts     # Admin session tokens, HMAC signing, RBAC role verification
│   ├── admin-cms.ts      # CMS helpers (Activity log, Homepage sections, Banners, Trash bin)
│   ├── auth-context.tsx  # Client-side traveler auth context
│   ├── email.ts          # Resend transactional email client & notification templates
│   ├── packages.ts       # Hybrid database + static catalogue queries and data mappers
│   ├── prisma.ts         # Singleton Prisma client instance with connection management
│   ├── supabase.ts       # Client-side Supabase client initialization
│   └── supabase-admin.ts # Privileged server-side Supabase client (service-role protected)
├── prisma/               # Database Architecture
│   ├── schema.prisma     # Authoritative Prisma schema (16 PostgreSQL models)
│   ├── seed.ts           # Seeding script for 23 packages, destinations, and initial settings
│   └── migrations/       # Versioned SQL migrations for PostgreSQL
├── public/               # Static Web Assets (Publicly served images, icons, video)
│   ├── images/           # Curated destination, trip, and hero photography
│   ├── videos/           # Compressed hero video loops (Desktop & Mobile optimized)
│   └── uploads/          # Local media uploads directory (Development fallback)
└── tests/                # Playwright End-to-End & Responsive Test Suites
    ├── *-master.spec.ts  # Package-specific comprehensive verification suites
    ├── responsive-master # 19-viewport responsive layout and zero-overlap test suite
    ├── auth/             # Authentication & user session tests
    ├── e2e/              # Cart, Wishlist, and booking flow tests
    └── search/           # Autocomplete and global search tests
```

---

## ⚡ Quickstart Guide (Local Development)

### Prerequisites
- **Node.js**: v20.x or v22.x (LTS recommended)
- **npm**: v10.x+
- **Git**

### Installation Steps

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Bharathssource/Sanchari.git
   cd Sanchari
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```
   *Note: `npm install` automatically triggers `prisma generate` via the `postinstall` script in `package.json`.*

3. **Configure environment variables**:
   ```bash
   cp .env.example .env.local
   ```
   *(For local testing without external services, the built-in development fallbacks allow running without configuring third-party accounts.)*

4. **Start the local development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Run the production build simulation**:
   ```bash
   npm run build
   npm run start
   ```

---

## 🧪 Testing & Quality Assurance

SANCHARI maintains automated Playwright test suites covering 19 viewport sizes, strict UI prohibitions, and business logic:

```bash
# Run all automated tests
npm run test:e2e

# Run tests with HTML visual report
npm run test:report

# Run the 19-viewport responsive layout master test
npx playwright test tests/responsive-master.spec.ts

# Run package-specific master tests
npx playwright test tests/chikmagalur-master.spec.ts tests/hampi-master.spec.ts tests/gokarna-master.spec.ts

# Run ESLint validation
npm run lint -- --quiet

# Run TypeScript compiler check
npx tsc --noEmit
```

---

## 🛡️ Critical Developer Guardrails (What You Must NEVER Change)

To protect the integrity of the business, future developers **must** adhere to these strict rules:

1. **Exact 23 Packages**: The catalogue contains **exactly 23 approved packages**. Do NOT create, duplicate, or delete packages without client instruction.
2. **Authoritative Pricing Rule**:
   - The **selling price** is the source of truth.
   - The **original/struck price** is fixed at **selling price + ₹500** across all standard packages.
   - **Hogenakkal Special Rule**: Base package ₹1,199, display price ₹1,699, optional coracle ride ₹500.
3. **Sunrise Treks Note**: All 5 sunrise treks must maintain the mandatory group of 10 note.
4. **Zero-Tolerance Prohibitions on Package Detail Pages**:
   - Do **NOT** display user review counts or star ratings on package pages.
   - Do **NOT** display difficulty levels (e.g. "Moderate", "Challenging") on package detail pages.
   - Do **NOT** render external competitor branding (e.g. "Escape2Explore").
5. **Database Safety**: NEVER run `npx prisma migrate reset` or `DROP DATABASE` on any database containing live data. Always use safe migrations.

---

## 📞 Support & Contacts

- **Platform Name**: SANCHARI (Count Memories, Not Years)
- **Official Email**: `sancharitrips2.0@gmail.com`
- **Official WhatsApp / Phone**: `+91 99864 25593`
- **Location**: Bengaluru, Karnataka, India
