# 🌿 SANCHARI — Non-Technical Client & Operations Manual

> **Welcome to the Official SANCHARI Operations Manual!**  
> This guide is written specially for you, the business owner and tour coordinator.  
> You do **not** need any coding knowledge, technical skills, or computer science background to use this manual.  
> Everything is explained with simple steps: *"Click this"*, *"Type this"*, and *"Save"*.

---

## 📑 Table of Contents

1. [Emergency One-Page Guide ("Something is Wrong — What Do I Do?")](#1-emergency-one-page-guide)
2. [What You Must NEVER Do (Safety Rules)](#2-what-you-must-never-do-safety-rules)
3. [Safe Change Map ("I Want to Change X → Where Do I Go?")](#3-safe-change-map)
4. [How to Access the Admin Portal (Logging In)](#4-how-to-access-the-admin-portal)
5. [The Admin Dashboard Overview](#5-the-admin-dashboard-overview)
6. [How to Add a Completely New Travel Package](#6-how-to-add-a-completely-new-travel-package)
7. [How to Edit an Existing Travel Package](#7-how-to-edit-an-existing-travel-package)
8. [Understanding Package Pricing (Selling vs. Display Price)](#8-understanding-package-pricing)
9. [Publishing, Drafts, Archiving & Restoring from Trash](#9-publishing-drafts-archiving--restoring-from-trash)
10. [Managing Weekend Departures & Seat Availability](#10-managing-weekend-departures--seat-availability)
11. [Managing Customer Enquiries & WhatsApp Leads](#11-managing-customer-enquiries--whatsapp-leads)
12. [Customer Directory / CRM](#12-customer-directory--crm)
13. [Editing the Homepage (Banners, Sections & Hero Text)](#13-editing-the-homepage)
14. [Media Library (Uploading Photos & Managing Images)](#14-media-library)
15. [Website Settings (WhatsApp Number, Phone, Email & Socials)](#15-website-settings)
16. [Customer Accounts & Login Flow](#16-customer-accounts--login-flow)

---

## 1. Emergency One-Page Guide

### "Something looks wrong — what do I do?"

If something appears incorrect on the website, **follow these 8 calm steps**:

1. **Don't panic**: The website has safety backups. Nothing can be permanently lost unless explicitly cleared from Trash.
2. **Don't delete anything**: Do not delete packages, images, or settings in a hurry.
3. **Don't touch technical configuration files**: Never edit code, passwords, or system settings.
4. **Check if the problem is just your browser**:
   - Open the website in an **Incognito / Private Browsing** window.
   - Or press `Ctrl + Shift + R` (Windows) or `Cmd + Shift + R` (Mac) to do a hard refresh.
5. **Check the Admin Portal**:
   - Log into `/admin` and look at **Recent Activity** on the dashboard to see what was recently changed.
   - If a package disappeared, check the **Trash Bin** (`/admin/trash`) and click **Restore**.
6. **Check the Troubleshooting Guide**: Look up your exact problem in [`docs/TROUBLESHOOTING.md`](./TROUBLESHOOTING.md).
7. **If you need to contact a developer**:
   - Take a clear screenshot of the entire screen.
   - Note the exact web address (URL) where the issue occurred.
   - Note the exact time it happened.
   - Explain what you were trying to do when it happened.
8. **Send the details**: WhatsApp or email the developer with the screenshot and explanation.

---

## 2. What You Must NEVER Do (Safety Rules)

To keep your business running smoothly and securely, follow these golden rules:

- ❌ **NEVER edit source code files**: You have an Admin Panel to change all website content. You never need to open code.
- ❌ **NEVER share your Database Password or Service-Role Secret**: These give full access to your database. Keep them secure in your password manager.
- ❌ **NEVER post passwords or API keys in public WhatsApp groups or social media**.
- ❌ **NEVER run random commands sent to you on the internet in a terminal**.
- ❌ **NEVER change your domain DNS settings without checking with your technical advisor**: Changing DNS can cause the entire website to go offline.
- ❌ **NEVER delete media files from the Media Library if they are currently being used by an active package**.

---

## 3. Safe Change Map

Use this table to find exactly where to make any change:

| What Do You Want to Change? | Where Do You Go? | Who Can Do It? | Difficulty |
| :--- | :--- | :--- | :--- |
| **Change WhatsApp Number** | Admin Portal → **Settings** → Business Contact | 🧑‍💼 **You (Safe Admin Change)** | Easy (1 min) |
| **Change Phone Number** | Admin Portal → **Settings** → Business Contact | 🧑‍💼 **You (Safe Admin Change)** | Easy (1 min) |
| **Change Company Email Address** | Admin Portal → **Settings** → Business Contact | 🧑‍💼 **You (Safe Admin Change)** | Easy (1 min) |
| **Change Instagram / YouTube Link** | Admin Portal → **Settings** → Social Media | 🧑‍💼 **You (Safe Admin Change)** | Easy (1 min) |
| **Change Package Price** | Admin Portal → **Packages** → Edit Package → Pricing | 🧑‍💼 **You (Safe Admin Change)** | Easy (2 min) |
| **Add a New Tour Package** | Admin Portal → **Packages** → Click **"Add Package"** | 🧑‍💼 **You (Safe Admin Change)** | Medium (10 min) |
| **Upload Photos for a Trip** | Admin Portal → **Media Library** → Click **"Upload"** | 🧑‍💼 **You (Safe Admin Change)** | Easy (2 min) |
| **Add Upcoming Weekend Dates** | Admin Portal → **Departures** → Click **"Add Departure"** | 🧑‍💼 **You (Safe Admin Change)** | Easy (2 min) |
| **Mark a Batch as "Sold Out"** | Admin Portal → **Departures** → Change Status to "Sold Out" | 🧑‍💼 **You (Safe Admin Change)** | Easy (30 sec) |
| **Reply to Customer Enquiry** | Admin Portal → **Enquiries** → Click **"WhatsApp Customer"** | 🧑‍💼 **You (Safe Admin Change)** | Easy (Instant) |
| **Change Homepage Announcement Banner** | Admin Portal → **Banners** → Edit Banner | 🧑‍💼 **You (Safe Admin Change)** | Easy (2 min) |
| **Change Hero Headline Text** | Admin Portal → **Homepage CMS** → Hero Section | 🧑‍💼 **You (Safe Admin Change)** | Easy (2 min) |
| **Change Terms & Conditions Text** | Admin Portal → **Pages** → Terms & Conditions | 🧑‍💼 **You (Safe Admin Change)** | Easy (5 min) |
| **Restore a Deleted Package** | Admin Portal → **Trash Bin** → Click **"Restore"** | 🧑‍💼 **You (Safe Admin Change)** | Easy (10 sec) |
| **Change Website Domain Name** | Domain Registrar (Cloudflare / GoDaddy) | ⚠️ **Technical Owner Required** | Advanced |
| **Add New Payment Gateway (Razorpay)** | Code Integration & Environment Keys | 💻 **Developer Required** | Technical |

---

## 4. How to Access the Admin Portal

### What This Does
Allows you to log into the private management area of SANCHARI where you can manage trips, prices, enquiries, and settings.

### Step-by-Step Instructions
1. Open your web browser (Chrome, Safari, Firefox, or Edge).
2. Type in the web address followed by `/admin`:  
   *Example: `https://yourdomain.com/admin` (or `http://localhost:3000/admin` when testing locally).*
3. Press **Enter**. You will see the secure **SANCHARI Administrator Login** screen with the gold Shield icon.
4. Enter your administrator email: `sancharitrips2.0@gmail.com`.
5. Enter your secure administrator password.
6. Click the green **"Sign In to Admin Portal"** button.

### What You Should See
The login screen will show a brief loading spinner and immediately take you to the **SANCHARI Admin Dashboard**.

### What to Do if It Doesn't Work
- Check that your Caps Lock key is not accidentally turned on.
- Make sure there are no spaces before or after your email address.
- If you see *"Invalid email or password"*, re-type your password carefully.
- If the screen doesn't respond, check your internet connection and refresh the page.

---

## 5. The Admin Dashboard Overview

When you log in, you are greeted by the **Dashboard**. Here is what is on the screen:

- **Top Stat Cards**:
  - **Total Packages**: Shows how many travel packages are currently published and active (standard is 23).
  - **Active Departures**: Shows how many upcoming weekend batches are open for booking.
  - **New Enquiries**: Shows customer leads received in the last 24 hours.
  - **Total Customers**: Shows registered travelers in your database.
- **Quick Actions Bar**:
  - **"+ Add New Package"**: Shortcut to create a new tour.
  - **"+ Add Departure"**: Shortcut to add a new weekend travel date.
  - **"View Enquiries"**: Jump directly to customer messages.
- **Recent Activity Log**: Shows a timestamped history of who changed what (e.g., *"Admin updated price for Netravati Trek"*).

---

## 6. How to Add a Completely New Travel Package

### What This Does
Creates a new tour package and publishes it on the SANCHARI website for customers to explore and book.

### When to Use It
Whenever you launch a new destination, special seasonal trek, or holiday package.

### Step-by-Step Instructions

#### Step 1: Open the New Package Screen
1. In the left navigation menu, click **"Packages"**.
2. At the top right of the screen, click the green button: **"+ Add New Package"**.

#### Step 2: Fill in the Package Details
You will see the **Package Editor Form**. Fill in each section:

1. **Package Title (Required)**:
   - *What to enter*: The official title of the trip.
   - *Example*: `Kudremukh Peak & Rainforest Expedition`
2. **Category (Required)**:
   - *What to choose*: Select from the dropdown:
     - **One Day Trips** (Day outings from Bangalore)
     - **Spiritual One Day Trips** (Temple visits like Lepakshi, Kotilingeshwara)
     - **Two Day Trips** (Weekend treks like Gokarna, Coorg, Chikmagalur)
     - **Three Day Trips** (Long weekend trips like Dandeli & Dudhsagar)
     - **Sunrise Treks** (Early morning treks like Skandagiri, Nandi Hills)
3. **Duration (Required)**:
   - *Example*: `2 Days / 1 Night` or `1 Day`
4. **Destination / Location (Required)**:
   - *Example*: `Chikmagalur, Karnataka`
5. **Pricing (Required)**:
   - **Selling Price (₹)**: The actual amount the customer pays per person (e.g. `3999`).
   - **Original / Struck-Through Price (₹)**: Enter the comparison price (normally selling price + ₹500, e.g. `4499`). The website will automatically calculate and display the discount percentage badge (e.g. *"11% OFF"*).
6. **Featured Image (Required)**:
   - Click **"Select from Media Library"** or paste the image link (e.g. `/images/destinations/dest-chikmagalur.jpg`).
   - This image appears on the search cards and at the top of the package page.
7. **Short Description**:
   - A 1–2 sentence summary that appears on trip preview cards.
8. **Full Description & Highlights**:
   - Type out what makes this trip special.
   - Add highlights one by one (e.g. *"Summit Mullayanagiri peak"*, *"Campfire under stars"*).
9. **Inclusions & Exclusions**:
   - **Inclusions**: What is covered (e.g. *"Non-AC Sleeper Bus"*, *"Tent Stay"*, *"2 Breakfasts & 1 Dinner"*, *"Certified Guide"*).
   - **Exclusions**: What travelers pay for themselves (e.g. *"Lunch on Day 2"*, *"Personal expenses"*).
10. **Day-by-Day Itinerary**:
    - Click **"+ Add Itinerary Step"**.
    - Enter the Time (e.g. `DAY 1 - 06:30 AM`), Title (e.g. `Arrival & Malnad Breakfast`), and Description.
11. **Pickup Points & Times**:
    - Add each Bangalore boarding location (e.g. `Indiranagar Metro - 10:00 PM`, `Yeshwantpur - 11:15 PM`).
12. **Things to Carry**:
    - List items travelers should pack (e.g. *"Comfortable shoes with good grip"*, *"2L Water bottle"*, *"Raincoat"*).

#### Step 3: Publish the Package
- At the bottom of the form, toggle **"Publish Immediately"** to **YES**.
- Click the green button: **"Save & Publish Package"**.

### What You Should See
A green notification will appear: *"Package created and published successfully!"*  
You can now visit your website and find the new package in its category page and in the search bar.

### What NOT to Do
- ❌ Do **NOT** leave the Selling Price blank.
- ❌ Do **NOT** copy-paste text directly from competitor websites.
- ❌ Do **NOT** upload giant photo files larger than 10 Megabytes (use resized photos for fast loading).

---

## 7. How to Edit an Existing Travel Package

### What This Does
Allows you to update prices, dates, pickup timings, descriptions, or photos on any existing trip.

### Step-by-Step Instructions
1. Click **"Packages"** in the left menu.
2. You will see the list of all 23 packages.
3. Use the search bar or category filters to find the package (e.g., search *"Gokarna"*).
4. On the row of that package, click the blue **"Edit"** button (pencil icon).
5. The Package Editor will open with all current information loaded.
6. Make your changes (for example, change the selling price from `₹3,999` to `₹4,199`).
7. Click the green button at the bottom: **"Save Changes"**.

### What Success Looks Like
A green confirmation toast appears: *"Package updated successfully!"*  
The public website updates immediately.

### What to Do if You Made a Mistake
- If you made a typing mistake, simply edit the package again, fix the typo, and click **"Save Changes"**.
- If you accidentally unpublished the package, open it, toggle **"Published"** back to **YES**, and click Save.

---

## 8. Understanding Package Pricing

SANCHARI uses a clear, honest pricing formula:

1. **Selling Price**: The real amount a traveler pays.
2. **Original Price (Struck Price)**: Displayed with a line through it (e.g. ~~₹4,499~~) to show value.
3. **The ₹500 Standard Rule**: Across all standard packages, the original price is set **₹500 higher** than the selling price.
4. **Discount Badge**: The website automatically calculates and displays the badge (e.g. `11% OFF` or `28% OFF`).
5. **Inclusive of Taxes**: Every page prominently informs the customer that all prices are **inclusive of all taxes with no hidden charges**.

### Special Pricing Notes
- **Hogenakkal Falls Trip**:
  - Base Tour Price: **₹1,199**
  - Display Struck Price: **₹1,699**
  - Optional Coracle Boat Ride: **₹500** (clearly itemized).
- **Sunrise Treks**:
  - Standard Sunrise Trek Price: **₹1,199** (Nandi Hills is ₹1,299).
  - Note for small groups: Standard price applies for batches of 10 or more members; smaller groups may have customized pricing.

---

## 9. Publishing, Drafts, Archiving & Restoring from Trash

The Admin Panel gives you complete control over whether a trip is visible to the public:

| Action | What It Means | Is It Visible on Public Website? | How to Do It |
| :--- | :--- | :--- | :--- |
| **Save as Draft** | Package is saved in Admin for you to work on later. | ❌ No | In editor, toggle "Published" to OFF, then click Save. |
| **Publish** | Package goes live for all customers. | ✅ Yes | In editor, toggle "Published" to ON, then click Save. |
| **Unpublish** | Temporarily hides the package without deleting it. | ❌ No | On Packages list, click the toggle switch under "Status" to Inactive. |
| **Archive** | Hides an old or out-of-season trip (e.g. Monsoon treks in summer). | ❌ No | On Packages list, click the three dots `...` and click "Archive". |
| **Move to Trash** | Safely deletes the package, but keeps a copy in the Trash Bin. | ❌ No | Click the red Trash icon on the package row. |
| **Restore from Trash** | Recovers a deleted package back to your list. | ✅ Restored to Admin | Go to **Trash Bin** (`/admin/trash`), find the item, and click **"Restore"**. |

---

## 10. Managing Weekend Departures & Seat Availability

### What This Does
Controls the specific dates (e.g. upcoming Friday nights or Saturday mornings) shown on the public calendar, along with how many seats are left.

### Step-by-Step Instructions
1. In the left menu, click **"Departures"**.
2. You will see all scheduled upcoming batches with their dates, trip names, and seat status.
3. **To add a new departure date**:
   - Click **"+ Add Departure"**.
   - Select the **Package** from the dropdown (e.g. *Gokarna Beach Trek*).
   - Select the **Start Date** (e.g. *Friday, 18 September 2026*).
   - Select the **End Date** (e.g. *Sunday, 20 September 2026*).
   - Enter **Total Seats** (default is 20).
   - Enter **Available Seats** (e.g. 15).
   - Select Status: **Scheduled**, **Filling Fast**, or **Sold Out**.
   - Click **"Save Departure"**.
4. **When seats are filling up**:
   - Open Departures, find the batch, and change the status dropdown to **"Filling Fast"** or **"Sold Out"**.
   - This immediately shows a live urgency badge on the public website.

---

## 11. Managing Customer Enquiries & WhatsApp Leads

### What This Does
When a traveler fills out the *"Quick Trip Enquiry"* form on any package page, their details arrive instantly in your **Enquiries** dashboard.

### How to Work with Enquiries
1. In the left menu, click **"Enquiries"**.
2. Every enquiry shows:
   - Customer Name
   - Phone Number
   - Email Address
   - Desired Trip
   - Preferred Travel Date & Number of Travelers
   - Special Notes / Questions
3. **To contact the customer immediately**:
   - Click the green **"WhatsApp"** button on their row. This opens WhatsApp Web or your phone's WhatsApp with a pre-filled greeting message ready to send!
   - Or click the phone number to call them directly.
4. **Update the Enquiry Status**:
   - Change from **"New"** → **"Contacted"** after your first call/message.
   - Change to **"Booked"** when they confirm their trip!
   - Change to **"Closed"** if they decided not to travel.

---

## 12. Customer Directory / CRM

### What This Does
Stores your customer contact list so you can view repeat travelers, see their past trips, and keep private operational notes.

### How to Use the CRM
1. In the left menu, click **"Customers"**.
2. You will see a list of all registered travelers.
3. You can search by customer name, email, or phone number.
4. Click on any customer to view their past trip enquiries, bookings, and contact history.
5. You can add internal notes (e.g. *"Prefers vegetarian food"* or *"Travels with family"*).

---

## 13. Editing the Homepage

### What This Does
Allows you to change the promotional banner at the top of the website, change the hero headline text, or turn specific homepage sections on or off.

### How to Change the Promotional Banner
1. In the left menu, click **"Banners"**.
2. You will see the active promotional banner (e.g. *"Western Ghats Monsoon Treks"*).
3. Click **"Edit"**.
4. Change the **Title** (e.g. *"Hampi & Badami Heritage Weekend"*).
5. Change the **Subtitle** (e.g. *"Explore the stone chariot and ancient ruins this weekend."*).
6. Change the **Button Text** (e.g. *"Book Now"*).
7. Change the **Link URL** (e.g. `/two-day-trips/hampi-tour-package`).
8. Click **"Save Banner"**. The top announcement bar on your website updates immediately!

### How to Adjust Homepage Sections
1. In the left menu, click **"Homepage CMS"**.
2. You will see the list of sections in order:
   - 1. Cinematic Hero Video
   - 2. Trip Search & Date Selector
   - 3. Category Cards (One-Day, Two-Day, Sunrise)
   - 4. Upcoming Confirmed Departures
   - 5. Promotional Callout Banner
3. You can toggle any section **ON** or **OFF**.
4. Click **"Save Homepage Layout"**.

---

## 14. Media Library

### What This Does
Stores all the photos used across your website.

### How to Upload a New Photo
1. In the left menu, click **"Media"**.
2. Click the green **"Upload Media"** button.
3. Select the photo from your computer or phone.
4. Once uploaded, the photo appears in your gallery.
5. Click **"Copy Link"** on the photo to copy its URL, which you can paste directly into any package editor!

### Photo Guidelines
- **Supported Formats**: JPEG (`.jpg`, `.jpeg`), PNG (`.png`), WebP (`.webp`).
- **Recommended Photo Shape**: Landscape (horizontal) photos look best for trips and hero banners (around 1200x800 pixels).
- **File Size**: Keep photos under **2 Megabytes** for fast website loading on mobile phones.

---

## 15. Website Settings

### What This Does
Controls your company contact information, WhatsApp link, and social media handles across the entire website (header, footer, and contact page).

### How to Update Settings
1. In the left menu, click **"Settings"**.
2. Update any of the following:
   - **WhatsApp Number**: e.g. `+91 96112 59090`
   - **Customer Care Phone**: e.g. `+91 96112 59090`
   - **Official Email**: e.g. `sancharitrips2.0@gmail.com`
   - **Instagram Link**: e.g. `https://instagram.com/sancharitrips`
   - **Office Address / Bengaluru Location**
3. Click the green button: **"Save All Settings"**.
4. The entire website updates automatically with your new contact details!

---

## 16. Customer Accounts & Login Flow

Customers have their own lightweight account system:
- **Sign Up**: Travelers can create an account using their Name, Email, Phone, and Password.
- **Login**: They can log in to view their saved Wishlist, Cart, and previous bookings.
- **Admin Alert**: Whenever a new traveler signs up, the website automatically sends an email notification to **`sancharitrips2.0@gmail.com`** alerting you of the new customer registration!
- **Password Reset**: If a customer forgets their password, they can click *"Forgot Password"* on the login page to receive a reset link.

---

## 🏁 Summary: Your Daily Business Routine

As a tour operator, your daily routine in SANCHARI is simple:

1. **Morning**: Log into `/admin` → Check **Enquiries** → Click **WhatsApp** to chat with new leads.
2. **Mid-Week**: Check **Departures** → Update seat counts or mark batches as *"Filling Fast"*.
3. **Seasonal**: Go to **Banners** → Update the top notice bar with this weekend's featured trip.
4. **Anytime**: If you need help, open [`docs/TROUBLESHOOTING.md`](./TROUBLESHOOTING.md) or contact your technical support lead.
