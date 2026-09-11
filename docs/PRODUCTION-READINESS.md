# 🌿 SANCHARI — PRODUCTION READINESS & INFRASTRUCTURE AUDIT REPORT

**Phase:** Phase 7 — Production Infrastructure Readiness + Real Service Integration  
**Date:** September 2026  
**Status:** Audit Complete | Architecture Frozen | Awaiting Client Account Setup  
**Target:** Safe, reliable commercial readiness without unapproved purchases or blind migrations.

---

## 1. Executive Summary

This document provides a comprehensive technical audit of the **SANCHARI** web platform following the successful completion and hardening of Phases 1 through 6. 

The application currently has a fully functional public website, an integrated PostgreSQL database with 23 verified production travel packages, an authoritative server-side RBAC admin portal, and an automated E2E test suite with 100% test pass rates.

However, the final commercial infrastructure has **not yet been purchased or configured by the client**. This document establishes:
1. Exactly what exists and works today.
2. What services are required for real commercial production.
3. Strict environment variable specifications and validation rules.
4. Production blockers that must be resolved prior to public launch.
5. Account ownership models ensuring the **CLIENT** retains 100% ownership of all digital assets.

> [!IMPORTANT]
> **No external services have been purchased**, no DNS records have been changed, and no hosting providers have been switched. This phase delivers precision readiness, risk assessment, and technical blueprints.

---

## 2. Current Architecture Overview

```
[ Visitor / Customer ]                [ Administrator ]
         │                                   │
         ▼                                   ▼
[ Public Website (Next.js 16) ]       [ Admin Control Panel (/admin) ]
         │                                   │
         ├───────────────────────────────────┤
         ▼                                   ▼
┌─────────────────────────────────────────────────────────────────┐
│ Next.js 16 App Router (Turbopack, Server Components & Actions)  │
│ ├─ Middleware (Admin Session Gate: sanchari_admin_session)       │
│ ├─ Public Routes (/one-day-trips, /two-day-trips, /sunrise, etc.)│
│ ├─ Protected Admin API Routes (/api/v1/admin/*)                 │
│ └─ Public API Endpoints (/api/v1/enquiry, /api/v1/auth/*)        │
└────────────────┬────────────────────────────────────────────────┘
                 │ Server-side Direct Access (Zero client credentials)
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│ Data Layer (Prisma ORM 6.4.0)                                   │
│ ├─ Authoritative RBAC (profile.role === "ADMIN")                │
│ ├─ 23 Approved Production Travel Packages                       │
│ ├─ Lead Management (Enquiries Pipeline)                         │
│ ├─ Dynamic CMS & Settings (site_settings key-value store)       │
│ └─ Audit Logging (AdminActivity logs)                           │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│ Database (PostgreSQL / Supabase Engine)                         │
│ ├─ Local: PostgreSQL 16 on 127.0.0.1:5432                       │
│ └─ Staging/Prod: Supabase Transaction Pooler (PgBouncer)        │
└─────────────────────────────────────────────────────────────────┘
```

### Technology Stack
- **Framework:** Next.js 16.3.0 (Turbopack engine, App Router, React Server Components)
- **UI & Styling:** React 19.2.8, Tailwind CSS v4, Framer Motion, Lucide Icons
- **ORM & Schema:** Prisma 6.4.0 with PostgreSQL adapter
- **Database:** PostgreSQL (local instance during test, Supabase-compatible schema)
- **Authentication:**
  - *Customer Auth:* Supabase Auth (Email + Password, Google OAuth 준비)
  - *Admin Auth:* Server-Side HMAC-SHA256 Signed Session Token (`sanchari_admin_session`) + Authoritative DB Role Check
- **Current Hosting:** Vercel (Development/Staging instance: `https://sanchari-sage.vercel.app`)

---

## 3. Environment Variables Specification & Security Matrix

All environment variables have been audited across the entire codebase. A clean template has been created at `.env.example`.

### Variable Classifications

