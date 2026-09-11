# 🌿 SANCHARI — Production Database Migration & Provisioning Plan

**Document:** `docs/PRODUCTION-DATABASE-MIGRATION.md`  
**Target:** Safe, zero-data-loss database provisioning on Client-Owned Supabase  
**Author:** SANCHARI Engineering  
**Version:** 1.0 (Production Blueprint)

---

## ⚠️ STRICT SAFETY DIRECTIVE

> [!CAUTION]
> **NEVER execute any of the following commands against a production or staging database:**
> - `prisma migrate reset` (DESTRUCTIVE: Drops schema and all tables)
> - `prisma db push --force-reset` (DESTRUCTIVE: Deletes non-matching data)
> - `DROP DATABASE`, `DROP SCHEMA public CASCADE;`
> - `TRUNCATE TABLE ...` on customer or booking tables
>
> All schema initialization and updates MUST use non-destructive deployment commands:
> `prisma migrate deploy`

---

## 12-Step Safe Migration Sequence

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Create Client Supabase Project (Mumbai: ap-south-1)       │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│ 2. Obtain Connection Strings (Session Pooler & Direct)       │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│ 3. Configure Local Staging Environment File (.env.staging)   │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│ 4. Run Non-Destructive Migrations: npx prisma migrate deploy │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│ 5. Seed Authoritative Catalogue: npx prisma db seed          │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│ 6. Verify Exact Package Count (Exactly 23 Active Packages)   │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│ 7. Verify Categories (4 Core Categories)                     │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│ 8. Verify Packages & Pricing Integrity (Base & Strike Price) │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│ 9. Verify Admin CMS Store (site_settings Key-Value Store)    │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│ 10. Verify Enquiries & Customer Tables                       │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│ 11. Verify Database Indexes and Foreign Key Constraints      │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│ 12. Run Production Smoke Tests & Sign Off                    │
└─────────────────────────────────────────────────────────────┘
```

---

### Step 1: Create Client Supabase Project
1. Client logs in to `https://supabase.com` using `sancharitrips2.0@gmail.com`.
2. Creates project: **Sanchari Production**.
3. Selects Region: **South Asia (Mumbai) - `ap-south-1`**.
4. Records the strong database password in a secure password manager.
5. Invites the developer via **Project Settings → Members** as Collaborator.

---

### Step 2: Obtain Connection Details
In the Supabase Dashboard, navigate to **Project Settings → Database → Connection string**:

1. **Connection Pooling String (Transaction Mode / PgBouncer, Port 6543)**:
   ```
   postgresql://postgres.[project-ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true
   ```
   *This is mapped to `DATABASE_URL`.*

2. **Direct Connection String (Port 5432)**:
   ```
   postgresql://postgres.[project-ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:5432/postgres
   ```
   *This is mapped to `DIRECT_URL`.*

3. **API Credentials** (from **Project Settings → API**):
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://[project-ref].supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `eyJ...` (anon public key)
   - `SUPABASE_SERVICE_ROLE_KEY` = `eyJ...` (service_role secret key)

---

### Step 3: Configure Local Environment for Deployment
Prepare a temporary deployment `.env` file (e.g. `.env.production.local` - never committed to Git):

```bash
DATABASE_URL="postgresql://postgres.[project-ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[project-ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:5432/postgres"
NEXT_PUBLIC_SUPABASE_URL="https://[project-ref].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="[anon-key]"
SUPABASE_SERVICE_ROLE_KEY="[service-role-key]"
```

---

### Step 4: Run Prisma Migration Deployment
Execute the migration deployment script. This executes all pre-compiled SQL migrations from `prisma/migrations/` sequentially without altering existing unrelated tables or dropping schemas:

```bash
npx prisma migrate deploy
```

**Expected Console Output:**
```
1 migration found in prisma/migrations
Applying migration `20260911_phase1_schema_expansion`
The following migration have been applied:
- 20260911_phase1_schema_expansion
All migrations have been successfully applied.
```

---

### Step 5: Seed Approved Packages
Execute the authoritative seeding script:

```bash
npx prisma db seed
```

**Expected Seeding Output:**
- ✓ Seeded 4 categories (`one-day`, `spiritual-one-day`, `two-day`, `three-day`, `sunrise`).
- ✓ Seeded destinations.
- ✓ Seeded site settings (Verified zero physical office address).
- ✓ Seeded 23 authoritative travel packages with itineraries, pickups, inclusions, exclusions, and notes.

---

### Step 6: Verify Exact Package Count
Execute the verification query:

```bash
node -e '
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
async function verify() {
  const count = await prisma.trip.count({ where: { isActive: true } });
  if (count !== 23) {
    throw new Error(`FAIL: Expected 23 active packages, found ${count}`);
  }
  console.log(`✅ [PASS] Exactly ${count} active packages verified in database.`);
}
verify().then(() => prisma.$disconnect());
'
```

---

### Step 7: Verify Categories
Confirm that all 23 packages are properly assigned to their canonical categories:
- **One Day Trips:** 5 packages (`categoryId: "one-day"`)
- **Spiritual One Day Trips:** 3 packages (`categoryId: "spiritual-one-day"`)
- **Two Day Trips:** 8 packages (`categoryId: "two-day"`)
- **Sunrise Treks:** 5 packages (`categoryId: "sunrise"`)
- **Three Day Trips:** 2 packages (`categoryId: "three-day"`)

---

### Step 8: Verify Packages & Pricing Integrity
Confirm that all 23 packages have correct base prices, strike-through prices, and critical operational notices:
1. **Hogenakkal Falls:** Contains coracle ride notice:  
   `"₹500 Coracle Ride charges are not included in the package price and must be paid separately."`
2. **Sunrise Treks (All 5):** Contain the mandatory group departure notice:  
   `"NOTE: A minimum group of 10 people is required for weekday departures."`
3. **Prices:** Check that selling price and strike price (`originalPrice = basePrice + 500`) are properly set.

---

### Step 9: Verify Admin / CMS Tables
Confirm the existence and integrity of dynamic CMS entries in `site_settings`:
- `homepage_sections` (JSON configuration for dynamic homepage ordering)
- `promotional_banners` (JSON configuration for announcement alerts)
- `custom_website_pages` (Dynamic custom page builder storage)
- `admin_activity_log` (Chronological audit history storage)
- `whatsapp_number` = `"919986425593"`

---

### Step 10: Verify Customer & Enquiry Tables
1. Verify `profiles` table schema and default `USER` role enum.
2. Verify `enquiries` table schema and indexes on `status` and `createdAt`.
3. Verify `bookings` and `booking_passengers` relations for future checkout flows.

---

### Step 11: Verify Indexes & Constraints
Confirm that critical performance indexes are present:
- `trips_category_id_idx`
- `trips_is_active_idx`
- `trips_is_published_idx`
- `trip_departures_trip_id_start_date_idx`
- `enquiries_status_idx`

---

### Step 12: Run Production Smoke Tests
Execute the end-to-end automated functional test suite against the freshly migrated database:

```bash
npx tsx scripts/phase6-full-test.ts
```

All **69 assertions** must pass with 100% success before public launch.
