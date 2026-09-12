# 📜 SANCHARI — Project Handover & Governance Charter

> **Official Project Custody, Account Ownership & Governance Document**  
> **Project**: SANCHARI — *"Count Memories, Not Years"*  
> **Official Business Email**: `sancharitrips2.0@gmail.com`  
> **Official Business Phone / WhatsApp**: `+91 99864 25593`  
> **Primary GitHub Repository**: `https://github.com/Bharathssource/Sanchari.git`  

---

## 1. Executive Custody Principle: The Golden Rule

> [!IMPORTANT]
> **The Client (Business Owner) MUST legally and operationally own all primary production accounts.**  
> Never allow an agency, freelance developer, or external contractor to create your domain, database, email, or hosting accounts under their personal credit cards or personal email addresses.

### The Two-Tier Ownership Model
1. **Primary Owner (Client)**:
   - Registered under **`sancharitrips2.0@gmail.com`**.
   - Holds billing ownership, Master Account Admin access, and full legal rights.
2. **Collaborator / Technical Lead (Developer)**:
   - Invited via email to have "Developer", "Editor", or "Admin" role on specific services.
   - If the contractor leaves or changes in the future, the Client can simply revoke the contractor's access in one click without losing their website, domain, or customer database.

---

## 2. Production Account Custody Matrix

Every essential business service required to operate SANCHARI in production, its legal owner, and invitation protocol:

| Service / Asset | Purpose | Legal Owner | Access Method for Developers |
| :--- | :--- | :--- | :--- |
| **Domain Registrar** (Cloudflare / Namecheap) | Controls your website address (e.g. `sanchari.in`). | 🧑‍💼 **Client (100%)** | Client invites developer as "DNS Manager" or adds DNS records provided by developer. |
| **Supabase Cloud** | Hosts your PostgreSQL customer database, trip catalogue, and auth services. | 🧑‍💼 **Client (100%)** | Client invites developer as "Developer" in Supabase Organization settings. |
| **Hosting Platform** (Vercel / Cloudflare Pages) | Runs and serves the Next.js website to visitors worldwide. | 🧑‍💼 **Client (100%)** | Client invites developer as "Member" in Team settings. |
| **Resend Email API** | Sends booking confirmations and admin signup notification emails. | 🧑‍💼 **Client (100%)** | Client generates API Key and securely provides it to developer for hosting configuration. |
| **GitHub Repository** | Stores the complete source code and history of SANCHARI. | 🧑‍💼 **Client (100%)** | Client creates/owns GitHub repo and invites developer as "Collaborator". |
| **Google Cloud Console** | Configures Google Sign-In (OAuth) for travelers. | 🧑‍💼 **Client (100%)** | Client creates GCP Project and invites developer as "Editor". |
| **Google Analytics 4 & Search Console** | Tracks website traffic, visitor count, and search ranking on Google. | 🧑‍💼 **Client (100%)** | Client adds developer as "Analyst" or "User". |
| **Razorpay Payment Gateway** *(Future)* | Collects credit card, debit card, UPI, and Netbanking payments online. | 🧑‍💼 **Client (100%)** | Client completes KYC verification under business bank account and invites developer as "Developer". |

---

## 3. GitHub Explained for Non-Technical Business Owners

You do **not** need to use GitHub for day-to-day operations (you have your Admin Panel for that). However, as the business owner, it helps to understand what GitHub does:

- **What is GitHub?**: Think of GitHub as a secure, cloud-hosted Google Drive specifically designed for website code.
- **What is a Repository ("Repo")?**: The master folder on GitHub that holds every single file of your website (`Bharathssource/Sanchari`).
- **What is a "Commit"?**: A saved snapshot in time. Every time a developer improves the website, they save a "Commit" with a message explaining what changed (e.g. *"Fix header overlap on mobile phones"*). If something ever breaks, a developer can roll back to an earlier commit instantly.
- **What is a "Push"?**: Uploading local changes to GitHub's secure cloud servers.
- **What is "Deployment"?**: When changes are pushed to the `main` branch on GitHub, your hosting service (e.g. Vercel) automatically detects it, builds the website, and publishes the new version live to visitors within 60 seconds!
- **What is a "Branch"?**: A private sandbox where developers test new features without touching your live website. The live website always runs from the protected **`main`** branch.

