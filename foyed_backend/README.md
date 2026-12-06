# FoyedProperty International Real Estate - Backend Architecture & Admin Portal

Enterprise Django 6.x REST Backend, Role-Based Access Control (RBAC), and Luxury Admin Panel powering the **FoyedProperty** platform.

---

## 🏛️ ১. ব্যাকএন্ড সিস্টেম ওভারভিউ (Backend Architecture)

### ১. Authentication & Role-Based Access Control (RBAC)
* **Roles:**
  * **Super Admin:** সম্পূর্ণ সিস্টেম, ইউজার ম্যানেজমেন্ট ও কনফিগারেশন নিয়ন্ত্রণ।
  * **Moderator:** ইউজার ও ব্রোকারদের সাবমিট করা প্রপার্টি এবং পেশাদারদের লাইসেন্স অডিট ও অ্যাপ্রুভাল।
  * **Specialist / Agent:** প্রপার্টি লিস্টিং সাবমিশন এবং অ্যাসাইন করা ট্যুর ও ক্লায়েন্ট লিড পরিচালনা।
  * **Buyer / User:** প্রাইভেট প্রপার্টি ট্যুর বুকিং, কনসালটেন্সি অ্যাপয়েন্টমেন্ট এবং সার্চ অ্যালার্ট।
* **Security & Session Management:**
  * সেশন ও টোকেন-বেসড অথেনটিকেশন।
  * পাসওয়ার্ড হ্যাশিং (PBKDF2/SHA256)।
  * এন্ডপয়েন্টস: `POST /api/auth/register/`, `POST /api/auth/login/`, `GET /api/auth/me/`, `POST /api/auth/logout/`।

---

### ২. Property & Listing Engine
* **প্রপার্টি ক্যাটাগরি ও ধরন:** For Sale (`buy`), Luxury Rentals (`rent`), Commercial Lease (`lease`), Penthouses, Villas, Plots, Offices।
* **স্পেসিফিকেশন ও ফিন্যান্সিয়াল ডেটা:** বেডরুম, বাথরুম, স্কয়ার ফিট, পার্কিং স্পেস, নির্মাণের বছর (`year_built`), ফার্নিশিং, মাসিক HOA ফি (`hoa_monthly`), বার্ষিক প্রপার্টি ট্যাক্স (`property_tax_annual`)।
* **মিডিয়া ও ভার্চুয়াল ট্যুর:** গ্যালারি ইমেজ স্লাইডার (`gallery_images`), HD ভিডিও লিংক (`video_url`), এবং 3D Matterport এমবেড URL (`virtual_tour_url`)।
* **ভেরিফিকেশন ব্যাজ সিস্টেম:**
  * `✓ VERIFIED PROPERTY` (মৌজা ও সাব-রেজিস্ট্রি দলিল যাচাইকৃত)।
  * `★ EXCLUSIVE TROPHY` (প্রিমিয়াম ফ্ল্যাগশিপ এস্টেট ও পেন্টহাউস)।
  * `🔥 HOT INVESTMENT`।

---

### ৩. Consultancy & Tour Booking System
* **Property Showing & Tour Inquiries:**
  * ক্লায়েন্টদের পাঠানো Private Showing (In-Person Tour / Live Video Tour) বুকিং সংরক্ষণ।
  * কাস্টমারের নাম, ফোন, ইমেইল, পছন্দের তারিখ, সময় এবং **সিলেক্ট করা প্রপার্টির নাম, মূল্য ও লোকেশন** ডাটাবেসে লিংক।
  * স্ট্যাটাস ট্র্যাকিং: `Pending Review`, `Confirmed / Scheduled`, `Completed`, `Cancelled`।
  * এজেন্ট অ্যাসাইনমেন্ট ও ক্লায়েন্ট কনফার্মেশন।
* **Professional Advisory Tracks:**
  * ৬টি ডেডিকেটেড ট্র্যাক (Land, Plot, Flat, House, Valuation, Legal Title Deeds)।
  * স্ট্যাটাস ট্র্যাকিং ও কনসালট্যান্ট অ্যাসাইনমেন্ট।

---

### ৪. Professional Network Directory
* কনভেয়েন্সিং লয়ার, সার্টিফাইড আর্কিটেক্ট, স্ট্রাকচারাল ইঞ্জিনিয়ার এবং ক্যাপিটাল অ্যাডভাইজারদের প্রোফাইল।
* লাইসেন্স নম্বর (Bar Council, IAB, IEB), অভিজ্ঞতা, রেটিং (যেমন: 4.9★), রিভিউ সংখ্যা এবং স্পেশালটি ব্যাজ।
* ক্রেডেনশিয়াল ভেরিফিকেশন অডিট কিউ (`ProfessionalApplication`)।