| Variable Name | Scope | Security Level | Purpose | Required in Production? |
| :--- | :--- | :--- | :--- | :---: |
| `NODE_ENV` | Server | Standard | Identifies execution mode (`development` vs `production`) | **YES** |
| `NEXT_PUBLIC_SITE_URL` | Public | Public | Canonical URL for password resets, canonical tags, and sharing | **YES** |
| `DATABASE_URL` | Server | **SECRET** | Connection-pooled PostgreSQL connection string (PgBouncer) | **YES** |
| `DIRECT_URL` | Server | **SECRET** | Direct port 5432 database connection string for Prisma migrations | **YES** |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Public | Supabase project API endpoint URL | **YES** |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Public | Anonymous public client key for Supabase Auth | **YES** |
| `SUPABASE_SERVICE_ROLE_KEY` | Server | **SECRET** | Privileged server key to manage auth users and bypass RLS | **YES** |
| `ADMIN_SESSION_SECRET` | Server | **SECRET** | High-entropy HMAC signing key for admin session cookies | **YES** |
| `RESEND_API_KEY` | Server | **SECRET** | API key for transactional emails via Resend | **YES** |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Public | Public | Razorpay Key ID for future checkout (NOT YET ACTIVE) | NO (Future) |
| `RAZORPAY_KEY_SECRET` | Server | **SECRET** | Razorpay Secret for webhook signature verification | NO (Future) |

