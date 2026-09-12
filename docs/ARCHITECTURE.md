# 🏗️ SANCHARI — Master Technical Architecture Specification

> **Engineering Architecture, Data Models, Security & API Specification**  
> **Platform**: SANCHARI — *"Count Memories, Not Years"*  
> **Core Stack**: Next.js 16.3 (Turbopack, App Router) • React 19 • TypeScript 5 • Tailwind CSS 4 • Prisma 6 • PostgreSQL / Supabase  

---

## 1. High-Level System Architecture

SANCHARI operates on a hybrid Server-Component and Edge-Ready architecture designed for fast First Contentful Paint (FCP), zero Cumulative Layout Shift (CLS), and resilient offline/fallback operation.

```mermaid
flowchart TD
    subgraph Client Tier
        Browser["Traveler Browser / Mobile Phone"]
        AdminBrowser["Administrator Device"]
    end

    subgraph Edge & CDN Layer
        Cloudflare["Cloudflare / Edge CDN (Global Cache & SSL Padlock)"]
    end

    subgraph Next.js 16 Application Server
        RSC["React Server Components (RSC) & Streaming SSR"]
        API["36 REST API Route Handlers (/api/v1/*)"]
        AdminGuard["Server-Side Admin RBAC & HMAC Session Guard"]
        PackageEngine["Hybrid Package Resolution Engine (packages.ts)"]
    end

    subgraph Dual-Layer Data Store
        Prisma["Prisma ORM Client (lib/prisma.ts)"]
        Postgres[("PostgreSQL Database (Supabase Cloud)")]
        StaticFallback[("Static Catalogue Fallback (data/trips.ts)")]
    end

    subgraph External Cloud Services
        SupabaseAuth["Supabase Auth Service (OAuth & Email Auth)"]
        Resend["Resend API (Transactional Email Dispatch)"]
    end

    Browser --> Cloudflare
    AdminBrowser --> Cloudflare
    Cloudflare --> RSC
    Cloudflare --> API

    RSC --> PackageEngine
    API --> AdminGuard
    AdminGuard --> Prisma

    PackageEngine -->|1. Attempt Live Query| Prisma
    Prisma -->|Primary Source| Postgres
    PackageEngine -.->|2. Fallback on DB Error| StaticFallback

    API --> SupabaseAuth
    API --> Resend
```

---

## 2. Dual-Layer Catalogue Resilience Architecture

A primary architectural hallmark of SANCHARI is its **zero-downtime catalogue resilience**. The public website never crashes even if the external database is undergoing maintenance or experiencing network partitions.

### How the Dual-Layer Engine Works (`lib/packages.ts`)
1. **Primary Database Path**:
   - Next.js Server Components call `getAllPackages()` or `getPackageBySlug(slug)`.
   - The engine queries PostgreSQL via Prisma with optimized single-query `include` relations (fetching highlights, inclusions, exclusions, itinerary, and pickups simultaneously to eliminate N+1 overhead).
   - If the database returns published packages, they are mapped via `mapDbTripToTrip()` and rendered immediately.
2. **Resilient Static Fallback Path**:
   - If the database connection times out, returns an initialization error, or is unreachable (e.g. during cloud maintenance), the query is caught in a `try/catch` block.
   - The engine logs a non-blocking warning and seamlessly falls back to the authoritative 23-package static catalogue in `data/trips.ts`.
   - **Result**: Travelers continue browsing, searching, and viewing trip details without interruption.

---

## 3. Database Schema & Data Models (Prisma 6.4)

The database schema is defined authoritatively in `prisma/schema.prisma`. It comprises 16 PostgreSQL tables, normalized relations, and performance indexes:

### Core Models Summary