---

## 🏛️ ২. অ্যাডমিন প্যানেল মডিউলসমূহ (Admin Panel Architecture)

সাইটের ফুটারে থাকা অফিসিয়াল লিংক অনুযায়ী Jazzmin Luxury Dark/Gold প্যানেলে ৫টি প্রধান মডিউল সাজানো হয়েছে:

| মডিউল নাম | অ্যাডমিন URL | মূল কাজ ও ফিচারসমূহ |
| :--- | :--- | :--- |
| **Dashboard Overview** | `/admin/` (বা `/api/dashboard/stats/`) | মোট লিস্টেড প্রপার্টি, পেন্ডিং ভেরিফিকেশন, আজকের অ্যাপয়েন্টমেন্ট রিকোয়েস্ট এবং প্রকাশিত আর্টিকেলের সামারি স্ট্যাটিস্টিকস। |
| **Listing Moderation Portal** | `/admin/listings/property/?status__exact=pending` | নতুন প্রপার্টি রিভিউ করা, দলিল ও ডিড রেফারেন্স যাচাই করে `✓ VERIFIED PROPERTY` বা `★ EXCLUSIVE TROPHY` ব্যাজ দেওয়া অথবা রিজেক্ট করা। |
| **Admin Appointments Portal** | `/admin/listings/propertyinquiry/` & `/admin/consultancy/consultationrequest/` | প্রপার্টি ট্যুর (In-Person/Video) ও কনসালটেন্সি রিকোয়েস্ট দেখা, এজেন্ট অ্যাসাইন করা এবং ক্লায়েন্টকে কনফার্মেশন পাঠানো। |
| **Credential Verification Audit** | `/admin/professionals/professionalapplication/` | লয়ার, আর্কিটেক্ট ও ইঞ্জিনিয়ারদের লাইসেন্স অডিট করে ১-ক্লিকে ডিরেক্টরিতে প্রোফাইল তৈরি ও অ্যাপ্রুভ করা (`approve_and_enroll`)। |
| **User & Specialist Management** | `/admin/listings/userprofile/` | ইউজারদের রোল (Admin, Moderator, Agent, Buyer), এজেন্টের রেটিং ও পারমিশন নিয়ন্ত্রণ করা। |

---

## 📰 ৩. আর্টিকেল ও নলেজ সেন্টার সিস্টেম (Mini CMS)

### Editorial Publishing Desk (Admin Side)
* **মডেল:** [knowledge/models.py](file:///d:/FoyedProperty/foyed_backend/knowledge/models.py) -> `Article`।
* **ক্যাটাগরি:** Legal & Title Deeds, Market Trends, Buyer's Guide, Property Valuation, Land Records (CS/RS/SA/BS), Property Law, Registration।
* **Publishing Workflow:** `Draft (Work in Progress)`, `Published & Live`, `Scheduled Publication`।
* **Metadata & Tags:** মেটাডাটা, ট্যাগস অ্যারে, কভার ইমেজ, লেখকের নাম, পদবী ও অ্যাভাটার।

### Knowledge Center Hub (Frontend & API)
* **SEO Slug & Search:** ক্যাটাগরি ফিল্টারিং ও ফ্রি-টেক্সট সার্চ API (`GET /api/articles/`)।
* **Auto Read-Time:** আর্টিকেল বডির ওয়ার্ড কাউন্টের ওপর ভিত্তি করে স্বয়ংক্রিয়ভাবে রিডিং টাইম ক্যালকুলেট হয় (যেমন: `8 min read`)।
* **Related Articles:** প্রতিটি আর্টিকেলের ডিটেইলসে একই ক্যাটাগরির ৩টি রিলেটেড আর্টিকেল রিকমেন্ডেশন লজিক অন্তর্ভুক্ত।

---

## 🚀 Quick Run Guide

```powershell
cd d:\FoyedProperty\foyed_backend
python manage.py runserver
```

* **অ্যাডমিন ড্যাশবোর্ড:** [http://127.0.0.1:8000/admin/](http://127.0.0.1:8000/admin/) (`admin` / `admin123`)
* **API ডিরেক্টরি:** [http://127.0.0.1:8000/api/](http://127.0.0.1:8000/api/)
* **ড্যাশবোর্ড মেট্রিক্স:** [http://127.0.0.1:8000/api/dashboard/stats/](http://127.0.0.1:8000/api/dashboard/stats/)
