# 🌿 SANCHARI — Easy Account Setup Guide for the Business Owner

**Welcome!** This guide is prepared specifically for you.

You do **not** need to know coding, databases, or technical jargon. This simple guide explains each service your travel business website needs, why you need it, who owns it, and exactly how we will set it up together safely.

---

## 📌 The Golden Rule: YOU Must Own Everything

> [!IMPORTANT]
> **You (the client) should own all your business accounts using your official company email (`sancharitrips2.0@gmail.com`).**  
> Never let any developer or agency own your domain, database, customer list, or payment accounts. You will invite the developer as a "collaborator" or "team member", but **you remain in 100% legal and operational control of your business assets at all times.**

---

## 🔒 Security Rule: What NEVER to Share Publicly

When you create accounts, services provide special codes called **API keys** or **Passwords**.
- **PUBLIC keys** (like *Anon Key* or *Key ID*): Safe to share with the developer to put on the website.
- **SECRET keys** (like *Service Role Key*, *Database Password*, *Secret Key*): Send these **only** via a private, secure message directly to the developer. **Never** post them in public groups, WhatsApp status, or unencrypted emails.

---

## 📋 Complete Service Setup Checklist

Here is every account needed to take SANCHARI live. We will go through them one by one in the order listed.

---

### 1. Custom Website Domain (Your Website Address)
*Example: `sanchari.in` or `sancharitrips.com`*

- **Why SANCHARI needs it:** This is your digital storefront. Instead of a temporary testing link, customers will visit your official brand name.
- **Who should own it:** **YOU (100% Client Owned).**
- **Does it cost money?:** Yes. Approximately **₹800 to ₹1,200 per year** ($10–$14/yr).
- **Recommended Provider:** **Cloudflare Registrar**, **Namecheap**, or **GoDaddy**.
- **What you need to do:**
  1. Go to the registrar website.
  2. Search for your preferred domain (e.g. `sanchari.in`).
  3. Purchase it for 1 or 2 years using your business payment card.
- **What information you give the developer:**
  - The domain name you purchased.
  - Temporary access or invite the developer to manage DNS settings.
- **What the developer does next:** Connects your domain to your website and enables the green SSL security padlock (`https://`).

---

### 2. Supabase Cloud (Your Customer & Package Database)

- **Why SANCHARI needs it:** Supabase is the secure cloud vault that stores your 23 travel packages, departure dates, customer accounts, and enquiry leads.
- **Who should own it:** **YOU (Client Owned).**
- **Does it cost money?:** **Free to start!** (Free plan includes 500MB storage and 50,000 monthly active users). Can upgrade to Pro ($25/month) later if daily automatic backups are needed.
- **Website:** `https://supabase.com`
- **What you need to do:**
  1. Sign up at Supabase using your official email (`sancharitrips2.0@gmail.com`).
  2. Click **"New Project"**.
  3. Name it **"Sanchari Production"**.
  4. Choose region: **South Asia (Mumbai) - `ap-south-1`** (fastest for Indian travellers).
  5. Choose a strong database password and write it down securely.
  6. Go to **Settings → Members** and invite the developer as a Collaborator.
- **What information you give the developer:**
  - Project URL (e.g. `https://xyzcompany.supabase.co`).
  - Project API Keys: "anon public" key and "service_role secret" key.
  - Connection Pooler string from Database settings.
- **Secret Warning:** The *Database Password* and *Service Role Key* are secret. Share them only privately with the developer.
- **What the developer does next:** Runs the automated migration to load your 23 approved packages and connect the admin panel.

---

### 3. Media & Photo Storage (Cloudflare R2 or Supabase Storage)

- **Why SANCHARI needs it:** When you take photos of treks on your smartphone and upload them to the Admin Panel, they need a safe cloud home that loads fast for travellers without slowing down the website.
- **Who should own it:** **YOU (Client Owned).**
- **Does it cost money?:**
  - **Option A (Cloudflare R2 - Recommended):** **Free for the first 10 GB every month**, with **₹0 bandwidth charges**. (Virtually free for a long time).
  - **Option B (Supabase Storage):** Included in your Supabase account (1 GB free).
- **What you need to do:** If choosing Cloudflare R2, create an account at `https://dash.cloudflare.com` and invite the developer.
- **What information you give the developer:** Storage Bucket Name and Access Keys.
- **What the developer does next:** Connects the admin photo uploader so photos are automatically saved to your cloud bucket.

---

### 4. Resend (Transactional Email Delivery)