| Model | Table Name | Purpose | Primary Relations |
| :--- | :--- | :--- | :--- |
| **Profile** | `profiles` | User accounts (travelers, guides, admins). | Bookings, Wishlists, Reviews, CouponRedemptions, Notifications |
| **Destination** | `destinations` | Geographic regions (Gokarna, Coorg, Chikmagalur). | Trips (`1-to-many`) |
| **Category** | `categories` | Tour durations & themes (One-Day, Two-Day, Sunrise). | Trips (`1-to-many`) |
| **Trip** | `trips` | Core travel package specification (pricing, duration, badges). | Destination, Category, Images, Departures, Itinerary, Inclusions |
| **TripImage** | `trip_images` | Photo gallery and primary hero images for trips. | Trip (`many-to-1`, onDelete: Cascade) |
| **TripDeparture** | `trip_departures` | Specific calendar dates, seat quotas, and booking status. | Trip, Bookings (`many-to-1`) |
| **PickupPoint** | `pickup_points` | Boarding stops (location name, time, Google Maps URL). | Trip, Bookings (`many-to-1`) |
| **TripDroppingPoint** | `trip_dropping_points` | Return dropping locations. | Trip (`many-to-1`) |
| **ItineraryDay** | `itinerary_days` | Step-by-step tour plan (time, title, description). | Trip (`many-to-1`, ordered by dayNumber) |
| **TripHighlight** | `trip_highlights` | Key marketing highlights of the expedition. | Trip (`many-to-1`) |
| **TripInclusion** | `trip_inclusions` | Items covered in the tour price. | Trip (`many-to-1`) |
| **TripExclusion** | `trip_exclusions` | Items not covered in the tour price. | Trip (`many-to-1`) |
| **TripCarryItem** | `trip_carry_items` | Recommended packing items ("Things to Carry"). | Trip (`many-to-1`) |
| **TripFeature** | `trip_features` | Feature strip badges (Guide, Campfire, Waterfall). | Trip (`many-to-1`) |
| **TripNote** | `trip_notes` | Operational notes (e.g. sunrise trek group size rules). | Trip (`many-to-1`) |
| **Enquiry** | `enquiries` | Inbound customer leads, preferred dates, and notes. | Trip (`optional many-to-1`) |
| **SiteSetting** | `site_settings` | Key-value store for CMS sections, banners, and audit log. | Standalone (`key unique`) |
| **Booking** | `bookings` | Confirmed or pending customer expedition reservations. | Profile, Departure, PickupPoint, Passengers |
| **BookingPassenger** | `booking_passengers` | Individual travelers registered under a booking. | Booking (`onDelete: Cascade`) |
| **Wishlist** | `wishlists` | Saved packages per customer account. | Profile, Trip (`unique composite key`) |
| **Review** | `reviews` | Traveler feedback and verified tour reviews. | Profile, Trip |
| **Coupon** | `coupons` | Promotional discount codes and usage limits. | CouponRedemptions |
| **CouponRedemption** | `coupon_redemptions` | Record of applied coupon codes per booking. | Coupon, Profile, Booking |
| **Notification** | `notifications` | In-app user notifications and alerts. | Profile |
| **EmailLog** | `email_logs` | Audit trail of dispatched transactional emails. | Standalone |

---

## 4. API Directory & Route Specification (36 Endpoints)

Every API endpoint is versioned under `/api/v1/`, strictly validated with Zod, and protected by appropriate RBAC middlewares:

### Administrative API Routes (`app/api/v1/admin/*`)
*All administrative endpoints require a valid `sanchari_admin_session` HMAC cookie or Bearer token.*

