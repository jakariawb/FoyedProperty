/**
 * FoyedProperty Marketplace - Store & State Management
 * Fully synchronized with Django Backend REST API & Database.
 * Persistent reactive store backed by Django SQLite database & responsive localStorage cache.
 */

const STORAGE_KEYS = {
  PROPERTIES: "fp_properties_v2",
  FAVORITES: "fp_favorites_v1",
  SAVED_SEARCHES: "fp_saved_searches_v1",
  MODERATION_QUEUE: "fp_moderation_queue_v1",
  SUBMISSION_DRAFT: "fp_submission_draft_v1",
  CONSULTATION_REQUESTS: "fp_consultation_requests_v1",
  ARTICLES: "fp_articles_v1",
  PROFESSIONALS: "fp_professionals_v2",
  PROFESSIONAL_APPLICATIONS: "fp_professional_applications_v1",
  USERS: "fp_users_v2",
  CATEGORIES: "fp_categories_v2",
  SETTINGS: "fp_settings_v1"
};

class PropertyStore {
  constructor() {
    this.listeners = {};
    this.isSyncing = false;
    this.hasSyncedOnce = false;
    this.init();
  }

  getApiBase() {
    if (typeof window !== "undefined" && window.location) {
      const port = window.location.port;
      const host = window.location.hostname;
      // If served directly from Django backend (port 8000 or production domain)
      if (port === "8000" || host === "foyedproperty.com" || (!port && window.location.protocol.startsWith('http') && host !== "127.0.0.1" && host !== "localhost")) {
        return '';
      }
    }
    // If opened via Live Server (port 5500, 5501, 3000, etc.) or file://, connect to Django backend on port 8000
    return 'http://127.0.0.1:8000';
  }