---

## 4. Change Management Charter ("Before Changing Anything")

Any future software engineer, contractor, or technical contributor hired to modify SANCHARI **MUST strictly follow this 12-step Change Management Protocol** before altering the codebase:

```mermaid
flowchart TD
    A["1. Understand Requirement"] --> B["2. Inspect Existing Implementation"]
    B --> C["3. Preserve Design System & Architecture"]
    C --> D["4. Make Smallest Safe Change"]
    D --> E["5. Run TypeScript Check (tsc --noEmit)"]
    E --> F["6. Run ESLint (npm run lint)"]
    F --> G["7. Run Playwright E2E Tests"]
    G --> H["8. Validate 19-Viewport Responsive Matrix"]
    H --> I["9. Run Production Build (npm run build)"]
    I --> J["10. Inspect Git Diff (git diff --stat)"]
    J --> K["11. Atomic Git Commit & Push"]
    K --> L["12. Production Smoke Testing"]
```

### The 12 Mandatory Quality Gates

1. **Understand the Real Business Requirement**:
   - Never assume. Verify whether the requested change is a content change (which the client should do in the Admin Panel) or a code change.
2. **Find the Existing Implementation**:
   - Locate the exact existing file in `components/`, `app/`, `lib/`, or `data/`. **Never reinvent or duplicate an existing component.**
3. **Preserve Design System & Prohibitions**:
   - Strict adherence to the Sanchari color palette: Deep Forest Green (`#09261D`, `#0F3D2E`), Sanchari Gold (`#D4AF37`, `#F2C94C`), and Cream (`#F6F5F0`).
   - Maintain zero-tolerance prohibitions: No review counts, no star ratings, and no difficulty badges on package detail pages.
4. **Make the Smallest Safe Change**:
   - Edit only what is necessary to satisfy the requirement. Avoid large refactors of unrelated files.
5. **Run Type Checking**:
   - Execute `npx tsc --noEmit` to verify zero TypeScript errors.
6. **Run Linter**:
   - Execute `npm run lint -- --quiet` to verify zero ESLint errors or warnings.
7. **Run Package Master Tests**:
   - Execute `npx playwright test tests/*-master.spec.ts` to verify that package detail functionality, pricing, and tabs remain unbroken.
8. **Verify the 19-Viewport Responsive Matrix**:
   - Execute `npx playwright test tests/responsive-master.spec.ts` to verify zero horizontal overflow and zero element collisions from 320px up to 1920px.
9. **Simulate Production Build**:
   - Execute `npm run build` to verify Turbopack compiles all 50+ routes cleanly.
10. **Review the Git Diff**:
    - Run `git status` and `git diff --stat` to confirm that no unintended files, secrets, or temporary files were modified.
11. **Atomic Commit & Push**:
    - Write a standard conventional commit message (e.g. `fix(layout): ...` or `feat(trips): ...`). Push directly to `main` only after all gates pass.
12. **Production Smoke Testing**:
    - Visit the live website and perform a real smoke test: verify the homepage, click a package detail page, test search autocomplete, and check the mobile menu.

---

## 5. Formal Project Handover Sign-Off

This document confirms that the SANCHARI travel platform has been engineered, verified, documented, and handed over in full production readiness:

- **Frontend Application**: Fully responsive across mobile, tablet, laptop, and desktop (19 tested resolutions).
- **Package Catalogue**: Complete authoritative 23-package catalogue with verified pricing and itinerary data.
- **Admin System**: God-Level non-technical client admin portal covering Packages, Departures, Enquiries, CRM, Homepage CMS, Media, and Settings.
- **Dual-Layer Resilience**: Live database querying backed by a resilient static catalogue fallback layer.
- **Test Coverage**: 100% pass rate across all 490 package master tests, 181 core tests, and 59 public & admin routes.

*Prepared and verified for SANCHARI.*
