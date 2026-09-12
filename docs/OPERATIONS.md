# ⚙️ SANCHARI — Developer Operations & Maintenance Guide

> **Developer Runbook, Quality Assurance, Database Safety & Deployment Guide**  
> **Platform**: SANCHARI — *"Count Memories, Not Years"*  
> **Repository**: `https://github.com/Bharathssource/Sanchari.git`  

---

## 1. Local Development Setup & Daily Workflow

### Initial Setup
1. **Clone the Repository**:
   ```bash
   git clone https://github.com/Bharathssource/Sanchari.git
   cd Sanchari
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```
   *(Triggers `prisma generate` automatically via `postinstall` in `package.json`.)*

3. **Configure Local Environment**:
   ```bash
   cp .env.example .env.local
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Access the local site at `http://localhost:3000`.

5. **Start Production Simulation**:
   ```bash
   npm run build
   npm run start
   ```

---

## 2. Testing & Quality Assurance Suite

All automated tests use standard npm scripts and Playwright:

### Running Tests

```bash
# 1. Run all Playwright E2E and component suites
npm run test:e2e

# 2. View interactive HTML test report
npm run test:report

# 3. Run the 19-Viewport Responsive Layout Suite
npx playwright test tests/responsive-master.spec.ts

# 4. Run Package-Specific Master God-Level Test Suites
npx playwright test tests/chikmagalur-master.spec.ts tests/hampi-master.spec.ts tests/gokarna-master.spec.ts

# 5. Run Authentication & User Session Suite
npx playwright test tests/auth/authentication.spec.ts

# 6. Run Global Search Suite
npx playwright test tests/search/global-search.spec.ts

# 7. Run ESLint check
npm run lint -- --quiet

# 8. Run TypeScript compiler type check
npx tsc --noEmit
```

---

## 3. Database Operations & Safety Protocols

> [!CAUTION]
> ### 🛑 DATABASE COMMANDS YOU MUST NEVER RUN CASUALLY
> 
> The following commands are **DESTRUCTIVE** and will permanently wipe customer accounts, bookings, and enquiry records:
> - ❌ `npx prisma migrate reset` (DROPS all tables and re-executes migrations from scratch. NEVER run on staging or production.)
> - ❌ `DROP DATABASE sanchari;` or `DROP SCHEMA public CASCADE;` (Permanently obliterates database contents.)
> - ❌ `npx prisma db push --force-reset` (Forces database schema overwrite and drops existing records.)

### Safe Migration Workflow (Production Safe)

To apply new schema changes safely without downtime or data loss:

1. **In Development**:
   ```bash
   # Create a versioned, reviewed SQL migration file
   npx prisma migrate dev --name <descriptive_migration_name>
   ```

2. **In Production (Deploying to Supabase)**:
   ```bash
   # Apply pending versioned migrations safely without resetting data
   npx prisma migrate deploy
   ```

3. **Seeding the 23 Authoritative Packages**:
   ```bash
   # Idempotent upsert of all 23 packages and site settings
   npx --yes tsx prisma/seed.ts
   ```

---

## 4. Backup Strategy & Disaster Recovery

### 1. Database Backups (PostgreSQL / Supabase)
- **Automated Cloud Backups**: Supabase Pro plan provides automated daily backups with 7-day retention.
- **Manual CLI Backup**: Run before any major version upgrade:
  ```bash
  pg_dump -h <host> -U postgres -d postgres -F c -b -v -f sanchari_backup_$(date +%Y%m%d).dump
  ```
- **Restoration**:
  ```bash
  pg_restore -h <host> -U postgres -d postgres -v sanchari_backup_<date>.dump
  ```

### 2. Media Backups
- **Current (Local `public/uploads/`)**: Included in the git repository and server backups.
- **Production Cloud Storage (Cloudflare R2 / AWS S3)**: Enable object versioning and bucket lifecycle rules to prevent accidental file deletion.

### 3. Source Code Backups
- The canonical git history resides at `https://github.com/Bharathssource/Sanchari.git`.
- All branches and commits are immutable and distributed across developer machines.

---

## 5. Production Deployment Runbook

### Deploying on Vercel

1. **Connect GitHub Repository**:
   - In the Vercel dashboard, import `Bharathssource/Sanchari`.
   - Framework Preset: **Next.js**.
   - Root Directory: `./`.

2. **Configure Environment Variables**:
   Add the following variables in **Project Settings → Environment Variables**:
   - `NODE_ENV=production`
   - `NEXT_PUBLIC_SITE_URL=https://sanchari.in`
   - `DATABASE_URL=<supabase_pooler_url>`
   - `DIRECT_URL=<supabase_direct_url>`
   - `NEXT_PUBLIC_SUPABASE_URL=<supabase_project_url>`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY=<supabase_anon_key>`
   - `SUPABASE_SERVICE_ROLE_KEY=<supabase_service_role_key>`
   - `ADMIN_SESSION_SECRET=<random_64_character_string>`
   - `RESEND_API_KEY=<resend_api_key>`

3. **Build & Output Settings**:
   - Build Command: `npm run build` (runs `next build` with Turbopack).
   - Output Directory: `.next`.
   - Install Command: `npm install`.

4. **Production Smoke Testing Verification**:
   Immediately after deployment finishes:
   - Visit the production URL and check HTTP 200 on homepage.
   - Inspect the top announcement bar and ensure zero layout overlap on mobile.
   - Test search query autocomplete (`/search?q=Trek`).
   - Log into `/admin/login` and verify access to dashboard metrics.