  getSeed(name) {
    const root = typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : global);
    if (root && root[name]) return root[name];
    try {
      return eval(name);
    } catch {
      return [];
    }
  }

  init() {
    // 1. Initialize Properties Cache
    const propSeed = this.getSeed('INITIAL_PROPERTIES');
    const existingProps = localStorage.getItem(STORAGE_KEYS.PROPERTIES);
    if (!existingProps || existingProps === '[]') {
      localStorage.setItem(STORAGE_KEYS.PROPERTIES, JSON.stringify(propSeed || []));
    }

    // 2. Initialize Favorites
    if (!localStorage.getItem(STORAGE_KEYS.FAVORITES)) {
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(["fp-101", "fp-104"]));
    }

    // 3. Initialize Saved Searches
    const searchSeed = this.getSeed('INITIAL_SAVED_SEARCHES');
    if (!localStorage.getItem(STORAGE_KEYS.SAVED_SEARCHES)) {
      localStorage.setItem(STORAGE_KEYS.SAVED_SEARCHES, JSON.stringify(searchSeed || []));
    }

    // 4. Initialize Moderation Queue
    const modSeed = this.getSeed('INITIAL_MODERATION_QUEUE');
    if (!localStorage.getItem(STORAGE_KEYS.MODERATION_QUEUE)) {
      localStorage.setItem(STORAGE_KEYS.MODERATION_QUEUE, JSON.stringify(modSeed || []));
    }

    // 5. Initialize Consultation Requests
    const consultSeed = this.getSeed('INITIAL_CONSULTATION_REQUESTS');
    if (!localStorage.getItem(STORAGE_KEYS.CONSULTATION_REQUESTS)) {
      localStorage.setItem(STORAGE_KEYS.CONSULTATION_REQUESTS, JSON.stringify(consultSeed || []));
    }

    // 6. Initialize Articles
    const artSeed = this.getSeed('INITIAL_ARTICLES');
    if (!localStorage.getItem(STORAGE_KEYS.ARTICLES)) {
      localStorage.setItem(STORAGE_KEYS.ARTICLES, JSON.stringify(artSeed || []));
    }

    // 7. Initialize Professionals Directory Cache
    const proSeed = this.getSeed('INITIAL_PROFESSIONALS');
    const existingPros = localStorage.getItem(STORAGE_KEYS.PROFESSIONALS);
    if (!existingPros || existingPros === '[]') {
      localStorage.setItem(STORAGE_KEYS.PROFESSIONALS, JSON.stringify(proSeed || []));
    }

    // 8. Initialize Professional Applications
    const proAppSeed = this.getSeed('INITIAL_PROFESSIONAL_APPLICATIONS');
    if (!localStorage.getItem(STORAGE_KEYS.PROFESSIONAL_APPLICATIONS)) {
      localStorage.setItem(STORAGE_KEYS.PROFESSIONAL_APPLICATIONS, JSON.stringify(proAppSeed || []));
    }

    // 9. Initialize Settings
    if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify({
        currency: "USD",
        theme: "light",
        unit: "sqft"
      }));
    }

    // Automatic Live Backend Synchronization & Real-time Tab Listener
    if (typeof window !== "undefined") {
      setTimeout(() => this.syncWithBackend(), 10);
      window.addEventListener("focus", () => this.syncWithBackend());
      setInterval(() => {
        if (!document.hidden) this.syncWithBackend();
      }, 15000);
      window.syncFoyedData = () => this.syncWithBackend();
    }
  }

  // =========================================================================
  // NORMALIZATION ENGINES (Django REST API <-> Frontend Compatibility)
  // =========================================================================

  normalizeProperty(p) {
    if (!p) return null;

    // Handle price period
    let period = p.pricePeriod || null;
    if (!period) {
      if (p.category === 'rent') period = 'month';
      else if (p.category === 'lease') period = 'year';
    }

    // Handle images
    let images = [];
    if (Array.isArray(p.images) && p.images.length > 0) {
      images = p.images.map(img => (typeof img === 'string') ? img : (img.image || img.image_url || ''));
    } else if (Array.isArray(p.gallery_images) && p.gallery_images.length > 0) {
      images = p.gallery_images;
    } else if (p.image || p.image_url) {
      images = [p.image || p.image_url];
    } else {
      images = ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"];
    }

    // Handle specs
    const specs = p.specs || {
      bedrooms: Number(p.bedrooms) || 1,
      bathrooms: Number(p.bathrooms) || 1,
      areaSqFt: Number(p.area_sqft) || 1000,
      parkingSpaces: Number(p.parking_spaces) || 1,
      yearBuilt: Number(p.year_built) || 2023,
      furnishing: p.furnishing || "Fully Furnished",
      hoaMonthly: Number(p.hoa_monthly) || 0,
      propertyTaxAnnual: Number(p.property_tax_annual) || 0
    };

    // Handle location
    const location = p.location || {
      address: p.address || "",
      city: p.city || "Dhaka",
      country: p.country || "Bangladesh",
      coordinates: {
        lat: Number(p.latitude) || 23.8103,
        lng: Number(p.longitude) || 90.4125
      }
    };

    // Handle agent
    const agent = p.agent || {
      name: p.owner_name || "Foyed Senior Partner",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
      title: "Accredited Luxury Representative",
      phone: p.owner_phone || "+880 1401-813864",
      email: p.owner_email || "concierge@foyedproperty.com"
    };

    const isFeatured = Boolean(p.is_featured !== undefined ? p.is_featured : p.isFeatured);
    const isVerified = Boolean(p.is_verified !== undefined ? p.is_verified : p.isVerified);
    const status = p.status || "active";
    const moderationStatus = (status === "active") ? "approved" : (p.moderationStatus || status);

    return {
      id: p.id,
      pk: p.id,
      title: p.title,
      slug: p.slug || String(p.id),
      category: p.category || "buy",
      propertyType: p.property_type || p.propertyType || "apartment",
      price: Number(p.price) || 0,
      pricePeriod: period,
      currency: p.currency || "USD",
      location: location,
      specs: specs,
      bedrooms: specs.bedrooms,
      bathrooms: specs.bathrooms,
      area_sqft: specs.areaSqFt,
      features: Array.isArray(p.features) ? p.features : (Array.isArray(p.amenities) ? p.amenities : []),
      amenities: Array.isArray(p.amenities) ? p.amenities : (Array.isArray(p.features) ? p.features : []),
      images: images,
      primaryImage: images[0] || "",
      video_url: p.video_url || "",
      virtual_tour_url: p.virtual_tour_url || "",
      badgeType: p.badge_type || p.badgeType || (isVerified ? "verified" : "none"),
      badge_type: p.badge_type || p.badgeType || "none",
      isFeatured: isFeatured,
      is_featured: isFeatured,
      isVerified: isVerified,
      is_verified: isVerified,
      status: status,
      moderationStatus: moderationStatus,
      description: p.description || "",
      agent: agent,
      dateListed: p.created_at ? p.created_at.split('T')[0] : (p.dateListed || new Date().toISOString().split('T')[0]),
      created_at: p.created_at || new Date().toISOString()
    };
  }

  normalizeProfessional(pro) {
    if (!pro) return null;

    let avatar = pro.avatar || pro.avatar_url || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80";
    if (avatar.startsWith('/media/')) {
      const base = this.getApiBase();
      if (base) avatar = `${base}${avatar}`;
    }
    const isVerified = Boolean(pro.is_verified !== undefined ? pro.is_verified : pro.isVerified);
    const isActive = Boolean(pro.is_active !== undefined ? pro.is_active : (pro.isActive !== undefined ? pro.isActive : true));
    const profession = pro.profession || "lawyer";
    const professionLabel = pro.profession_display || pro.professionLabel || (profession.charAt(0).toUpperCase() + profession.slice(1));
    const firm = pro.firm_name || pro.firm || "Independent Practice";
    const title = pro.title || (professionLabel + " Specialist");

    let specs = Array.isArray(pro.specialties) ? pro.specialties.filter(Boolean) : [];
    if (specs.length === 0) {
      const defaultSpecs = {
        lawyer: ["Property Law & Conveyancing", "Title Due Diligence", "Legal Audit"],
        architect: ["Architectural Design", "Master Planning", "Building Code Clearance"],
        engineer: ["Structural Engineering", "Soil Testing & Geo-Tech", "Foundation Audit"],
        consultant: ["Asset Valuation", "Investment Advisory", "Market Feasibility"],
        broker: ["Luxury Advisory", "Commercial Brokerage", "Buyer Representation"],
      };
      specs = defaultSpecs[profession] || ["Real Estate Advisory", "Verified Practice"];
    }

    return {
      id: pro.id,
      pk: pro.id,
      name: pro.name || pro.fullName || "Specialist",
      fullName: pro.name || pro.fullName || "Specialist",
      slug: pro.slug || String(pro.id),
      profession: profession,
      professionLabel: professionLabel,
      profession_display: professionLabel,
      title: title,
      firm: firm,
      firm_name: firm,
      avatar: avatar,
      avatar_url: avatar,
      coverImage: pro.coverImage || "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80",
      location: pro.location || "Dhaka, Bangladesh",
      jurisdictions: pro.jurisdictions || [pro.location || "Dhaka, Bangladesh"],
      experienceYears: Number(pro.experience_years || pro.experienceYears) || 5,
      experience_years: Number(pro.experience_years || pro.experienceYears) || 5,
      rating: Number(pro.rating) || 4.9,
      reviewCount: Number(pro.review_count || pro.reviewCount) || 12,
      review_count: Number(pro.review_count || pro.reviewCount) || 12,
      casesSolved: Number(pro.cases_solved || pro.casesSolved) || 85,
      cases_solved: Number(pro.cases_solved || pro.casesSolved) || 85,
      isVerified: isVerified,
      is_verified: isVerified,
      isActive: isActive,
      is_active: isActive,
      badge: pro.badge || (isVerified ? "VERIFIED PRO" : ""),
      verificationBadge: pro.verificationBadge || pro.badge || "Verified Practitioner",
      email: pro.email || "",
      phone: pro.phone || "",
      bio: pro.bio || "",
      specialties: specs,
      feeRate: pro.fee_rate || pro.feeRate || "Consultation from $75",
      fee_rate: pro.fee_rate || pro.feeRate || "Consultation from $75",
      hourlyRate: pro.hourly_rate || pro.hourlyRate || pro.fee_rate || pro.feeRate || "Consultation from $75",
      hourly_rate: pro.hourly_rate || pro.hourlyRate || pro.fee_rate || pro.feeRate || "Consultation from $75",
      license_number: pro.license_number || (pro.licensing ? pro.licensing.licenseNumber : ""),
      licensing: pro.licensing || {
        boardName: "Regulatory Authority",
        licenseNumber: pro.license_number || `FP-LIC-${pro.id}`,
        yearAdmitted: 2018,
        status: isVerified ? "Active & Good Standing" : "Pending Audit"
      },
      notableProjects: pro.notableProjects || [
        "Major residential conveyancing and cadastral title verification"
      ]
    };
  }

  hasArrayChanged(oldArr, newArr, keyFn) {
    if (!oldArr || !newArr) return true;
    if (oldArr.length !== newArr.length) return true;
    for (let i = 0; i < oldArr.length; i++) {
      const kOld = keyFn ? keyFn(oldArr[i]) : JSON.stringify(oldArr[i]);
      const kNew = keyFn ? keyFn(newArr[i]) : JSON.stringify(newArr[i]);
      if (kOld !== kNew) return true;
    }
    return false;
  }

  // =========================================================================
  // BACKEND SYNCHRONIZATION ENGINE
  // =========================================================================

  async syncWithBackend() {
    if (this.isSyncing) return;
    this.isSyncing = true;
    const base = this.getApiBase();
    let anyDataChanged = false;

    try {
      // 1. Fetch Live Properties from Django REST API
      const propPromise = fetch(`${base}/api/properties/?page_size=200`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (!data) return;
          const rawList = Array.isArray(data) ? data : (data.results || []);
          const normalized = rawList.map(p => this.normalizeProperty(p)).filter(Boolean);
          const oldRaw = localStorage.getItem(STORAGE_KEYS.PROPERTIES);
          const oldList = oldRaw ? JSON.parse(oldRaw) : [];
          const changed = this.hasArrayChanged(oldList, normalized, p => `${p.id}-${p.price}-${p.status}-${p.isFeatured || p.is_featured}`);
          if (changed) {
            anyDataChanged = true;
            localStorage.setItem(STORAGE_KEYS.PROPERTIES, JSON.stringify(normalized));
            this.emit("properties_updated", normalized);
            console.log(`[PropertyStore] Synchronized ${normalized.length} live properties from Django Backend.`);
          }
        })
        .catch(err => console.log("[PropertyStore] Backend properties offline, using local store."));

      // 2. Fetch Live Professional Specialists from Django REST API
      const proPromise = fetch(`${base}/api/specialists/`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (!data) return;
          const rawList = Array.isArray(data) ? data : (data.results || []);
          const normalized = rawList.map(p => this.normalizeProfessional(p)).filter(Boolean);
          const oldRaw = localStorage.getItem(STORAGE_KEYS.PROFESSIONALS);
          const oldList = oldRaw ? JSON.parse(oldRaw) : [];
          const changed = this.hasArrayChanged(oldList, normalized, p => `${p.id}-${p.name}-${p.isActive}-${p.isVerified}`);
          if (changed) {
            anyDataChanged = true;
            localStorage.setItem(STORAGE_KEYS.PROFESSIONALS, JSON.stringify(normalized));
            this.emit("professionals_updated", normalized);
            console.log(`[PropertyStore] Synchronized ${normalized.length} live specialists from Django Backend.`);
          }
        })
        .catch(err => console.log("[PropertyStore] Backend specialists offline, using local store."));

      // 3. Fetch Live Property Categories
      const catPromise = fetch(`${base}/api/categories/`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (!data) return;
          const rawList = Array.isArray(data) ? data : (data.results || []);
          localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(rawList));
          this.emit("categories_updated", rawList);
        })
        .catch(() => {});

      // 4. Fetch Live Articles
      const artPromise = fetch(`${base}/api/articles/`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (!data) return;
          const rawList = Array.isArray(data) ? data : (data.results || []);
          localStorage.setItem(STORAGE_KEYS.ARTICLES, JSON.stringify(rawList));
          this.emit("articles_updated", rawList);
        })
        .catch(() => {});

      // 5. Fetch Live Users
      const userPromise = fetch(`${base}/api/users/`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (!data) return;
          const rawList = Array.isArray(data) ? data : (data.results || []);
          localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(rawList));
          this.emit("users_updated", rawList);
        })
        .catch(() => {});

      // 6. Fetch Live Consultation Requests
      const consultPromise = fetch(`${base}/api/consultancy/requests/`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (!data) return;
          const rawList = Array.isArray(data) ? data : (data.results || []);
          localStorage.setItem(STORAGE_KEYS.CONSULTATION_REQUESTS, JSON.stringify(rawList));
          this.emit("consultation_requests_updated", rawList);
        })
        .catch(() => {});

      // 7. Fetch Live Inquiries
      const inqPromise = fetch(`${base}/api/inquiries/`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (!data) return;
          const rawList = Array.isArray(data) ? data : (data.results || []);
          localStorage.setItem("fp_inquiries_v1", JSON.stringify(rawList));
          this.emit("inquiries_updated", rawList);
        })
        .catch(() => {});

      await Promise.allSettled([propPromise, proPromise, catPromise, artPromise, userPromise, consultPromise, inqPromise]);
      this.hasSyncedOnce = true;
      if (anyDataChanged) {
        this.emit("store_synced", true);
      }
    } catch (e) {
      console.warn("[PropertyStore] Sync notice:", e);
    } finally {
      this.isSyncing = false;
    }
  }

  // =========================================================================
  // EVENT SUBSCRIPTION (Reactive Observer Pattern)
  // =========================================================================

  subscribe(event, callback) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(callback);
    return () => {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    };
  }

  emit(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(cb => {
        try { cb(data); } catch (err) { console.error("Listener error:", err); }
      });
    }
  }

  // =========================================================================
  // PROPERTIES CRUD & ASYNC API
  // =========================================================================

  getProperties(filterApprovedOnly = true) {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PROPERTIES);
      let data = (raw !== null && raw !== undefined) ? JSON.parse(raw) : null;
      if (data === null) {
        data = this.getSeed('INITIAL_PROPERTIES') || [];
      }
      data = (data || []).map(p => this.normalizeProperty(p)).filter(Boolean);

      if (filterApprovedOnly) {
        return data.filter(p => p.status === "active" || p.moderationStatus === "approved" || !p.status);
      }
      return data;
    } catch (e) {
      console.error("Failed to load properties:", e);
      return this.getSeed('INITIAL_PROPERTIES') || [];
    }
  }

  getPropertyById(id) {
    const list = this.getProperties(false);
    return list.find(p => String(p.id) === String(id) || p.slug === String(id)) || null;
  }

  async fetchProperties(params = {}) {
    const base = this.getApiBase();
    const queryParams = { page_size: 200, ...params };
    const query = new URLSearchParams(queryParams).toString();
    const url = `${base}/api/properties/${query ? '?' + query : ''}`;

    try {
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const rawList = Array.isArray(data) ? data : (data.results || []);
        const normalized = rawList.map(p => this.normalizeProperty(p)).filter(Boolean);
        const oldRaw = localStorage.getItem(STORAGE_KEYS.PROPERTIES);
        const oldList = oldRaw ? JSON.parse(oldRaw) : [];
        const changed = this.hasArrayChanged(oldList, normalized, p => `${p.id}-${p.price}-${p.status}-${p.isFeatured || p.is_featured}`);
        if (changed) {
          localStorage.setItem(STORAGE_KEYS.PROPERTIES, JSON.stringify(normalized));
          this.emit("properties_updated", normalized);
        }
        return normalized;
      }
    } catch (err) {
      console.warn("fetchProperties API error, fallback to cache:", err);
    }
    return this.getProperties(true);
  }

  async fetchPropertyById(id) {
    const base = this.getApiBase();
    try {
      const res = await fetch(`${base}/api/properties/${id}/`);
      if (res.ok) {
        const data = await res.json();
        return this.normalizeProperty(data);
      }
    } catch (err) {
      console.warn("fetchPropertyById API error:", err);
    }
    return this.getPropertyById(id);
  }

  async deleteProperty(id) {
    const base = this.getApiBase();
    try {
      const res = await fetch(`${base}/api/properties/${id}/`, { method: 'DELETE' });
      if (res.ok) {
        let current = this.getProperties(false).filter(p => String(p.id) !== String(id));
        localStorage.setItem(STORAGE_KEYS.PROPERTIES, JSON.stringify(current));
        this.emit("properties_updated", current);
        return true;
      }
    } catch (err) {
      console.warn("deleteProperty API error:", err);
    }
    // Cache fallback
    let current = this.getProperties(false).filter(p => String(p.id) !== String(id));
    localStorage.setItem(STORAGE_KEYS.PROPERTIES, JSON.stringify(current));
    this.emit("properties_updated", current);
    return true;
  }

  // =========================================================================
  // PROFESSIONAL SPECIALISTS CRUD & ASYNC API
  // =========================================================================

  getProfessionals(profession = "all", location = "", keyword = "", verifiedOnly = false) {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PROFESSIONALS);
      let list = (data !== null && data !== undefined) ? JSON.parse(data) : null;
      if (list === null) {
        list = this.getSeed('INITIAL_PROFESSIONALS') || [];
      }
      list = (list || []).map(p => this.normalizeProfessional(p)).filter(Boolean);

      // Public visitors only see active specialists
      list = list.filter(p => p.isActive !== false);

      if (profession && profession !== "all") {
        list = list.filter(p => {
          if (p.profession === profession) return true;
          if ((profession === "civil-engineer" || profession === "engineer") && (p.profession === "engineer" || p.profession === "civil-engineer")) return true;
          if ((profession === "agent" || profession === "broker") && (p.profession === "broker" || p.profession === "agent")) return true;
          return false;
        });
      }

      if (location && location.trim()) {
        const loc = location.toLowerCase().trim();
        list = list.filter(p => (p.location || '').toLowerCase().includes(loc) || (p.jurisdictions && p.jurisdictions.some(j => (j || '').toLowerCase().includes(loc))));
      }

      if (keyword && keyword.trim()) {
        const q = keyword.toLowerCase().trim();
        list = list.filter(p => 
          (p.name || '').toLowerCase().includes(q) ||
          (p.title || '').toLowerCase().includes(q) ||
          (p.firm || '').toLowerCase().includes(q) ||
          (p.bio || '').toLowerCase().includes(q) ||
          (p.specialties && p.specialties.some(s => (s || '').toLowerCase().includes(q)))
        );
      }

      if (verifiedOnly) {
        list = list.filter(p => p.isVerified);
      }

      return list;
    } catch {
      return typeof INITIAL_PROFESSIONALS !== 'undefined' ? INITIAL_PROFESSIONALS : [];
    }
  }

  getProfessionalById(id) {
    const list = this.getProfessionals("all");
    return list.find(p => String(p.id) === String(id) || p.slug === String(id)) || null;
  }

  async fetchProfessionals(filters = {}) {
    const base = this.getApiBase();
    const query = new URLSearchParams(filters).toString();
    const url = `${base}/api/specialists/${query ? '?' + query : ''}`;

    try {
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const rawList = Array.isArray(data) ? data : (data.results || []);
        const normalized = rawList.map(p => this.normalizeProfessional(p)).filter(Boolean);
        const oldRaw = localStorage.getItem(STORAGE_KEYS.PROFESSIONALS);
        const oldList = oldRaw ? JSON.parse(oldRaw) : [];
        const changed = this.hasArrayChanged(oldList, normalized, p => `${p.id}-${p.name}-${p.isActive}-${p.isVerified}`);
        if (changed) {
          localStorage.setItem(STORAGE_KEYS.PROFESSIONALS, JSON.stringify(normalized));
          this.emit("professionals_updated", normalized);
        }
        return normalized;
      }
    } catch (err) {
      console.warn("fetchProfessionals API error, fallback to cache:", err);
    }
    return this.getProfessionals(filters.profession, filters.location, filters.search, filters.verified);
  }

  async fetchProfessionalById(id) {
    const base = this.getApiBase();
    try {
      const res = await fetch(`${base}/api/specialists/${id}/`);
      if (res.ok) {
        const data = await res.json();
        return this.normalizeProfessional(data);
      }
    } catch (err) {
      console.warn("fetchProfessionalById API error:", err);
    }
    return this.getProfessionalById(id);
  }

  async deleteProfessional(id) {
    const base = this.getApiBase();
    try {
      const res = await fetch(`${base}/api/specialists/${id}/`, { method: 'DELETE' });
      if (res.ok) {
        let current = this.getProfessionals("all").filter(p => String(p.id) !== String(id));
        localStorage.setItem(STORAGE_KEYS.PROFESSIONALS, JSON.stringify(current));
        this.emit("professionals_updated", current);
        return true;
      }
    } catch (err) {
      console.warn("deleteProfessional API error:", err);
    }
    let current = this.getProfessionals("all").filter(p => String(p.id) !== String(id));
    localStorage.setItem(STORAGE_KEYS.PROFESSIONALS, JSON.stringify(current));
    this.emit("professionals_updated", current);
    return true;
  }

  // =========================================================================
  // USER MANAGEMENT ASYNC API
  // =========================================================================

  async fetchUsers(params = {}) {
    const base = this.getApiBase();
    const query = new URLSearchParams(params).toString();
    try {
      const res = await fetch(`${base}/api/users/${query ? '?' + query : ''}`);
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data.results || []);
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(list));
        this.emit("users_updated", list);
        return list;
      }
    } catch (err) {
      console.warn("fetchUsers API error:", err);
    }
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || [];
    } catch {
      return [];
    }
  }

  async createUser(userData) {
    const base = this.getApiBase();
    const res = await fetch(`${base}/api/users/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    const result = await res.json();
    if (res.ok) {
      await this.fetchUsers();
    }
    return result;
  }

  async updateUser(id, updateData) {
    const base = this.getApiBase();
    const res = await fetch(`${base}/api/users/${id}/`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData)
    });
    const result = await res.json();
    if (res.ok) {
      await this.fetchUsers();
    }
    return result;
  }

  async deleteUser(id) {
    const base = this.getApiBase();
    const res = await fetch(`${base}/api/users/${id}/`, { method: 'DELETE' });
    const result = await res.json();
    if (res.ok) {
      await this.fetchUsers();
    }
    return result;
  }

  // =========================================================================
  // FAVORITES & SAVED SEARCHES
  // =========================================================================

  getFavorites() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVORITES)) || [];
    } catch {
      return [];
    }
  }

  isFavorite(propertyId) {
    const favs = this.getFavorites();
    return favs.includes(propertyId);
  }

  toggleFavorite(propertyId) {
    let favs = this.getFavorites();
    const isFav = favs.includes(propertyId);
    if (isFav) {
      favs = favs.filter(id => id !== propertyId);
    } else {
      favs.unshift(propertyId);
    }
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favs));
    this.emit("favorites_updated", { propertyId, isFavorite: !isFav, count: favs.length });
    return !isFav;
  }

  getFavoriteProperties() {
    const favIds = this.getFavorites();
    const all = this.getProperties(false);
    return all.filter(p => favIds.includes(p.id));
  }

  getSavedSearches() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.SAVED_SEARCHES)) || [];
    } catch {
      return [];
    }
  }

  saveSearch(searchParams) {
    const searches = this.getSavedSearches();
    const newSearch = {
      id: "search-" + Date.now(),
      createdAt: new Date().toISOString(),
      alertFrequency: searchParams.alertFrequency || "daily",
      ...searchParams
    };
    searches.unshift(newSearch);
    localStorage.setItem(STORAGE_KEYS.SAVED_SEARCHES, JSON.stringify(searches));
    this.emit("saved_searches_updated", searches);
    return newSearch;
  }

  deleteSavedSearch(id) {
    let searches = this.getSavedSearches();
    searches = searches.filter(s => s.id !== id);
    localStorage.setItem(STORAGE_KEYS.SAVED_SEARCHES, JSON.stringify(searches));
    this.emit("saved_searches_updated", searches);
  }

  // =========================================================================
  // MODERATION QUEUE & SUBMISSIONS
  // =========================================================================

  getModerationQueue() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.MODERATION_QUEUE)) || [];
    } catch {
      return [];
    }
  }

  async fetchModerationQueue() {
    const base = this.getApiBase();
    try {
      const res = await fetch(`${base}/api/properties/?status=all&page_size=200`);
      if (res.ok) {
        const data = await res.json();
        const rawList = Array.isArray(data) ? data : (data.results || []);
        const queue = rawList.map(p => ({
          id: `mod-${p.id}`,
          propertyId: p.id,
          submissionDate: p.created_at || new Date().toISOString(),
          status: p.status,
          moderationNotes: p.moderator_notes || "",
          property: this.normalizeProperty(p)
        }));
        localStorage.setItem(STORAGE_KEYS.MODERATION_QUEUE, JSON.stringify(queue));
        this.emit("moderation_queue_updated", queue);
        return queue;
      }
    } catch (err) {
      console.warn("fetchModerationQueue error:", err);
    }
    return this.getModerationQueue();
  }

  submitForModeration(submissionData) {
    const queue = this.getModerationQueue();
    const newSubmission = {
      id: "sub-" + Date.now(),
      submissionDate: new Date().toISOString(),
      status: "pending",
      moderationNotes: "",
      ...submissionData
    };
    queue.unshift(newSubmission);
    localStorage.setItem(STORAGE_KEYS.MODERATION_QUEUE, JSON.stringify(queue));
    this.emit("moderation_queue_updated", queue);
    return newSubmission;
  }

  updateModerationStatus(submissionId, newStatus, notes = "") {
    const queue = this.getModerationQueue();
    const submission = queue.find(s => s.id === submissionId);
    if (!submission) return false;

    submission.status = newStatus;
    submission.moderationNotes = notes;
    submission.reviewedAt = new Date().toISOString();
    localStorage.setItem(STORAGE_KEYS.MODERATION_QUEUE, JSON.stringify(queue));

    if (newStatus === "approved") {
      const properties = this.getProperties(false);
      const approvedProp = this.normalizeProperty({
        ...submission.property,
        status: "active",
        moderationStatus: "approved",
        is_verified: true
      });
      const idx = properties.findIndex(p => p.id === approvedProp.id);
      if (idx >= 0) properties[idx] = approvedProp;
      else properties.unshift(approvedProp);
      localStorage.setItem(STORAGE_KEYS.PROPERTIES, JSON.stringify(properties));
      this.emit("properties_updated", properties);
    }
    this.emit("moderation_queue_updated", queue);
    return true;
  }

  saveDraft(draftData) {
    try {
      localStorage.setItem(STORAGE_KEYS.SUBMISSION_DRAFT, JSON.stringify({
        data: draftData,
        updatedAt: new Date().toISOString()
      }));
    } catch (e) {
      console.warn("Draft save warning:", e);
    }
  }

  getDraft() {
    try {
      const draft = localStorage.getItem(STORAGE_KEYS.SUBMISSION_DRAFT);
      return draft ? JSON.parse(draft) : null;
    } catch {
      return null;
    }
  }

  clearDraft() {
    localStorage.removeItem(STORAGE_KEYS.SUBMISSION_DRAFT);
  }

  formatPrice(amount, currency = "USD", pricePeriod = null) {
    if (amount === undefined || amount === null) return "Price on Request";
    const formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: 0
    });
    const formatted = formatter.format(amount);
    if (pricePeriod === "month") return `${formatted} / mo`;
    if (pricePeriod === "year") return `${formatted} / yr`;
    if (pricePeriod === "week") return `${formatted} / wk`;
    return formatted;
  }

  formatNumber(val) {
    if (val === undefined || val === null) return "0";
    return new Intl.NumberFormat("en-US").format(val);
  }

  // =========================================================================
  // CONSULTANCY & KNOWLEDGE
  // =========================================================================

  getConsultancyServices() {
    return this.getSeed('INITIAL_CONSULTANCY_SERVICES') || [];
  }

  getConsultants() {
    return this.getSeed('INITIAL_CONSULTANTS') || [];
  }

  getConsultationRequests() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CONSULTATION_REQUESTS);
      return data ? JSON.parse(data) : (this.getSeed('INITIAL_CONSULTATION_REQUESTS') || []);
    } catch {
      return this.getSeed('INITIAL_CONSULTATION_REQUESTS') || [];
    }
  }

  submitConsultationRequest(reqData) {
    const requests = this.getConsultationRequests();
    const newReq = {
      id: "req-" + Date.now(),
      createdAt: new Date().toISOString(),
      status: "pending",
      assignedConsultant: null,
      appointmentDetails: null,
      ...reqData
    };
    requests.unshift(newReq);
    localStorage.setItem(STORAGE_KEYS.CONSULTATION_REQUESTS, JSON.stringify(requests));
    this.emit("consultation_requests_updated", requests);
    return newReq;
  }

  updateConsultationStatus(id, newStatus, appointmentDetails = null, consultant = null) {
    const requests = this.getConsultationRequests();
    const req = requests.find(r => String(r.id) === String(id));
    if (req) {
      req.status = newStatus;
      if (appointmentDetails) req.appointmentDetails = appointmentDetails;
      if (consultant) req.assignedConsultant = consultant;
      localStorage.setItem(STORAGE_KEYS.CONSULTATION_REQUESTS, JSON.stringify(requests));
      this.emit("consultation_requests_updated", requests);
    }
    return req;
  }

  deleteConsultationRequest(id) {
    let requests = this.getConsultationRequests();
    requests = requests.filter(r => String(r.id) !== String(id));
    localStorage.setItem(STORAGE_KEYS.CONSULTATION_REQUESTS, JSON.stringify(requests));
    this.emit("consultation_requests_updated", requests);
    return true;
  }

  getArticles(category = "all", keyword = "") {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ARTICLES);
      let articles = data ? JSON.parse(data) : (this.getSeed('INITIAL_ARTICLES') || []);
      if (category && category !== "all") {
        articles = articles.filter(a => a.category === category || a.type === category);
      }
      if (keyword && keyword.trim()) {
        const q = keyword.toLowerCase().trim();
        articles = articles.filter(a =>
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q)
        );
      }
      return articles;
    } catch {
      return this.getSeed('INITIAL_ARTICLES') || [];
    }
  }

  getArticleById(idOrSlug) {
    const articles = this.getArticles("all");
    return articles.find(a => a.id === idOrSlug || a.slug === idOrSlug) || null;
  }

  getFeaturedArticles() {
    const articles = this.getArticles("all");
    return articles.filter(a => a.isFeatured);
  }

  // =========================================================================
  // PROFESSIONAL APPLICATIONS (Verification Audits)
  // =========================================================================

  getProfessionalApplications(status = "all") {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PROFESSIONAL_APPLICATIONS);
      let apps = data ? JSON.parse(data) : (this.getSeed('INITIAL_PROFESSIONAL_APPLICATIONS') || []);
      if (status && status !== "all") {
        apps = apps.filter(a => a.status === status);
      }
      return apps;
    } catch {
      return this.getSeed('INITIAL_PROFESSIONAL_APPLICATIONS') || [];
    }
  }

  submitProfessionalApplication(appData) {
    const apps = this.getProfessionalApplications("all");
    const newApp = {
      id: "app-pro-" + Date.now(),
      submittedAt: new Date().toISOString(),
      status: "pending_verification",
      verificationNotes: "",
      ...appData
    };
    apps.unshift(newApp);
    localStorage.setItem(STORAGE_KEYS.PROFESSIONAL_APPLICATIONS, JSON.stringify(apps));
    this.emit("professional_applications_updated", apps);
    return newApp;
  }
}

// Global singleton instance
const rootStore = typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : global);
rootStore.PropertyStore = new PropertyStore();

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    PropertyStore,
    propertyStore: rootStore.PropertyStore
  };
}