### Hardened Validation (`lib/env.ts`)
A dedicated validation module has been implemented in [`lib/env.ts`](file:///home/bharathah/Sanchari/Sanchari/lib/env.ts).
- In `production`, missing critical variables or placeholder strings (`placeholder.supabase.co`, `placeholder-anon-key`) immediately trigger server-side errors and refuse silent fallback.
- In `development`, fallback mode allows local database operations and mock auth testing without breaking offline developer workflows.
- Server secrets are guarded with `typeof window !== "undefined"` checks to ensure they are never bundled into client JavaScript.

---

## 4. Production Blockers (What Must Be Resolved Before Launch)

The following items are active blockers that prevent immediate public launch:

1. **Client-Owned Supabase Account**: The production database is currently running on a local development PostgreSQL instance. A client-owned Supabase project must be provisioned.
2. **Production Domain & SSL**: The client has not purchased or connected the final production domain (e.g. `sanchari.in` or `sancharitrips.com`).
3. **Google OAuth Client Credentials**: Google Sign-In requires an active project on Google Cloud Console owned by the client with authorized origins set to the production domain.
4. **Verified Transactional Email Domain**: Resend requires a custom domain with DNS records (DKIM, SPF, DMARC). Sending emails from `sancharitrips2.0@gmail.com` via Resend will be blocked by mail servers.
5. **External Media Object Storage**: Media uploads in `/admin/media` currently save to `/public/uploads` on the local disk. In a serverless cloud environment (Vercel), the filesystem is read-only and ephemeral. An S3-compatible bucket (e.g. Cloudflare R2 or Supabase Storage) must be connected.
6. **Commercial Hosting Agreement**: The Vercel free "Hobby" tier strictly forbids commercial websites under Vercel's Fair Use Policy. A commercial plan or dedicated server arrangement must be selected.

---

## 5. Security & Authorization Audit

### Separation of Privileges (Customer vs Administrator)
- **Customer Identity**: Customer accounts are registered with `role: "USER"`.
- **Google OAuth**: When customers log in via Google OAuth, the callback in [`app/auth/callback/route.ts`](file:///home/bharathah/Sanchari/Sanchari/app/auth/callback/route.ts) explicitly forces `role: "USER"`. Under no circumstances is administrative access granted via OAuth.
- **Admin Verification**: Admin API routes invoke `requireAdmin(request)`, which queries the PostgreSQL database via Prisma:
  ```typescript
  if (profile.role !== "ADMIN") {
    return { authorized: false, error: "Access denied.", status: 403 };
  }
  ```
- **Customer Data Privacy**: `/api/v1/admin/customers` sanitizes all responses, completely stripping password hashes, OAuth tokens, and secret attributes before transmitting data.

### Accidental Secrets Leakage Check
A project-wide grep search confirmed:
- No hardcoded private keys, database passwords, or auth secrets exist in code.
- `.env` and `.env.local` are explicitly ignored by `.gitignore`.
- Git history contains zero committed `.env` files across all branches.

---

## 6. Hosting Infrastructure Analysis

### Current Platform: Vercel
The development preview is currently deployed on Vercel (`https://sanchari-sage.vercel.app`).

**Strengths:**
- Native Next.js 16 App Router & Turbopack support.
- Global Edge CDN with automated HTTPS and instant cache invalidation.
- Seamless preview deployments on GitHub pull requests.

**Commercial Considerations & Limitations:**
> [!WARNING]
> **Vercel Terms of Service Warning:**
> Vercel's **Hobby (Free)** tier explicitly states that it is for non-commercial, personal projects only. Operating a commercial travel booking business on the Hobby tier violates Vercel's terms and risks immediate account suspension.
> 
> If Vercel is retained for production, the client must subscribe to the **Vercel Pro Plan ($20/month per seat)**.

**Alternative Commercial Hosting Options:**
1. **Cloudflare Pages / Workers**: Extremely low cost, but Next.js 16 App Router with complex node-native modules requires `@cloudflare/next-on-pages` which can encounter compatibility friction with Prisma binary engines.
2. **Dedicated Cloud VPS (Hetzner / DigitalOcean + Coolify / Docker)**:
   - Cost: $5–$10 / month flat.
   - 100% commercial freedom, persistent disk for uploads, zero serverless cold starts.
   - Requires Linux server maintenance and automated backup configuration.

---

## 7. Database & Supabase Architecture

### Schema Invariants
The database schema contains 20 models and 8 enums. All approved 23 SANCHARI travel packages are catalogued with exact pricing, itineraries, pickup points, inclusions, and exclusions.

### Supabase Connection Configuration
When moving to production Supabase:
1. **Connection Pooling (PgBouncer)**:
   - Next.js serverless functions open new database connections on each invocation.
   - Use the **Transaction Pooler URL** (`port 6543`) with `?pgbouncer=true` for `DATABASE_URL`.
   - Use the **Direct Connection URL** (`port 5432`) for `DIRECT_URL` to enable Prisma migrations (`prisma migrate deploy`).
2. **Migration Safety**:
   - Destructive migrations (`prisma migrate reset` or `db push --force-reset`) are strictly prohibited.
   - Future schema updates must use declarative migration scripts via `prisma migrate deploy`.

---

## 8. Media & Storage Architecture

### Current Media Audit
- **Repository Media Size**:
  - `public/images/`: 29 MB (Curated destinations, hero photos, gallery)
  - `public/videos/`: 6.0 MB (Hero background video: 4.1MB desktop, 2.0MB mobile)
  - Total `public/` folder: 39 MB
- **Git Safety**:
  - Oversized media files have not bloated git.
  - Added `/public/uploads/*` and `!/public/uploads/.gitkeep` to `.gitignore` to prevent transient admin uploads from being committed to source control.

### Ephemeral Storage Problem on Serverless
In `app/api/v1/admin/media/upload/route.ts`, uploads are written to the local disk (`/public/uploads`). In a serverless environment (Vercel), filesystem writes are ephemeral and will disappear when the container is recycled.

### Recommended Production Solution: Cloudflare R2 or Supabase Storage
1. **Cloudflare R2**:
   - Zero egress fees (bandwidth is 100% free).
   - Storage cost: $0.015 / GB-month (first 10 GB free).
   - S3-compatible API. Presigned upload URLs can be generated directly by Next.js.
2. **Supabase Storage**:
   - Integrated directly into the client's Supabase dashboard.
   - 1 GB included on the free tier, 50 GB included on the Pro tier ($25/mo).

---

## 9. Transactional Email Architecture (Resend)

### Trigger Matrix

| Event | Recipient | Trigger Route | Template |
| :--- | :--- | :--- | :--- |
| **New Customer Signup** | Administrator (`sancharitrips2.0@gmail.com`) | `POST /api/v1/auth/signup` | `admin_new_user_registration` |
| **Password Reset** | Customer | `POST /api/v1/auth/forgot-password` | Supabase Auth Recovery |
| **Booking Confirmation** | Customer | Booking workflow | `booking_confirmation` |
| **Enquiry Alert** | Administrator & Customer | `POST /api/v1/enquiry` | CRM Notification |

### Domain Verification Requirement
- Current sender is listed as `SANCHARI <sancharitrips2.0@gmail.com>`.
- Transactional email providers (Resend, SendGrid, Postmark) **reject sending from @gmail.com domains** because Gmail's DMARC policy requires emails to originate from Google's mail servers.
- **Requirement**: Once the production domain is purchased, the client must add 3 DNS records provided by Resend:
  - `SPF` TXT record
  - `DKIM` CNAME record
  - `DMARC` TXT record
- Authorized sender: `trips@<client-domain>` or `notifications@<client-domain>`.

---

## 10. Google OAuth Specifications

To enable Google login in production, the client must create an OAuth 2.0 Client ID in **Google Cloud Console** under a project owned by their Google account.

### URL Whitelist Configuration

| Environment | Authorized JavaScript Origins | Authorized Redirect / Callback URIs |
| :--- | :--- | :--- |
| **Local Development** | `http://localhost:3000` | `https://<supabase-project-id>.supabase.co/auth/v1/callback` |
| **Staging / Preview** | `https://sanchari-sage.vercel.app` | `https://<supabase-project-id>.supabase.co/auth/v1/callback` |
| **Final Production** | `https://<client-domain>` | `https://<supabase-project-id>.supabase.co/auth/v1/callback` |

In Supabase Auth settings:
- **Site URL**: `https://<client-domain>`
- **Redirect URLs**:
  - `http://localhost:3000/auth/callback`
  - `https://sanchari-sage.vercel.app/auth/callback`
  - `https://<client-domain>/auth/callback`

---

## 11. Domain & DNS Requirements

When the client purchases their domain:
1. **Apex & Subdomain Handling**:
   - `sanchari.in` (Root / Apex) → A or ALIAS record pointing to host IP / CDN.
   - `www.sanchari.in` → CNAME record pointing to host target with 301 redirect to apex.
2. **SSL / TLS Certificate**: Automated via Let's Encrypt / Cloudflare / Vercel Edge.
3. **DNS Records to Provision**:
   - Root Website (A/CNAME)
   - Email Authentication (Resend DKIM, SPF, DMARC)
   - Search Console Verification (TXT record)

---

## 12. Backup & Disaster Recovery Strategy

| Asset | Current State | Production Requirement | Action Required Before Launch |
| :--- | :--- | :--- | :--- |
| **PostgreSQL Database** | Local storage only | Automated daily snapshots + Point-in-time recovery (PITR) | Enabled by default in Supabase Pro tier; daily pg_dump cron for self-hosted |
| **Media & Images** | Git tracking for static assets; uploads on disk | Cloud storage replication across availability zones | Cloudflare R2 / S3 standard multi-AZ storage |
| **CMS Settings & Layouts** | Stored in PostgreSQL `site_settings` | Backed up with database snapshot | Included in database backup |
| **Source Code** | GitHub repository (`Bharathssource/Sanchari`) | Mirrored remote git repository | Primary repository is active and synced |

---

## 13. Rate Limiting & Abuse Prevention Plan

To prevent denial-of-service, credential stuffing, and spam:
1. **Public Authentication Endpoints** (`/api/v1/auth/login`, `/api/v1/auth/signup`, `/api/v1/auth/forgot-password`):
   - Rate limit: Max 5 requests per minute per IP.
2. **Admin Login** (`/api/v1/admin/login`):
   - Rate limit: Max 5 failed attempts per 15 minutes per IP.
3. **Customer Enquiry Form** (`/api/v1/enquiry`):
   - Rate limit: Max 3 enquiries per 10 minutes per IP.
   - Honeypot form field for bot filtering.
4. **Media Uploads** (`/api/v1/admin/media/upload`):
   - Strict authenticated admin check (`requireAdmin`).
   - File size limits (15MB for images, 50MB for video).

---

## 14. Future Payment Gateway Architecture (Razorpay)

When online payments are activated:
- **Zero Database Payment Secrets**: Only `NEXT_PUBLIC_RAZORPAY_KEY_ID` is exposed to checkout buttons.
- **Server Verification**: Orders created via Razorpay Orders API server-side; payment signatures validated via HMAC-SHA256 with `RAZORPAY_KEY_SECRET`.
- **Webhook Capturing**: `/api/v1/bookings/webhook` will process `payment.captured` and `payment.failed` events idempotently.

---

## 15. Client Ownership & Account Setup Checklist

To guarantee that the client maintains 100% legal and operational ownership of the business infrastructure, the client must register the following accounts under their official company email (`sancharitrips2.0@gmail.com`):

```
[ ] 1. Domain Registrar (e.g. Namecheap / GoDaddy / Cloudflare Registrar)
      - Purchase final domain name (e.g. sanchari.in)
[ ] 2. Supabase Cloud (https://supabase.com)
      - Register organization and project under client billing
      - Grant developer "Collaborator" access
[ ] 3. Resend Email (https://resend.com)
      - Create account, verify custom domain DNS records
[ ] 4. Google Cloud Console (https://console.cloud.google.com)
      - Create project "Sanchari Production", configure OAuth consent screen
[ ] 5. Production Hosting Provider
      - Vercel Pro ($20/mo) OR Managed Cloud Server
[ ] 6. Media Storage (Cloudflare R2 or Supabase Storage)
[ ] 7. Razorpay Business Account (For future direct UPI/Card collections)
[ ] 8. Google Search Console & Google Analytics (GA4)
```

---

## 16. Cost Analysis & Tier Recommendation

| Service | Provider | Initial Phase (Testing / Soft Launch) | Commercial Production Phase |
| :--- | :--- | :--- | :--- |
| **Domain** | Cloudflare / Namecheap | ~₹800 – ₹1,200 / year ($10–$14) | ~₹800 – ₹1,200 / year |
| **Hosting** | Vercel | Free (Staging / Dev only) | Vercel Pro ($20/mo) OR VPS ($6/mo) |
| **Database & Auth** | Supabase | Free Tier (500MB DB, 50,000 MAU) | Pro Tier ($25/mo) if daily PITR backups needed |
| **Transactional Email** | Resend | Free Tier (3,000 emails/month, 100/day) | Free tier is sufficient initially ($20/mo if >50k emails) |
| **Media Storage** | Cloudflare R2 | Free (First 10GB storage, $0 egress) | <$1 / month |
| **Google OAuth** | Google Cloud | Free | Free |
| **Payment Gateway** | Razorpay | Zero setup fee | 2% per domestic transaction |
| **TOTAL ESTIMATED** | — | **~₹100 / month (Domain only)** | **~₹2,500 – ₹4,000 / month ($30–$50/mo)** |

---

## 17. Next Steps for Handover

1. **Client Account Provisioning**: Provide the client with the account registration checklist.
2. **Domain Acquisition**: Assist the client in securing their official domain.
3. **Supabase Production Migration**: Execute `prisma migrate deploy` and `seed.ts` against the client's official Supabase database.
4. **Environment Secret Injection**: Populate verified production keys in the host dashboard.
5. **DNS & SSL Cutover**: Route official domain traffic to the verified production deployment.
