# 🚨 SANCHARI — Troubleshooting Guide & Technical Glossary

> **Quick Diagnostic Decision Trees, Safe Fixes & Plain-English Glossary**  
> **Platform**: SANCHARI — *"Count Memories, Not Years"*  

---

## 🧭 Troubleshooting Decision Trees

---

### 1. "The Website is Not Opening"
- **Symptom**: Browser shows a blank screen, *"This site can't be reached"*, or a 500 error.
- **Check**:
  1. Try opening another website (like google.com) to confirm your internet is working.
  2. Try opening the website on your phone using mobile 4G/5G data instead of Wi-Fi.
  3. Check the hosting provider status dashboard (e.g. [Vercel Status](https://www.vercel-status.com)).
- **Likely Cause**: Internet outage, expired domain registration, or an unhandled server crash.
- **Safe Fix**: Wait 2 minutes and do a hard browser refresh (`Ctrl+Shift+R` on Windows, `Cmd+Shift+R` on Mac).
- **When to Contact Developer**: If the error persists for more than 5 minutes on both Wi-Fi and mobile data.
- **What NOT to Do**: ❌ Do not attempt to change domain DNS records in a panic.

---

### 2. "Admin Login Doesn't Work"
- **Symptom**: You enter your email and password at `/admin/login`, but receive *"Invalid email or password"* or the page reloads.
- **Check**:
  1. Verify Caps Lock is OFF.
  2. Verify your email is typed as `sancharitrips2.0@gmail.com` with no extra spaces.
  3. Check if your browser is blocking cookies (Admin authentication requires cookies to stay logged in).
- **Likely Cause**: Typo in password or browser privacy extension blocking session cookies.
- **Safe Fix**: Open an **Incognito / Private Window** and attempt login again.
- **When to Contact Developer**: If login fails in an Incognito window after re-entering the correct password.
- **What NOT to Do**: ❌ Do not enter random passwords multiple times in a row.

---

### 3. "A Package Isn't Visible on the Public Site"
- **Symptom**: You created a trip in the Admin Panel, but customers cannot find it in categories or search.
- **Check**:
  1. Log into `/admin` and click **"Packages"**.
  2. Locate the package in the list.
  3. Look at the **Status** column. Is the toggle switch set to **Active / Published**?
- **Likely Cause**: The package was saved as a **Draft** or toggled to **Inactive**.
- **Safe Fix**: Click the toggle switch on that package to turn it **Active**. Refresh your website.
- **When to Contact Developer**: If the package is marked active in Admin but still missing from the public site.
- **What NOT to Do**: ❌ Do not create a duplicate copy of the package without checking the status first.

---

### 4. "A Package Price Looks Wrong"
- **Symptom**: A trip shows the wrong selling price or struck price on the website.
- **Check**:
  1. Open `/admin` → **Packages** → Click **Edit** (pencil icon) on the package.
  2. Check the **Selling Price** field (e.g. `3999`).
  3. Check the **Original / Struck Price** field (should be selling price + ₹500, e.g. `4499`).
- **Likely Cause**: A typo occurred when entering the price in the package editor form.
- **Safe Fix**: Correct the numbers in the form and click the green **"Save Changes"** button at the bottom.
- **What NOT to Do**: ❌ Do not enter currency symbols (like `₹` or `,`) in the price number fields—enter digits only.

---

### 5. "An Image Isn't Showing / Broken Image Icon"
- **Symptom**: A trip card or hero section displays a blank square or broken image icon.
- **Check**:
  1. Open `/admin` → **Media**. Check if the photo is visible in your Media Library.
  2. Open the package editor and check the image link.
- **Likely Cause**: The image file was moved, deleted from the server, or the URL has a typo.
- **Safe Fix**: Click **"Select Image"** in the package editor, choose the photo from your Media Library, and click Save.
- **What NOT to Do**: ❌ Do not upload ultra-large raw camera files (over 10MB) without resizing.

---

### 6. "Email Notification Isn't Arriving"
- **Symptom**: A customer submits an enquiry or signs up, but no email arrives in `sancharitrips2.0@gmail.com`.
- **Check**:
  1. Check your **Spam / Junk** folder in Gmail.
  2. Search Gmail for *"SANCHARI Admin Alert"*.
  3. Check if your Resend API key is configured in hosting settings.
- **Likely Cause**: Email was filtered into Gmail Spam or Resend account reached monthly quota.
- **Safe Fix**: If in Spam, click *"Not Spam"* to train Gmail. Verify lead details directly in `/admin/enquiries`.
- **When to Contact Developer**: If emails stop arriving entirely for all new signups.

---

### 7. "WhatsApp Button Opens the Wrong Number"
- **Symptom**: When clicking *"Book Now via WhatsApp"*, WhatsApp opens with a different phone number.
- **Check**:
  1. Open `/admin` → **Settings**.
  2. Look at the **WhatsApp Number** field.
- **Likely Cause**: The number was edited with incorrect country code or missing digits.
- **Safe Fix**: Enter `+91 96112 59090` (with Indian country code `+91`) and click **"Save All Settings"**.

---

### 8. "An Enquiry Isn't Appearing in Admin"
- **Symptom**: A customer says they submitted a form, but nothing appears in `/admin/enquiries`.
- **Check**:
  1. Refresh the `/admin/enquiries` page.
  2. Check if the status filter is set to *"All"* rather than only *"New"*.
- **Likely Cause**: The customer closed the browser window before pressing the submit button.
- **Safe Fix**: Ask the traveler to send a quick WhatsApp message directly to `+91 96112 59090`.

---

### 9. "Client Accidentally Deleted a Package"
- **Symptom**: A tour package was accidentally clicked and removed from the list.
- **Check**:
  1. In the Admin Panel, click **"Trash Bin"** (`/admin/trash`) at the bottom of the left menu.
  2. Find the deleted package in the list.
- **Safe Fix**: Click the green **"Restore"** button. The package will be restored to your list!
- **What NOT to Do**: ❌ Do not click *"Permanently Delete"* or *"Empty Trash"* if you want to keep the package.

---

## 📖 Plain-English Technical Glossary

40 common web and travel technology terms explained in plain, intuitive language:

1. **Website**: The collection of web pages travelers view on their phone or laptop.
2. **Frontend**: The visible part of the website (buttons, photos, text, animations).
3. **Backend**: The invisible engine behind the website that saves data, sends emails, and processes bookings.
4. **Database**: A secure electronic filing cabinet that stores your packages, customer info, and enquiries.
5. **Server**: A powerful computer running 24/7 in a cloud data center that serves your website to visitors.
6. **Hosting**: The cloud service (like Vercel) that rents server space to keep your website live online.
7. **Domain Name**: Your official website address (e.g. `sanchari.in`).
8. **DNS (Domain Name System)**: The phonebook of the internet that points your domain to your hosting server.
9. **SSL / HTTPS (Padlock)**: The green security padlock in the browser address bar that encrypts traveler data.
10. **API (Application Programming Interface)**: A messenger that lets the website talk securely to the database.
11. **Git**: A software time machine that records every change made to website code so nothing is ever lost.
12. **GitHub**: A secure cloud platform where the master copy of your website's code is stored.
13. **Repository ("Repo")**: The main project folder on GitHub containing all project files.
14. **Commit**: A saved checkpoint in code history with an explanation of what was changed.
15. **Push**: Uploading saved code checkpoints from a developer's computer to GitHub.
16. **Deploy**: The automatic process of taking code from GitHub, building it, and publishing it live.
17. **Environment Variable**: A private setting (like a secret password or API key) stored safely on the server.
18. **API Key**: A special secret password used by one software service to verify another service.
19. **Secret**: Any sensitive credential that should never be shown to the public or committed to GitHub.
20. **Authentication**: Proving who you are (e.g. typing your email and password to log in).
21. **Authorization**: Determining what you are allowed to do (e.g. normal traveler vs. admin owner).
22. **RBAC (Role-Based Access Control)**: Restricting admin features so only verified administrators can view them.
23. **CMS (Content Management System)**: The admin panel that lets non-technical users edit text and photos.
24. **CRM (Customer Relationship Management)**: The directory in Admin where traveler contact details are saved.
25. **CDN (Content Delivery Network)**: A worldwide network of fast servers that deliver photos quickly to users.
26. **Cache**: A temporary high-speed memory that stores recently loaded pages so they load instantly next time.
27. **Migration**: A safe, structured script that updates database tables without deleting existing data.
28. **Prisma**: The bridge software that lets Next.js read and write data to PostgreSQL securely.
29. **Supabase**: The secure cloud platform that hosts your PostgreSQL database and customer authentication.
30. **Resend**: The cloud email delivery service used to dispatch confirmation emails and admin alerts.
31. **OAuth**: The technology that allows travelers to click *"Sign In with Google"* securely.
32. **Webhook**: An instant notification sent from one service (like Razorpay) to your server when payment succeeds.
33. **Production**: The live website that real customers visit and use.
34. **Localhost**: A private testing version of the website running solely on a developer's computer.
35. **CLS (Cumulative Layout Shift)**: A Google speed metric measuring whether items jump around when a page loads.
36. **SSR (Server-Side Rendering)**: Creating the web page on the server before sending it to the phone for instant loading.
37. **RSC (React Server Components)**: Modern React technology that runs code on the server to keep user phones fast.
38. **Responsive Design**: Making sure a website looks beautiful on all screens (phones, tablets, laptops, desktops).
39. **Viewports**: The exact screen size of a device measured in pixels (e.g. 393px for Pixel 5, 1920px for Desktop).
40. **Soft Delete**: Moving an item to the Trash Bin where it can be recovered, rather than permanently destroying it.
