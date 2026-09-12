# 🌿 SANCHARI — Central Documentation Hub

Welcome to the central documentation hub for **SANCHARI** (*"Count Memories, Not Years"*).

Every document in this directory is tailored to a specific audience, written with clear language, and designed to give you complete operational and technical independence.

---

## 🗺️ Documentation Directory Index

| Document | Target Audience | Primary Focus | Technical Level |
| :--- | :--- | :--- | :--- |
| [**`CLIENT-MANUAL.md`**](./CLIENT-MANUAL.md) | 🧑‍💼 Business Owners, Tour Leads, Non-Technical Staff | Day-to-day operations: creating/editing travel packages, updating pricing, managing customer enquiries on WhatsApp, managing departures, updating banners, and editing homepage sections. | **Zero Technical Knowledge Required** (Simple step-by-step: "Click this", "Type this", "Save"). |
| [**`HANDOVER.md`**](./HANDOVER.md) | 🧑‍💼 Business Owners & Lead Developers | Official handover protocol, legal and business ownership of accounts, governance, and the "Before Changing Anything" safety checklist. | Non-Technical & Management |
| [**`HANDOVER-CHECKLIST.md`**](./HANDOVER-CHECKLIST.md) | 🧑‍💼 Business Owners & Lead Developers | Detailed interactive handover checklist covering all 18 infrastructure assets, accounts, credentials custody, and sign-offs. | Management & Technical |
| [**`ARCHITECTURE.md`**](./ARCHITECTURE.md) | 💻 Software Engineers & Architects | Complete system architecture, data models, 36 API route specifications, RBAC authentication security, and dual-layer database fallback. | Advanced Technical |
| [**`OPERATIONS.md`**](./OPERATIONS.md) | 💻 Software Engineers & DevOps | Local environment setup, safe database migrations, backup routines, disaster recovery, Playwright testing, and deployment. | Advanced Technical |
| [**`TROUBLESHOOTING.md`**](./TROUBLESHOOTING.md) | 🧑‍💼 Business Owners & Support Engineers | Decision trees for common issues ("Price looks wrong", "Image not loading", "Admin login failed"), recovery steps, and plain-English glossary. | Beginner to Intermediate |
| [**`ACCOUNT-SETUP-CHECKLIST.md`**](./ACCOUNT-SETUP-CHECKLIST.md) | 🧑‍💼 Business Owners | Plain-English guide for the client to register and own their Supabase, Cloudflare, Resend, and domain registrar accounts. | Beginner / Non-Technical |
| [**`PRODUCTION-DATABASE-MIGRATION.md`**](./PRODUCTION-DATABASE-MIGRATION.md) | 💻 Software Engineers & DevOps | Step-by-step technical execution guide for running SQL migrations and seeding the live PostgreSQL database on Supabase. | Advanced Technical |

---

## 🧭 Which Guide Should I Read First?

### 1. If you are the Business Owner (Non-Technical):
1. Start with [**`docs/CLIENT-MANUAL.md`**](./CLIENT-MANUAL.md) to learn how to operate your website, manage trips, change prices, and answer customer enquiries.
2. Read [**`docs/ACCOUNT-SETUP-CHECKLIST.md`**](./ACCOUNT-SETUP-CHECKLIST.md) to make sure you legally own your domain, database, and email accounts.
3. Review [**`docs/HANDOVER.md`**](./HANDOVER.md) for overall custody rules.
4. Keep [**`docs/TROUBLESHOOTING.md`**](./TROUBLESHOOTING.md) bookmarked for emergencies.

### 2. If you are a New Developer:
1. Start with [**`README.md`**](../README.md) in the project root for local installation.
2. Read [**`docs/ARCHITECTURE.md`**](./ARCHITECTURE.md) to understand the component structure, dual-layer catalogue resilience, and data flow.
3. Read [**`docs/OPERATIONS.md`**](./OPERATIONS.md) for coding, testing, and migration workflows.
4. Review the **Developer Guardrails** in [**`docs/HANDOVER.md`**](./HANDOVER.md) before writing code.

---

## 🔒 Security & Confidentiality Notice

> [!IMPORTANT]
> - **Zero Passwords or Secrets in Documentation**: None of the files in this directory contain live passwords, service-role keys, or API tokens.
> - **Environment Files**: Live credentials belong strictly in the hosting provider's secure dashboard (e.g. Vercel Environment Variables) or your local uncommitted `.env.local` file.
> - **Account Ownership**: All primary accounts must be registered under the official business email: **`sancharitrips2.0@gmail.com`**.