- **Why SANCHARI needs it:** Sends instant automated email receipts to travellers when they book, sends password reset links, and alerts you whenever a new traveller registers.
- **Who should own it:** **YOU (Client Owned).**
- **Does it cost money?:** **Free to start!** (3,000 emails free per month / 100 per day, which is plenty for launch).
- **Website:** `https://resend.com`
- **What you need to do:**
  1. Sign up at Resend using `sancharitrips2.0@gmail.com`.
  2. Click **"Add Domain"** and enter your purchased domain.
  3. Resend will show 3 DNS verification codes.
- **What information you give the developer:**
  - The 3 DNS verification codes (or developer adds them directly).
  - The Resend API Key (starts with `re_...`).
- **Secret Warning:** Never share your Resend API Key publicly.
- **What the developer does next:** Verifies your domain with Resend so emails land in customers' Inboxes (never in Spam).

---

### 5. Google Cloud Console (For "Sign in with Google" Button)

- **Why SANCHARI needs it:** Allows travellers to log in with one tap using their Google account without remembering another password.
- **Who should own it:** **YOU (Client Owned).**
- **Does it cost money?:** **100% Free.**
- **Website:** `https://console.cloud.google.com`
- **What you need to do:**
  1. Sign in with `sancharitrips2.0@gmail.com`.
  2. Create a new project called **"Sanchari Web"**.
  3. Set up the OAuth Consent Screen with your business name.
  4. Invite the developer as an Editor to configure the redirect links.
- **What information you give the developer:** Google Client ID and Google Client Secret.
- **What the developer does next:** Connects Google Login to your Supabase Auth so customers can click "Sign in with Google".

---

### 6. Commercial Production Hosting (Live Website Engine)

- **Why SANCHARI needs it:** The 24/7 web server that keeps your website running and fast for visitors worldwide.
- **Who should own it:** **YOU (Client Owned).**
- **Does it cost money?:**
  - **Option 1 (Vercel Pro):** **$20 / month** (~₹1,700/mo). Required by Vercel's Terms of Service for commercial businesses.
  - **Option 2 (Managed Cloud Server / VPS):** **₹450 to ₹700 / month** ($5–$8/mo) on a dedicated provider like Hetzner or DigitalOcean.
- **What you need to do:** We will decide together whether Vercel Pro or a Dedicated Cloud Server best suits your budget, then create the account under your name.
- **What the developer does next:** Deploys the production code and connects your domain.

---

### 7. Google Analytics 4 & Google Search Console

- **Why SANCHARI needs it:**
  - **Google Analytics:** Shows you how many people visit your website, which trips are most popular, and how long travellers stay.
  - **Google Search Console:** Tells Google Search that SANCHARI is live so your trips start showing up on Google search results.
- **Who should own it:** **YOU (Client Owned).**
- **Does it cost money?:** **100% Free.**
- **What you need to do:** Log into `analytics.google.com` and `search.google.com` with your Gmail account and create properties for your domain.
- **What information you give the developer:** Your Measurement ID (starts with `G-...`).
- **What the developer does next:** Adds the tracking tag to the website so visitor statistics appear in your dashboard.

---

### 8. Razorpay Business Account (FUTURE STEP — DO NOT CREATE YET)

- **Why SANCHARI will need it:** In a future phase, this will allow customers to pay directly for trips via UPI (Google Pay, PhonePe, Paytm), Net Banking, and Credit/Debit Cards.
- **Who should own it:** **YOU (Client Owned).** The account must be in your legal business name and linked directly to your business bank account.
- **Does it cost money?:** Zero setup fee; standard 2% per transaction fee when customers pay.
- **Status:** **WAIT.** Do not set this up until the basic website, domain, and database are live and running.

---

## 🚦 Summary Step-by-Step Order

To keep things stress-free and organized, we will set up accounts in this exact sequence:

```
Step 1: Buy Domain (sanchari.in)
   ↓
Step 2: Create Supabase Project (Mumbai region)
   ↓
Step 3: Create Resend Account & verify domain
   ↓
Step 4: Create Google Cloud OAuth for Google Login
   ↓
Step 5: Set up Media Storage (Cloudflare R2 or Supabase)
   ↓
Step 6: Choose Commercial Hosting plan
   ↓
Step 7: Connect Google Analytics & Search Console
   ↓
Step 8: (Future Phase) Razorpay Payments
```

Whenever you are ready to begin Step 1, let the developer know and we will guide you through each click!
