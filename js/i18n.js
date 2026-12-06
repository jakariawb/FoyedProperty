/**
 * FoyedProperty Luxury Bilingual Engine (English & Bengali - EN / BN)
 * Real-time instant language toggle with state persistence across entire website.
 */
(function(window) {
  'use strict';

  const STORAGE_KEY = 'fp_language';

  // Comprehensive Real Estate Dictionary: English -> Bengali
  const DICTIONARY = {
    // 1. Navigation & Brand
    "Marketplace": "মার্কেটপ্লেস",
    "Consultancy": "পরামর্শ সেবা",
    "Specialists": "বিশেষজ্ঞ টিম",
    "Knowledge Center": "নলেজ সেন্টার",
    "Sign In / Register": "লগইন / সাইন আপ",
    "Sign In": "লগইন",
    "Sign Out": "লগআউট",
    "My Account": "আমার অ্যাকাউন্ট",
    "List Property": "প্রোপার্টি পোস্ট করুন",
    "Curated & Portfolios": "নির্বাচিত প্রোপার্টি সমূহ",
    "Buy All Properties": "সকল প্রোপার্টি কিনুন",
    "Featured Properties": "সেরা আকর্ষণীয় প্রোপার্টি",
    "Newly Listed Properties": "নতুন তালিকাভুক্ত প্রোপার্টি",
    "Luxury Rentals": "লাক্সারি ভাড়া",
    "Commercial Lease": "বাণিজ্যিক লিজ",
    "Map Search": "মানচিত্রে অনুসন্ধান",
    "Saved Properties": "সংরক্ষিত প্রোপার্টি",
    "Saved Searches & Matrix": "সংরক্ষিত প্রোপার্টি ও সার্চ",
    "Listing Moderation Portal": "লিস্টিং মডারেশন পোর্টাল",
    "Editorial Publishing Desk": "এডিটরিয়াল পাবলিশিং ডেস্ক",
    "Title Deeds & Due Diligence": "দলিল যাচাই ও ডিউ ডিলিজেন্স",
    "Knowledge Center Hub": "নলেজ সেন্টার হাব",
    "Credential Verification Audit": "সার্টিফিকেশন ও অডিট পোর্টাল",
    "Admin Appointments Portal": "অ্যাডমিন অ্যাপয়েন্টমেন্ট পোর্টাল",
    "Directory of Specialists": "বিশেষজ্ঞদের ডিরেক্টরি",
    "Find a Specialist": "বিশেষজ্ঞ খুঁজুন",
    "Join as a Professional": "বিশেষজ্ঞ হিসেবে যুক্ত হন",
    "Professional Verification": "পেশাদার ভেরিফিকেশন",
    "Join the Network": "নেটওয়ার্কে যুক্ত হন",
    "Conveyancing Lawyers": "দলিল ও রেজিস্ট্রি আইনজীবী",
    "Chartered Architects": "অনুমোদিত স্থপতি",
    "Civil Engineers & Surveyors": "সিভিল ইঞ্জিনিয়ার ও সার্ভেয়ার",
    "Land & Plots": "জমি ও প্লট",
    "Buy Land & Plots": "জমি ও প্লট কিনুন",
    "Flats & Apartments": "ফ্ল্যাট ও অ্যাপার্টমেন্ট",
    "Buy Flats & Apartments": "ফ্ল্যাট ও অ্যাপার্টমেন্ট কিনুন",
    "Residential Flats": "আবাসিক ফ্ল্যাট",
    "Ready Luxury Apartments": "প্রস্তুত লাক্সারি ফ্ল্যাট",
    "Under-Construction (Off-Plan)": "নির্মাণাধীন অ্যাপার্টমেন্ট (অফ-প্ল্যান)",
    "Penthouse Residences": "পেন্টহাউস রেসিডেন্স",
    "Duplex & Triplex Homes": "ডুপ্লেক্স ও ট্রিপ্লেক্স বাড়ি",
    "Studio Apartments": "স্টুডিও অ্যাপার্টমেন্ট",
    "Houses & Duplexes": "বাড়ি ও ডুপ্লেক্স",
    "Buy Houses & Duplexes": "বাড়ি ও ডুপ্লেক্স কিনুন",
    "Houses & Estates": "বাড়ি ও এস্টেট",
    "Independent Luxury Villas": "স্বতন্ত্র লাক্সারি ভিলা",
    "Bangalows & Mansions": "বাংলো ও ম্যানশন",
    "Commercial Buildings & Offices": "বাণিজ্যিক ভবন ও অফিস",
    "Buy Commercial Buildings & Offices": "বাণিজ্যিক ভবন ও অফিস কিনুন",
    "Commercial & Offices": "বাণিজ্যিক ও অফিস",
    "Warehouses & Industrial": "গুদাম ও শিল্প প্লট",
    "Buy Warehouses & Industrial": "গুদাম ও শিল্প প্লট কিনুন",
    "Development Projects": "ডেভেলপমেন্ট প্রজেক্ট",
    "Penthouses": "পেন্টহাউস",
    "Private Estates & Villas": "প্রাইভেট এস্টেট ও ভিলা",
    "Properties For Sale": "বিক্রয়ের জন্য প্রোপার্টি",
    "Prime Marketplace": "প্রাইম মার্কেটপ্লেস",

    // 2. Consultancy Sub-Navigation & Section 3 Filter
    "LIVE NAVIGATION": "লাইভ নেভিগেশন",
    "15 ADVISORY TRACKS": "১৫টি পরামর্শ সেবা",
    "Overview": "সারসংক্ষেপ",
    "About Us": "আমাদের সম্পর্কে",
    "All Services": "সকল সেবাসমূহ",
    "Land Buying": "জমি ক্রয় পরামর্শ",
    "Land Selling": "জমি বিক্রয় পরামর্শ",
    "Flat Buying/Selling": "ফ্ল্যাট ক্রয়/বিক্রয়",
    "House Buying/Selling": "বাড়ি ক্রয়/বিক্রয়",
    "Deed Vetting": "দলিল অডিট",
    "Investment & ROI": "বিনিয়োগ ও লাভজনকতা",
    "How It Works": "কার্যপদ্ধতি",
    "Why Us": "কেন আমরা",
    "Expert Team": "বিশেষজ্ঞ টিম",
    "FAQ": "সাধারণ প্রশ্নোত্তর",
    "Book Session": "সেশন বুক করুন",
    "Contact": "যোগাযোগ",
    "TRACKS": "ট্র্যাকসমূহ",
    "All Practice Tracks (6)": "সকল পরামর্শ ট্র্যাক (৬)",
    "Apartments & Flats": "ফ্ল্যাট ও অ্যাপার্টমেন্ট",
    "Houses & Villas": "বাড়ি ও ভিলা",
    "Document Verification": "দলিলপত্র যাচাই",
    "Investment & Valuation": "বিনিয়োগ ও মূল্যায়ন",
    "Comprehensive Real Estate Advisory Practices": "সম্পূর্ণ রিয়েল এস্টেট আইনি ও কারিগরি পরামর্শ সেবা",
    "Independent forensic due diligence, structural auditing, and valuation advisory across land, residential, and commercial asset classes.": "জমি, ফ্ল্যাট, বাড়ি ও বাণিজ্যিক সম্পত্তির জন্য শতভাগ নিরপেক্ষ দলিল যাচাই, কাঠামোগত অডিট এবং সার্টিফাইড ভ্যালুয়েশন সেবা।",
    "Our Senior Advisory Counsel & Engineers": "আমাদের সিনিয়র উপদেষ্টা আইনজীবী ও প্রকৌশলীগণ",
    "Accredited Counsel": "অনুমোদিত উপদেষ্টা প্যানেল",
    "Book Session →": "সেশন বুক করুন →",
    "Book Consultation →": "পরামর্শ বুক করুন →",
    "Book Consultation": "পরামর্শ বুক করুন",
    "Profile": "প্রোফাইল",
    "View Credentials": "তথ্য দেখুন",
    "View Full Credentials": "পূর্ণাঙ্গ তথ্য দেখুন",

    // 3. Consultation Form (Section 14)
    "Consultation Request Form": "পরামর্শের জন্য আবেদন ফরম",
    "Consultation": "পরামর্শ",
    "Request Form": "আবেদন ফরম",
    "Accredited Advisory Intake": "অনুমোদিত পরামর্শ সেবা",
    "Specify your property advisory needs. Our administration team will review your requirements, assign an accredited specialist, and arrange a confirmed appointment.": "আপনার প্রোপার্টি সংক্রান্ত প্রয়োজনীয়তা উল্লেখ করুন। আমাদের টিম আবেদন পর্যালোচনা করে অভিজ্ঞ বিশেষজ্ঞের সাথে আপনার সেশনের সময় নিশ্চিত করবে।",
    "Select Preferred Consultation Mode": "পরামর্শ নেওয়ার মাধ্যম নির্বাচন করুন",
    "Virtual Video Call": "ভিডিও কল",
    "Google Meet / Zoom": "গুগল মিট / জুম ভিডিও",
    "In-Person Boardroom": "সরাসরি মিটিং (হেড অফিস)",
    "Dubai / NY / London HQ": "হেড অফিস কনফারেন্স রুম",
    "On-Site Property Visit": "জমিতে সরাসরি পরিদর্শন",
    "Field inspection by engineer": "প্রকৌশলী দ্বারা সরাসরি পরিদর্শন",
    "Advisory Service Track": "পরামর্শের বিষয়",
    "Preferred Advisory Specialist / Counsel (Optional)": "পছন্দের বিশেষজ্ঞ / আইনজীবী (ঐচ্ছিক)",
    "-- Choose Required Service --": "-- প্রয়োজনীয় সেবা নির্বাচন করুন --",
    "-- Any Available Senior Counsel (Assigned by Admin) --": "-- অভিজ্ঞ বিশেষজ্ঞ (অ্যাডমিন কর্তৃক নির্ধারিত) --",
    "Land Buying Advisory & Boundary Audit": "জমি ক্রয় পরামর্শ ও সীমানা অডিট",
    "Land Selling & Title Consolidation": "জমি বিক্রয় ও স্বত্ব একত্রীকরণ",
    "Flat Buying & Selling Due Diligence": "ফ্ল্যাট ক্রয়-বিক্রয় আইনি ও নকশা যাচাই",
    "House Buying & Selling Diagnostics": "বাড়ি ক্রয়-বিক্রয় ও কাঠামোগত ডায়াগনস্টিক",
    "Property Document Verification (30-Yr Deed Chain)": "৩০ বছরের দলিলপত্র ও খতিয়ান যাচাই",
    "Property Investment & Capital Advisory": "প্রোপার্টি বিনিয়োগ ও লাভজনকতা পরামর্শ",
    "Target Property Estimated Value ($ USD / BDT)": "প্রোপার্টির আনুমানিক মূল্য ($ USD / BDT)",
    "Target Property Estimated Value ($ USD)": "প্রোপার্টির আনুমানিক মূল্য ($ USD)",
    "Preferred Appointment Date": "সুবিধাজনক তারিখ",
    "Preferred Time Window": "সুবিধাজনক সময়",
    "Afternoon (13:00 - 16:00)": "দুপুর (১৩:০০ - ১৬:০০)",
    "Morning (09:00 - 12:00)": "সকাল (০৯:০০ - ১২:০০)",
    "Evening (17:00 - 20:00)": "সন্ধ্যা (১৭:০০ - ২০:০০)",
    "Night Executive (19:00 - 21:00)": "রাত (১৯:০০ - ২১:০০)",
    "Specific Questions, Deed References or Advisory Scope": "নির্দিষ্ট প্রশ্ন, দলিলের বিবরণ বা বিষয়ের সারসংক্ষেপ",
    "Submit Consultation Request": "পরামর্শের আবেদন জমা দিন",
    "Submit Consultation Request →": "পরামর্শের আবেদন জমা দিন →",
    "Full Name": "সম্পূর্ণ নাম",
    "Phone / WhatsApp": "ফোন / হোয়াটসঅ্যাপ",
    "Email Address": "ইমেইল ঠিকানা",
    "Property Address / Title Reference / Plot Number": "প্রোপার্টির ঠিকানা / দলিল নম্বর / দাগ-খতিয়ান",

    // 4. Common Buttons, Actions & Badges
    "Search": "অনুসন্ধান",
    "Filter": "ফিল্টার",
    "Clear All": "সব মুছুন",
    "Clear All Filters": "ফিল্টার মুছুন",
    "Save": "সংরক্ষণ",
    "Saved": "সংরক্ষিত",
    "Close": "বন্ধ করুন",
    "Apply": "প্রয়োগ করুন",
    "Submit": "জমা দিন",
    "Cancel": "বাতিল",
    "Delete": "মুছে ফেলুন",
    "Edit": "সম্পাদনা",
    "View Details": "বিস্তারিত দেখুন",
    "Explore Featured →": "সেরা প্রোপার্টি দেখুন →",
    "See Latest Listings →": "নতুন তালিকা দেখুন →",
    "Browse All Properties →": "সকল প্রোপার্টি ব্রাউজ করুন →",
    "Schedule a Viewing": "পরিদর্শন সময় নির্ধারণ করুন",
    "Schedule a Private Consultation": "ব্যক্তিগত পরামর্শের সময় নিন",
    "Schedule a private session with specialists": "বিশেষজ্ঞদের সাথে পরামর্শের সময় নির্ধারণ করুন",
    "VERIFIED PRO": "ভেরিফায়েড প্রো",
    "✓ VERIFIED": "✓ ভেরিফায়েড",
    "✓ Verified": "✓ যাচাইকৃত",
    "Verified Practitioner": "যাচাইকৃত প্র্যাকটিশনার",
    "Loading...": "লোড হচ্ছে...",
    "Loading professionals...": "বিশেষজ্ঞদের তালিকা লোড হচ্ছে...",
    "Loading properties...": "প্রোপার্টি লোড হচ্ছে...",
    "Loading Senior Advisory Counsel & Engineers...": "সিনিয়র উপদেষ্টা আইনজীবী ও প্রকৌশলীদের তথ্য লোড হচ্ছে...",
    "Connecting to FoyedProperty Accredited Specialist Network...": "ফয়েদপ্রোপার্টি বিশেষজ্ঞ নেটওয়ার্কের সাথে যুক্ত হচ্ছে...",
    "All": "সব",
    "Buy": "ক্রয়",
    "Rent": "ভাড়া",
    "Lease": "লিজ",
    "Featured": "ফিচার্ড",
    "Location": "অবস্থান / এলাকা",
    "Price": "মূল্য",
    "Bedrooms": "বেডরুম",
    "Bathrooms": "বাথরুম",
    "Sq Ft": "বর্গফুট",
    "Beds": "বেড",
    "Baths": "বাথ",
    "Property Type": "প্রোপার্টির ধরন",
    "Any Location": "যেকোনো এলাকা",
    "Any Type": "যেকোনো ধরন",
    "Any Price": "যেকোনো বাজেট",
    "Search Properties": "প্রোপার্টি খুঁজুন",
    "Reset Filters": "ফিল্টার রিসেট",
    "Yrs Exp": "বছরের অভিজ্ঞতা",
    "Years Experience": "বছরের অভিজ্ঞতা",
    "Cases Solved": "সমাধানকৃত কেস",
    "Reviews": "রিভিউ",
    "Ratings": "রেটিং",
    "Rating": "রেটিং",

    // 5. Home Page Sections & Ticker
    "LIVE HEADLINE": "তাজা খবর",
    "MARKETPLACE CATALOG": "মার্কেটপ্লেস ক্যাটালগ",
    "Buy Real Estate": "প্রোপার্টি কিনুন",
    "Professional Network": "পেশাদার বিশেষজ্ঞ নেটওয়ার্ক",
    "Find Verified Property": "যাচাইকৃত প্রোপার্টি খুঁজুন",
    "Institutional Assurance": "প্রাতিষ্ঠানিক নিশ্চয়তা",
    "Prime Real Estate Marketplace": "সেরা রিয়েল এস্টেট মার্কেটপ্লেস",
    "Complete catalog of verified residential, commercial, and investment holdings.": "আবাসিক, বাণিজ্যিক ও বিনিয়োগের জন্য শতভাগ যাচাইকৃত প্রোপার্টি ক্যাটালগ।",
    "Curated executive mandates, trophy residences, and flagship capital assets.": "নির্বাচিত প্রিমিয়াম রেসিডেন্স এবং আকর্ষণীয় মূলধনী প্রোপার্টি সমূহ।",
    "Fresh market additions and newly verified acquisitions released this week.": "এই সপ্তাহে যুক্ত হওয়া সম্পূর্ণ নতুন ও যাচাইকৃত প্রোপার্টি সংগ্রহ।",

    // 6. Global Footers
    "Marketplace": "মার্কেটপ্লেস",
    "Knowledge & Tools": "জ্ঞান ও সহায়ক টুলস",
    "SSL Encrypted": "এসএসএল সুরক্ষিত",
    "Audited Deeds": "যাচাইকৃত দলিল",
    "Licensed Professionals": "লাইসেন্সপ্রাপ্ত পেশাদার",
    "Multi-Currency": "বহু-মুদ্রা সমর্থন",
    "All rights reserved. Equal Housing Opportunity.": "সর্বস্বত্ব সংরক্ষিত। সম গৃহায়ণ সুযোগ।",
    "The world's foremost digital ecosystem for luxury residential acquisitions, verified deed consultancy, certified professional advisory, and prime commercial leasing.": "প্রিমিয়াম রিয়েল এস্টেট ক্রয়, দলিল যাচাই, প্রফেশনাল পরামর্শ ও কমার্শিয়াল লিজের আন্তর্জাতিক ডিজিটাল প্ল্যাটফর্ম।",

    // 7. Modals & Authentication
    "Welcome Back": "স্বাগতম",
    "Enter your credentials to access your account": "আপনার অ্যাকাউন্টে প্রবেশ করতে তথ্য প্রদান করুন",
    "Email or Username": "ইমেইল অথবা ব্যবহারকারী নাম",
    "Password": "পাসওয়ার্ড",
    "Log In": "লগইন করুন",
    "Create Account": "অ্যাকাউন্ট খুলুন",
    "Register New Account": "নতুন অ্যাকাউন্ট তৈরি করুন",
    "Don't have an account?": "অ্যাকাউন্ট নেই?",
    "Already have an account?": "আগে থেকেই অ্যাকাউন্ট আছে?",
    "Role Selection": "ভূমিকা নির্বাচন করুন",
    "Buyer / Investor": "ক্রেতা / বিনিয়োগকারী",
    "Seller / Landlord": "বিক্রেতা / বাড়ির মালিক",
    "Agent / Broker": "এজেন্ট / ব্রোকার",
    "Professional Specialist": "পেশাদার বিশেষজ্ঞ",

    // 8. Consultancy Admin & Appointments Command Desk
    "Appointments & Intake Command Desk": "অ্যাপয়েন্টমেন্ট ও রিকুয়েস্ট কন্ট্রোল ডেস্ক",
    "Live Queue Synchronized": "লাইভ কিউ সিঙ্ক হচ্ছে",
    "Executive Advisory Operations": "অ্যাডভাইজরি অপারেশন ডেস্ক",
    "Consultation Requests & Appointment Desk": "পরামর্শ আবেদন ও অ্যাপয়েন্টমেন্ট ডেস্ক",
    "Consultation Requests & Appointment Scheduling": "পরামর্শ আবেদন ও অ্যাপয়েন্টমেন্ট শিডিউলিং",
    "Triage institutional & private client advisory briefs, assign accredited RICS/Bar specialists, confirm calendar slots, and dispatch encrypted conference links.": "ক্লায়েন্টদের পরামর্শ আবেদন পর্যালোচনা করুন, বিশেষজ্ঞ আইনজীবী ও প্রকৌশলী নিয়োগ করুন, তারিখ নির্ধারণ করুন এবং মিটিং লিংক পাঠান।",
    "Review incoming advisory submissions, assign senior partners, confirm meeting slots, and dispatch calendar invites.": "আগত পরামর্শ আবেদন পর্যালোচনা করুন, বিশেষজ্ঞ নিয়োগ করুন এবং ক্যালেন্ডার ইনভাইটেশন পাঠান।",
    "Sync Queue": "কিউ সিঙ্ক করুন",
    "Export CSV": "সিএসভি এক্সপোর্ট",
    "+ Test Request": "+ টেস্ট রিকুয়েস্ট",
    "Needs Triage": "যাচাই প্রয়োজন",
    "Pending Review": "পর্যালোচনা অপেক্ষমাণ",
    "Awaiting specialist assignment": "বিশেষজ্ঞ নিয়োগের অপেক্ষায়",
    "Appointments Scheduled": "নির্ধারিত অ্যাপয়েন্টমেন্ট",
    "Confirmed date & meeting room": "নিশ্চিতকৃত মিটিং ও তারিখ",
    "Calendar Active": "ক্যালেন্ডার সক্রিয়",
    "Delivered & Closed": "সম্পন্ন পরামর্শ",
    "Advisory finalized with reports": "রিপোর্ট প্রদান সম্পন্ন",
    "Total Submissions": "মোট জমাকৃত আবেদন",
    "Cumulative intake pipeline": "সর্বমোট সংরক্ষিত ডাটা",
    "100% Monitored": "১০০% মনিটরড",
    "Search by client name, email, phone, or service...": "ক্লায়েন্টের নাম, ইমেইল, ফোন অথবা সেবা লিখে খুঁজুন...",
    "All Advisory Tracks": "সকল পরামর্শ ক্যাটাগরি",
    "All Meeting Modes": "সকল মিটিং মোড",
    "Virtual Video Call": "অনলাইন ভিডিও মিটিং",
    "In-Person Boardroom": "সরাসরি হেডকোয়ার্টার মিটিং",
    "On-Site Property Visit": "জমিন / সাইট পরিদর্শন",
    "Telephone Advisory": "টেলিফোন পরামর্শ",
    "All Requests": "সকল আবেদন",
    "Needs Review": "পর্যালোচনা প্রয়োজন",
    "Scheduled": "শিডিউলকৃত",
    "In Progress": "চলমান রয়েছে",
    "Completed": "সম্পন্ন হয়েছে",
    "Client Dossier & ID": "ক্লায়েন্ট প্রোফাইল ও আইডি",
    "Advisory Service & Scope": "পরামর্শ সেবা ও ধরণ",
    "Target Property": "উদ্দিষ্ট সম্পত্তি",
    "Date & Time Slot": "তারিখ ও সময়",
    "Assigned Specialist": "নিযুক্ত বিশেষজ্ঞ",
    "Executive Actions": "অ্যাডমিন অ্যাকশন",
    "Arrange": "শিডিউল করুন",
    "Edit Slot": "সংশোধন করুন",
    "Arrange Appointment": "অ্যাপয়েন্টমেন্ট নির্ধারণ",
    "View / Edit Slot": "দেখুন / পরিবর্তন করুন",
    "Delete": "মুছে ফেলুন",
    "Delete Consultation Request?": "পরামর্শ আবেদনটি মুছে ফেলতে চান?",
    "Yes, Delete Permanently": "হ্যাঁ, স্থায়ীভাবে মুছে ফেলুন",
    "Arrange Consultation Slot": "পরামর্শ সেশন ও সময় নির্ধারণ",
    "Assign Accredited Specialist": "অনুমোদিত বিশেষজ্ঞ নির্বাচন করুন",
    "Confirmed Session Date": "নিশ্চিতকৃত সেশন তারিখ",
    "Confirmed Time Window": "নিশ্চিতকৃত সময়",
    "Meeting Delivery Format": "মিটিংয়ের মাধ্যম",
    "Meeting Link or Boardroom Suite Address": "মিটিং লিংক অথবা বোর্ডরুমের ঠিকানা",
    "Preparation Brief & Scope Instructions for Client": "ক্লায়েন্টের প্রস্তুতি বিষয়ক নির্দেশনা",
    "Update Intake Status": "আবেদনের স্ট্যাটাস পরিবর্তন",
    "Confirm & Dispatch Appointment": "নিশ্চিত করুন ও অ্যাপয়েন্টমেন্ট পাঠান",
    "Client Consultation Dossier": "ক্লায়েন্ট পরামর্শ বিস্তারিত ফাইল"
  };

  const FoyedI18n = {
    currentLang: 'en',
    dict: DICTIONARY,

    init() {
      const saved = localStorage.getItem(STORAGE_KEY);
      this.currentLang = (saved === 'bn') ? 'bn' : 'en';
      document.documentElement.lang = this.currentLang;

      this.injectSwitchers();
      if (this.currentLang === 'bn') {
        this.applyLanguage('bn');
      }

      this.bindEvents();
    },

    getLanguage() {
      return this.currentLang;
    },

    setLanguage(lang) {
      if (lang !== 'en' && lang !== 'bn') return;
      this.currentLang = lang;
      localStorage.setItem(STORAGE_KEY, lang);
      document.documentElement.lang = lang;

      this.updateSwitchersUI();
      this.applyLanguage(lang);

      window.dispatchEvent(new CustomEvent('language_changed', { detail: { lang } }));
      if (typeof showToast === 'function') {
        showToast(lang === 'bn' ? 'ভাষা পরিবর্তন করা হয়েছে: <strong>বাংলা</strong>' : 'Language switched to: <strong>English</strong>', 'info', 2500);
      }
    },

    toggle() {
      this.setLanguage(this.currentLang === 'en' ? 'bn' : 'en');
    },

    updateSwitchersUI() {
      const isBn = this.currentLang === 'bn';
      document.querySelectorAll('.foyed-lang-switcher, .foyed-floating-lang-pill, .mobile-drawer-lang-row').forEach(wrap => {
        wrap.querySelectorAll('.lang-btn').forEach(btn => {
          const btnLang = btn.dataset.lang;
          btn.classList.toggle('active', btnLang === this.currentLang);
        });
      });
    },

    applyLanguage(lang) {
      const isBn = lang === 'bn';

      // 1. Translate Elements with direct text matches
      const textSelectors = [
        '.nav-link', '.nav-dropdown-title', '.nav-dropdown-desc', '.mega-column-header',
        '.subnav-link', '.subnav-badge-tag', '.subnav-badge-title',
        '.service-filter-btn', '.practice-filter-badge > span:last-child',
        '.btn', '.badge', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        '.form-step-title', '.form-field-label', '.mode-title', '.mode-desc',
        '.footer-col h4', '.footer-link', '.footer-badges .footer-badge-item',
        '.mobile-drawer-title', '.mobile-drawer-link', '.category-card-name',
        '.category-card-desc', '.category-card-action', '.stat-label',
        '.ticker-sub-text', '.ticker-main-text', '.pro-filter-btn',
        'label', 'option'
      ];

      const elements = document.querySelectorAll(textSelectors.join(', '));

      elements.forEach(el => {
        // Skip code tags or script containers
        if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.closest('.foyed-lang-switcher') || el.closest('.foyed-floating-lang-pill')) return;

        // If English, restore original
        if (!isBn) {
          if (el.dataset.enOriginal) {
            // Restore text node or inner text
            if (el.dataset.enHtml) {
              el.innerHTML = el.dataset.enHtml;
            } else {
              el.textContent = el.dataset.enOriginal;
            }
            delete el.dataset.enOriginal;
            delete el.dataset.enHtml;
          }
          return;
        }

        // If Bengali, translate
        const rawText = (el.innerText || el.textContent || '').trim();
        if (!rawText) return;

        // Exact match
        if (this.dict[rawText]) {
          if (!el.dataset.enOriginal) {
            el.dataset.enOriginal = rawText;
            if (el.children.length > 0) el.dataset.enHtml = el.innerHTML;
          }

          // If element has nested icon SVG, only replace text node
          if (el.children.length > 0) {
            let replaced = false;
            el.childNodes.forEach(node => {
              if (node.nodeType === Node.TEXT_NODE && node.nodeValue && node.nodeValue.trim()) {
                const nodeText = node.nodeValue.trim();
                if (this.dict[nodeText]) {
                  node.nodeValue = node.nodeValue.replace(nodeText, this.dict[nodeText]);
                  replaced = true;
                }
              }
            });
            if (!replaced && !el.querySelector('svg, img, input, select')) {
              el.textContent = this.dict[rawText];
            }
          } else {
            el.textContent = this.dict[rawText];
          }
        } else {
          // Check child text nodes if element contains icons
          el.childNodes.forEach(node => {
            if (node.nodeType === Node.TEXT_NODE && node.nodeValue && node.nodeValue.trim()) {
              const trimmed = node.nodeValue.trim();
              if (this.dict[trimmed]) {
                if (!el.dataset.enOriginal) {
                  el.dataset.enOriginal = rawText;
                  el.dataset.enHtml = el.innerHTML;
                }
                node.nodeValue = node.nodeValue.replace(trimmed, this.dict[trimmed]);
              }
            }
          });
        }
      });

      // 2. Translate Input Placeholders
      const inputs = document.querySelectorAll('input[placeholder], textarea[placeholder]');
      inputs.forEach(input => {
        if (!isBn) {
          if (input.dataset.enPlaceholder) {
            input.placeholder = input.dataset.enPlaceholder;
            delete input.dataset.enPlaceholder;
          }
          return;
        }

        const raw = input.placeholder.trim();
        if (this.dict[raw]) {
          if (!input.dataset.enPlaceholder) {
            input.dataset.enPlaceholder = raw;
          }
          input.placeholder = this.dict[raw];
        }
      });
    },

    injectSwitchers() {
      // 1. Header Navigation Switcher
      const headerActions = document.querySelector('.header-actions');
      if (headerActions && !document.getElementById('header-lang-switcher')) {
        const switcher = document.createElement('div');
        switcher.className = 'foyed-lang-switcher';
        switcher.id = 'header-lang-switcher';
        switcher.title = 'Change Language / ভাষা পরিবর্তন (English / বাংলা)';
        switcher.innerHTML = `
          <span class="lang-globe-icon" aria-hidden="true">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="2" y1="12" x2="22" y2="12"></line>
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
            </svg>
          </span>
          <button type="button" class="lang-btn ${this.currentLang === 'en' ? 'active' : ''}" data-lang="en" aria-label="Switch to English">EN</button>
          <span class="lang-divider">|</span>
          <button type="button" class="lang-btn ${this.currentLang === 'bn' ? 'active' : ''}" data-lang="bn" aria-label="Switch to Bengali">বাং</button>
        `;

        // Prepend right before the post property or book session button
        const firstAction = headerActions.firstElementChild;
        if (firstAction) {
          headerActions.insertBefore(switcher, firstAction);
        } else {
          headerActions.appendChild(switcher);
        }
      }

      // 2. Mobile Drawer Switcher Row
      const drawerHeader = document.querySelector('.mobile-drawer-header');
      if (drawerHeader && !document.getElementById('drawer-lang-row')) {
        const drawerRow = document.createElement('div');
        drawerRow.className = 'mobile-drawer-lang-row';
        drawerRow.id = 'drawer-lang-row';
        drawerRow.innerHTML = `
          <div class="drawer-lang-title">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="2" y1="12" x2="22" y2="12"></line>
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
            </svg>
            <span>Language / ভাষা</span>
          </div>
          <div class="foyed-lang-switcher">
            <button type="button" class="lang-btn ${this.currentLang === 'en' ? 'active' : ''}" data-lang="en">EN</button>
            <span class="lang-divider">|</span>
            <button type="button" class="lang-btn ${this.currentLang === 'bn' ? 'active' : ''}" data-lang="bn">বাংলা</button>
          </div>
        `;
        drawerHeader.insertAdjacentElement('afterend', drawerRow);
      }

      // 3. Luxury Floating Corner Pill
      if (!document.getElementById('floating-lang-pill')) {
        const pill = document.createElement('div');
        pill.className = 'foyed-floating-lang-pill';
        pill.id = 'floating-lang-pill';
        pill.innerHTML = `
          <span class="lang-label">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="2" y1="12" x2="22" y2="12"></line>
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
            </svg>
            <span>LANG:</span>
          </span>
          <button type="button" class="lang-btn ${this.currentLang === 'en' ? 'active' : ''}" data-lang="en">EN</button>
          <span class="lang-divider" style="color: rgba(255,255,255,0.25);">|</span>
          <button type="button" class="lang-btn ${this.currentLang === 'bn' ? 'active' : ''}" data-lang="bn">বাং</button>
        `;
        document.body.appendChild(pill);
      }
    },

    bindEvents() {
      // Event delegation for all language buttons
      document.addEventListener('click', (e) => {
        const btn = e.target.closest('.lang-btn');
        if (!btn) return;
        const targetLang = btn.dataset.lang;
        if (targetLang && targetLang !== this.currentLang) {
          this.setLanguage(targetLang);
        }
      });

      // Dynamic Content Watcher: when cards or services re-render
      if (window.PropertyStore && typeof window.PropertyStore.subscribe === 'function') {
        const onStoreChange = () => {
          if (this.currentLang === 'bn') {
            setTimeout(() => this.applyLanguage('bn'), 150);
          }
        };
        window.PropertyStore.subscribe('properties_updated', onStoreChange);
        window.PropertyStore.subscribe('professionals_updated', onStoreChange);
        window.PropertyStore.subscribe('consultation_requests_updated', onStoreChange);
        window.PropertyStore.subscribe('store_synced', onStoreChange);
      }
    }
  };

  // Export globally
  window.FoyedI18n = FoyedI18n;

  // Auto-init on DOM Ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => FoyedI18n.init());
  } else {
    FoyedI18n.init();
  }

})(window);