| Method | Endpoint Path | Description & Action | Input Payload | Output Response |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/api/v1/admin/login` | Authenticates admin credentials, verifies database role, sets `httpOnly` cookie. | `{ email, password }` | `{ token, admin }` + Cookie |
| **POST** | `/api/v1/admin/logout` | Clears the administrative session cookie. | None | `{ message }` |
| **GET** | `/api/v1/admin/me` | Returns currently authenticated admin profile details. | Cookie / Token | `{ user, profile }` |
| **GET** | `/api/v1/admin/stats` | Dashboard summary metrics (packages, departures, enquiries, customers). | None | `{ stats }` |
| **GET** | `/api/v1/admin/activity` | Retrieves the last 20 administrator audit log entries. | None | `{ activity: [] }` |
| **GET, POST** | `/api/v1/admin/trips` | Lists all trips / Creates a new travel package with full relations. | Trip form payload | `{ trip }` |
| **GET, PUT, DELETE** | `/api/v1/admin/trips/[id]` | Retrieves, updates, or soft-deletes an existing package. | Updated trip data | `{ trip }` |
| **POST** | `/api/v1/admin/trips/[id]/duplicate` | Clones an existing package as an unpublished draft. | None | `{ duplicatedTrip }` |
| **GET, POST** | `/api/v1/admin/departures` | Lists upcoming departures / Creates a new departure date batch. | Departure payload | `{ departure }` |
| **PUT, DELETE** | `/api/v1/admin/departures/[id]` | Updates seat availability or status / Deletes departure batch. | `{ status, availableSeats }` | `{ departure }` |
| **GET** | `/api/v1/admin/enquiries` | Lists inbound customer leads with filtering by status. | Query params | `{ enquiries: [] }` |
| **PATCH, DELETE** | `/api/v1/admin/enquiries/[id]` | Updates enquiry status (NEW → CONTACTED → BOOKED) or deletes. | `{ status, notes }` | `{ enquiry }` |
| **GET** | `/api/v1/admin/customers` | Lists registered travelers with enquiry and booking history. | Query params | `{ customers: [] }` |
| **GET** | `/api/v1/admin/customers/[id]` | Fetches full customer profile, bookings, and wishlist. | None | `{ customer }` |
| **GET, PUT** | `/api/v1/admin/homepage` | Retrieves or updates homepage section ordering and visibility. | `{ sections: [] }` | `{ sections }` |
| **GET, PUT** | `/api/v1/admin/banners` | Retrieves or updates promotional notice banners. | `{ banners: [] }` | `{ banners }` |
| **GET, POST** | `/api/v1/admin/media` | Lists media assets / Records uploaded asset metadata. | None / Asset info | `{ media: [] }` |
| **POST** | `/api/v1/admin/media/upload` | Validates and saves an uploaded photo or video (max 15MB/50MB). | `FormData (file)` | `{ url, name, size }` |
| **GET, PUT** | `/api/v1/admin/pages` | Retrieves or updates legal and static pages content. | `{ pageData }` | `{ page }` |
| **GET, PUT** | `/api/v1/admin/settings` | Retrieves or updates business settings (WhatsApp, phone, email). | `{ settings }` | `{ settings }` |
| **GET, POST** | `/api/v1/admin/trash` | Lists soft-deleted items in recycle bin / Restores an item. | `{ trashId }` | `{ restoredItem }` |
| **GET** | `/api/v1/admin/categories` | Lists trip categories and metadata. | None | `{ categories: [] }` |

### Public & Traveler API Routes (`app/api/v1/*`)
*Publicly accessible or traveler session authenticated.*

| Method | Endpoint Path | Description | Input | Output |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/api/v1/trips` | Public trip listing with filters (category, duration, price, query). | Query parameters | `{ trips: [] }` |
| **GET** | `/api/v1/trips/[slug]` | Single package detail by URL slug. | URL parameter | `{ trip }` |
| **POST** | `/api/v1/enquiry` | Inbound customer trip enquiry submission with admin email alert. | `{ name, email, phone, tripId, ... }` | `{ success, id }` |
| **POST** | `/api/v1/auth/signup` | Traveler account registration with automated admin email alert. | `{ name, email, phone, password }` | `{ user, session }` |
| **POST** | `/api/v1/auth/login` | Traveler account sign-in. | `{ email, password }` | `{ user, session }` |
| **POST** | `/api/v1/auth/forgot-password` | Dispatches password reset instructions. | `{ email }` | `{ success, message }` |
| **GET** | `/api/v1/auth/me` | Returns traveler session details. | Traveler token | `{ user }` |
| **GET, POST** | `/api/v1/bookings` | Lists user bookings / Creates a new reservation. | Booking payload | `{ booking }` |
| **GET, POST, DELETE** | `/api/v1/wishlist` | Manages customer trip wishlist. | `{ tripId }` | `{ wishlist: [] }` |
| **GET** | `/api/v1/categories` | Returns all active trip categories. | None | `{ categories: [] }` |
| **POST** | `/api/v1/coupons/validate` | Checks validity of a coupon code against subtotal. | `{ code, amount }` | `{ valid, discount }` |
| **GET** | `/api/v1/site-settings` | Public business contact details and social handles. | None | `{ settings }` |
| **GET, POST** | `/api/v1/reviews` | Public review list / Verified traveler review submission. | Review payload | `{ review }` |
| **GET, PUT** | `/api/v1/users/profile` | Traveler profile retrieval and update. | Profile payload | `{ profile }` |

---

## 5. Authentication & Authorization Security Architecture

SANCHARI enforces a strict separation between **Customer Sessions** and **Administrator Sessions**:

### Customer Authentication
- **Production Mode**: Managed via Supabase Auth. Passwords are salted and hashed with bcrypt on Supabase's infrastructure.
- **Development Fallback Mode**: When Supabase is not configured locally, an internal cryptographic engine safely validates local credentials.
- **Admin Alert Dispatched**: Every customer signup triggers an asynchronous, server-side notification email to `sancharitrips2.0@gmail.com` without exposing customer passwords or authentication secrets.

### Administrator Authentication & Server-Side RBAC
- **Login Endpoint**: `/api/v1/admin/login` validates credentials against Supabase / database records.
- **Authoritative Role Check**: The system queries `prisma.profile.findUnique({ where: { id: userId } })` and authoritatively verifies that `profile.role === "ADMIN"`.
- **HMAC Session Tokens**: Upon verification, an HMAC-SHA256 token is generated using the server-only `ADMIN_SESSION_SECRET`.
- **Secure Cookie Storage**: The token is stored in an `httpOnly`, `sameSite: lax`, `secure` cookie named `sanchari_admin_session`.
- **Zero Client-Side Forgery**: Client-side JavaScript cannot read the cookie (`httpOnly`), and API routes reject any token whose HMAC signature fails timing-safe verification.

---

## 6. Environment Variables Specification

All environment variables used across SANCHARI, their security tier, and failure behaviors:

| Variable Name | Tier | Purpose | What Breaks if Missing? |
| :--- | :--- | :--- | :--- |
| **`NODE_ENV`** | Server Only | Controls Next.js optimization mode (`development` vs `production`). | Defaults to `development`. |
| **`NEXT_PUBLIC_SITE_URL`** | Public | Canonical URL for sitemaps, password reset links, and SEO tags. | Reset links fallback to localhost. |
| **`DATABASE_URL`** | Secret / Server Only | PostgreSQL connection pooler URL used by Prisma runtime. | Application falls back to static catalogue. |
| **`DIRECT_URL`** | Secret / Server Only | Direct PostgreSQL URL for Prisma migrations (bypasses pgbouncer). | Migrations cannot run via CLI. |
| **`NEXT_PUBLIC_SUPABASE_URL`** | Public | Unique Supabase project HTTPS URL. | Auth operations switch to local dev fallback. |
| **`NEXT_PUBLIC_SUPABASE_ANON_KEY`** | Public | Anonymous public key for browser client authentication. | Client auth operations fail. |
| **`SUPABASE_SERVICE_ROLE_KEY`** | Secret / Server Only | Privileged secret key for server-side admin user management. | Server cannot bypass RLS for admin tasks. |
| **`ADMIN_SESSION_SECRET`** | Secret / Server Only | Cryptographic secret for signing admin HMAC session cookies. | Throws fatal error on startup; admin cannot login. |
| **`RESEND_API_KEY`** | Secret / Server Only | Resend API key for transactional email delivery. | Emails switch to local simulated mode. |

---

## 7. Performance & Core Web Vitals Engineering

SANCHARI achieves high performance benchmarks through careful architectural choices:

1. **Zero Cumulative Layout Shift (CLS: 0.00)**:
   - The master header stack houses both the promotional announcement bar and the navigation bar within a single fixed `<motion.header>`. Dismissing or scrolling the banner animates the container height internally, causing **zero shift** to page content.
2. **Next.js Turbopack Compilation**:
   - All 50+ routes compile in under 1 second during production build.
3. **Adaptive Hero Height**:
   - `HomepageVideo` utilizes `min-h-[100dvh] min-h-[100svh] h-auto` with fluid headline scaling, ensuring the search bar and CTA remain fully visible on short laptop screens (1280x720, 1366x768).
4. **Optimized Media Delivery**:
   - Images are processed through Next.js Image Optimization with automatic WebP/AVIF generation, preloading high-priority hero posters, and lazy-loading gallery assets.

---

## 8. Scalability Roadmap

| Scale Tier | Current Status | Architectural Plan & Next Steps |
| :--- | :--- | :--- |
| **Current (23 Packages)** | **100% Operational** | Dual-layer hybrid database + static catalogue. Instant sub-second SSR response. |
| **50–100 Packages** | **Fully Supported** | Supported natively by current Prisma indexes on `categoryId`, `destinationId`, and `isPublished`. |
| **250+ Packages** | **Configuration Needed** | Implement Next.js `unstable_cache` / Redis caching layer on `getAllPackages()` to cache static catalogue payloads in memory. |
| **5,000+ Enquiries/Mo** | **Configuration Needed** | Upgrade Supabase instance from Free to Pro Tier to enable automatic hourly backups and dedicated compute. |
| **Media Scaling (10GB+)** | **Configuration Needed** | Transition local `public/uploads/` storage to Cloudflare R2 / AWS S3 with global CDN distribution. |
