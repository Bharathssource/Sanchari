# 🌿 SANCHARI — Admin Panel Client Inspection & Preview Guide

> **Welcome to the SANCHARI Admin Panel Inspection Preview!**  
> This guide is created specifically for non-technical stakeholders and business owners to inspect, navigate, and evaluate the SANCHARI back-office administration system before production infrastructure is provisioned.
>
> You do **not** need any coding knowledge, technical skills, or database experience to use this guide. Everything is written in plain business English.

---

## 📑 Table of Contents

1. [What is the Admin Panel?](#1-what-is-the-admin-panel)
2. [How to Log In (Preview Environment)](#2-how-to-log-in-preview-environment)
3. [Safety, Privacy & Data Protection in this Preview](#3-safety-privacy--data-protection-in-this-preview)
4. [Complete Walkthrough of All 16 Admin Sections](#4-complete-walkthrough-of-all-16-admin-sections)
   - [1. Dashboard Overview (`/admin`)](#1-dashboard-overview-admin)
   - [2. Trips / Catalogue Management (`/admin/trips`)](#2-trips--catalogue-management-admintrips)
   - [3. Add New Trip (`/admin/trips/new`)](#3-add-new-trip-admintripsnew)
   - [4. Edit Trip Details (`/admin/trips/[id]`)](#4-edit-trip-details-admintripsid)
   - [5. Categories Management (`/admin/categories`)](#5-categories-management-admincategories)
   - [6. Weekend Departures & Dates (`/admin/departures`)](#6-weekend-departures--dates-admindepartures)
   - [7. Customer Enquiries & Leads (`/admin/enquiries`)](#7-customer-enquiries--leads-adminenquiries)
   - [8. Customer Directory / CRM (`/admin/customers`)](#8-customer-directory--crm-admincustomers)
   - [9. Promotional Banners (`/admin/banners`)](#9-promotional-banners-adminbanners)
   - [10. Homepage Layout Editor (`/admin/homepage`)](#10-homepage-layout-editor-adminhomepage)
   - [11. Media Library (`/admin/media`)](#11-media-library-adminmedia)
   - [12. Content Pages (`/admin/pages`)](#12-content-pages-adminpages)
   - [13. Website Settings (`/admin/settings`)](#13-website-settings-adminsettings)
   - [14. Trash & Safe Recovery (`/admin/trash`)](#14-trash--safe-recovery-admintrash)
   - [15. Activity Log (`/admin/activity`)](#15-activity-log-adminactivity)
   - [16. Help & Documentation (`/admin/help`)](#16-help--documentation-adminhelp)
5. [Pricing Rules & Business Catalogue Integrity](#5-pricing-rules--business-catalogue-integrity)
6. [What You Can Change Directly vs. What Requires a Developer](#6-what-you-can-change-directly-vs-what-requires-a-developer)
7. [How to Conduct Your Inspection & Provide Feedback](#7-how-to-conduct-your-inspection--provide-feedback)

---

## 1. What is the Admin Panel?

The **SANCHARI Admin Panel** is your private web-based command centre. It allows you to:

- View, edit, and organize all **23 travel packages**
- Schedule weekend departures, set available seats, and update pricing
- Review booking enquiries and reach out directly to travelers via WhatsApp or phone
- Update website contact information (official phone number, email address, social links)
- Manage homepage announcements, hero slides, and promotional banners
- Upload and curate tour photos in your Media Library
- Safely restore any accidentally deleted packages from the Trash Bin

Everything in the Admin Panel is controlled through standard buttons, text inputs, dropdown menus, and switches. You will never need to view or write code.

---

## 2. How to Log In (Preview Environment)

To inspect the Admin Panel on the preview system:

1. **Open your web browser** (Google Chrome, Safari, Firefox, or Edge).
2. **Navigate to the preview URL**:
   - Local Preview: `http://localhost:3000/admin/login`
   - *(When deployed to cloud staging, your team will provide the secure HTTPS link, e.g., `https://staging.sanchari.in/admin/login`)*.
3. **Enter the preview inspection credentials**:
   - **Email**: Configured in local environment (`ADMIN_DEV_EMAIL` in `.env.local` / preview environment)
   - **Password**: Configured in local environment (`ADMIN_DEV_PASSWORD` in `.env.local` / preview environment)
   *(Contact the engineering team for current preview credentials or set them in your local `.env.local` file)*.
4. **Click "Sign In"**.
5. You will be immediately redirected to the **Admin Dashboard** (`/admin`).

> [!NOTE]
> **Session Security**: The system issues a secure, encrypted authentication session token. If you click **Log Out** in the sidebar navigation, your session is immediately ended, and you will be returned to the login screen.

---

## 3. Safety, Privacy & Data Protection in this Preview

This inspection build was prepared with strict data protection and confidentiality safeguards:

- **Zero Production Database Exposure**: No cloud database credentials or connection strings are shown on screen.
- **Zero Third-Party API Key Exposure**: Payment secrets, SMS gateways, and cloud keys remain strictly locked in the private server environment.
- **Fictional Demo Data for Inspection**: All sample enquiries and customer names shown during preview are clearly labeled as demo entries (e.g., `DEMO: Rahul Sharma`, `DEMO: Ananya Iyer`). No real customer personal contact details or private emails are exposed.
- **Catalogue Preservation**: The authoritative 23-package catalogue with genuine prices is loaded into the preview memory for accurate visual inspection.

---

## 4. Complete Walkthrough of All 16 Admin Sections

### 1. Dashboard Overview (`/admin`)
- **What it does**: Provides a high-level executive snapshot of your business activity.
- **Key Metrics Shown**:
  - **Active Packages**: 23 published trips.
  - **Upcoming Departures**: Active batches scheduled for upcoming weekends.
  - **Pending Enquiries**: Leads awaiting contact.
  - **Media Assets**: Photos uploaded to the platform.
- **What to inspect**: Check that the quick navigation cards and recent activity feed are clear and uncluttered.

---

### 2. Trips / Catalogue Management (`/admin/trips`)
- **What it does**: Displays the master table of all SANCHARI travel packages.
- **Key Capabilities**:
  - Search packages by name or destination.
  - Filter by category (*One Day Trips*, *Two Day Trips*, *Three Day Trips*, *Sunrise Treks*).
  - Filter by status (*Published*, *Draft*, *Archived*).
  - Quick action buttons: **View Details**, **Edit**, **Soft-Delete (Trash)**.
- **What to inspect**: Confirm that all 23 approved packages are present with their correct selling prices.

---

### 3. Add New Trip (`/admin/trips/new`)
- **What it does**: A step-by-step form to launch a new travel experience.
- **Sections in the Form**:
  - Basic Details (Title, slug, category, duration in days/nights).
  - Pricing (Selling price, original strikethrough price).
  - Media (Cover image, thumbnail, photo gallery).
  - Overview & Itinerary day-by-day.
  - Inclusions & Exclusions checklists.
  - Important Notes & Meeting points.
- **What to inspect**: Test typing sample data and review how clearly each input field is explained.

---

### 4. Edit Trip Details (`/admin/trips/[id]`)
- **What it does**: Allows modification of any aspect of an existing package.
- **What to inspect**:
  - Open an existing trip (e.g., *Gokarna Beach Trek & Murudeshwar*).
  - Verify that existing prices, highlights, itinerary items, and inclusions load accurately.

---

### 5. Categories Management (`/admin/categories`)
- **What it does**: Manages tour collections.
- **Canonical Categories**:
  1. *One Day Trips*
  2. *Two Day Trips*
  3. *Three Day Trips*
  4. *Sunrise Treks*
- **What to inspect**: Ensure category titles, descriptions, and active package counts are accurate.

---

### 6. Weekend Departures & Dates (`/admin/departures`)
- **What it does**: Schedules upcoming tour dates and seat availability.
- **Key Fields**:
  - Associated Trip.
  - Start Date & Return Date.
  - Total Capacity & Available Seats.
  - Departure Status (*Available*, *Filling Fast*, *Sold Out*).
- **What to inspect**: Verify that departure dates match standard Bangalore weekend departure cadences (Friday night departures for 2-day trips, Saturday early morning for 1-day/sunrise treks).

---

### 7. Customer Enquiries & Leads (`/admin/enquiries`)
- **What it does**: Acts as your incoming lead inbox.
- **Information Captured**:
  - Customer Name, Phone, and Email.
  - Package interested in, travel date, and group size.
  - Enquiry status (*New*, *Contacted*, *Converted*, *Cancelled*).
  - One-click buttons to start a WhatsApp chat or place a direct phone call.
- **What to inspect**: Verify that demo enquiries display clear action buttons without exposing any real traveler data.

---

### 8. Customer Directory / CRM (`/admin/customers`)
- **What it does**: Keeps an organized directory of travelers who have booked or enquired with SANCHARI.
- **Information Captured**:
  - Name, Phone, Email, City.
  - Total Bookings & Total Spent.
  - Account status and date joined.
- **What to inspect**: Test searching by customer name or phone number.

---

### 9. Promotional Banners (`/admin/banners`)
- **What it does**: Controls the top announcement banner that appears across the top of every page on the website.
- **Controls**:
  - Banner Text (e.g., *"Weekend Getaways from Bangalore | Starting from ₹1,299"*).
  - Optional link URL and call-to-action button text.
  - Enable / Disable switch.
- **What to inspect**: Ensure the banner editor shows an accurate preview of how text will appear to visitors.

---

### 10. Homepage Layout Editor (`/admin/homepage`)
- **What it does**: Controls which trip collections and highlight sections appear on the homepage.
- **Controls**:
  - Hero headline, sub-headline, and video/background image selection.
  - Featured packages ordering.
  - Section display toggles.
- **What to inspect**: Check that the section switches are intuitive to toggle on or off.

---

### 11. Media Library (`/admin/media`)
- **What it does**: A centralized asset library for high-resolution photography.
- **Features**:
  - Grid preview of tour photos with file size, dimensions, and upload date.
  - One-click image URL copying for use in trip itineraries or blog articles.
  - File search and upload zone.
- **What to inspect**: Verify that image thumbnails load cleanly and image metadata is legible.

---

### 12. Content Pages (`/admin/pages`)
- **What it does**: Allows editing of static informational pages such as *About Us*, *Terms & Conditions*, *Privacy Policy*, and *Cancellation Policy*.
- **What to inspect**: Confirm that text blocks can be formatted without breaking website styling.

---

### 13. Website Settings (`/admin/settings`)
- **What it does**: Master configuration for business identity and contact channels.
- **Authoritative Business Data**:
  - **Brand Name**: SANCHARI
  - **Tagline**: Explore Karnataka & Beyond
  - **Phone Number**: `+91 99864 25593`
  - **Support Email**: `sancharitrips2.0@gmail.com`
  - **WhatsApp Hotline**: `+91 99864 25593`
  - **Social Links**: Instagram, YouTube, Facebook.
- **What to inspect**: Confirm that all business phone numbers, email addresses, and social handles match the approved SANCHARI credentials.

---

### 14. Trash & Safe Recovery (`/admin/trash`)
- **What it does**: A safety net for deleted content.
- **How it works**:
  - When you delete a package or departure, it is moved here first. It is **not** permanently lost.
  - Click **Restore** to immediately return the item to active status.
  - Click **Delete Permanently** only if you are 100% certain it will never be needed again.
- **What to inspect**: Verify that the Restore button works smoothly and items display their original deletion date.

---

### 15. Activity Log (`/admin/activity`)
- **What it does**: A timestamped audit log of all actions taken in the Admin Panel (e.g., *"Trip #4 updated by Admin"*, *"Departure created for Gokarna"*).
- **What to inspect**: Verify that timestamps and actor identities are easy to read.

---

### 16. Help & Documentation (`/admin/help`)
- **What it does**: Built-in reference manual directly accessible within the Admin Panel.
- **Contents**: Step-by-step guides for adding trips, updating prices, and managing weekend departures without needing external files.
- **What to inspect**: Verify readability and helpfulness of the guidance text.

---

## 5. Pricing Rules & Business Catalogue Integrity

During your inspection of the catalogue, please note the foundational pricing and catalogue rules implemented across SANCHARI:

1. **Strict 23 Packages**: There are exactly 23 approved packages in the catalogue. No unauthorized packages exist.
2. **Selling Price Rule**:
   - The price displayed prominently is the **Selling Price** (the exact amount charged to the customer).
   - The strikethrough price is the **Original Price**, automatically set to **Selling Price + ₹500** to display standard savings.
3. **Hogenakkal Coracle Rule**:
   - On the *Hogenakkal Falls Day Trip*, the base package price is ₹1,499.
   - The traditional Coracle Boat Ride is an optional add-on (+₹500), clearly marked with a checkbox during booking.
4. **Sunrise Trek Weekday Notice**:
   - For the 5 sunrise treks (*Uttari Betta*, *Skandagiri*, *Makalidurga*, *Antaragange*, *Kunti Betta*), a specific customer notice clarifies that departures operate on weekends, with private weekday departures available upon group request.
5. **Zero Prohibited Elements**:
   - No subjective "Difficulty" badges (e.g., "Easy", "Moderate", "Hard").
   - No fabricated 5-star customer reviews or fake star ratings.
   - No fake countdown timers or fabricated visitor counters.
   - No unverified physical office addresses.

---

## 6. What You Can Change Directly vs. What Requires a Developer

To give you complete clarity on what you can manage on your own versus what requires technical developer assistance:

| Task / Feature | Can Client Change in Admin? | Notes / Process |
| :--- | :---: | :--- |
| **Edit Trip Details** (Titles, descriptions, highlights) | ✅ Yes | Change in `/admin/trips` and click Save. |
| **Change Package Prices** | ✅ Yes | Update Selling Price in `/admin/trips/[id]`. |
| **Add New Weekend Departures** | ✅ Yes | Set date and seat capacity in `/admin/departures`. |
| **Upload Tour Photos** | ✅ Yes | Upload JPG/PNG/WebP in `/admin/media`. |
| **Update Official Phone & Email** | ✅ Yes | Update in `/admin/settings`. Updates whole site. |
| **Change Top Header Banner Text** | ✅ Yes | Update in `/admin/banners`. |
| **Review & Respond to Leads** | ✅ Yes | Click WhatsApp icon in `/admin/enquiries`. |
| **Restore Deleted Packages** | ✅ Yes | One-click Restore in `/admin/trash`. |
| **Connect Production Domain (DNS)** | ❌ Developer Required | Points `sanchari.in` at the server. |
| **Setup Production PostgreSQL Database** | ❌ Developer Required | Done during production deployment. |
| **Configure Live Payment Gateway** | ❌ Developer Required | Connecting live Razorpay/Stripe keys. |
| **Configure Transactional Email (Resend)** | ❌ Developer Required | Setting up authenticated email domain. |
| **Modify Site Code or Navigation Layout** | ❌ Developer Required | Handled in version-controlled codebase. |

---

## 7. How to Conduct Your Inspection & Provide Feedback

When inspecting the Admin Panel, follow this simple checklist:

### Recommended Inspection Steps
1. **Log in** at `/admin/login` using the preview credentials.
2. **Review the Dashboard** (`/admin`): Check that all navigation links in the left sidebar (or mobile drawer) are easy to find and click.
3. **Inspect the Trips Page** (`/admin/trips`): Look through the 23 packages. Click on a couple of trips to view their edit screens.
4. **Inspect Departures** (`/admin/departures`): Verify that the seat count and dates look realistic and easy to adjust.
5. **Inspect Enquiries** (`/admin/enquiries`): Click the WhatsApp action to see how customer communication initiates.
6. **Inspect Settings** (`/admin/settings`): Verify that the phone number (`+91 99864 25593`) and email (`sancharitrips2.0@gmail.com`) are correct.
7. **Test on Mobile**: Open the Admin Panel on your smartphone or shrink your browser window to ensure the sidebar collapses cleanly into a mobile drawer.

### ⚠️ Safe Inspection Guidelines (Data Preservation)
> [!IMPORTANT]
> **During your inspection, please observe these data safety principles:**
> - **Catalogue Preservation**: The 23 approved packages represent the authoritative business catalogue. In this preview mode, any temporary edits are simulated in-memory and will not corrupt source data.
> - **Production Data Warning**: Once the production database is connected, never delete packages, purge the Trash bin, or alter live customer enquiries unless authorized by business leadership.
> - **Safe Testing**: Feel free to test inputting sample text in the trip editor, previewing category filters, testing the search bar, or viewing departure batches.

### How to Report Desired Changes
If you spot any wording, label, or layout you would like adjusted, please format your feedback using this structure:

```markdown
- Screen / URL: (e.g., /admin/trips or /admin/settings)
- Device Used: (e.g., Desktop Chrome, iPhone Safari)
- What I saw: (Describe what currently appears)
- What I would prefer: (Describe how you would like it to read or behave)
- Priority: (High / Medium / Low)
```

Thank you for reviewing the SANCHARI Admin Panel!
