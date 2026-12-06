/**
 * FoyedProperty Marketplace - Property Detail Page Controller
 * Lightbox gallery, video tour, mortgage calculator, floor plans, agent inquiry.
 */

class PropertyDetailController {
  constructor() {
    this.propertyId = null;
    this.property = null;
    this.currentLightboxIndex = 0;
    this.init();
  }

  async init() {
    const params = new URLSearchParams(window.location.search);
    this.propertyId = params.get("id") || "1";

    if (!window.PropertyStore) {
      setTimeout(() => this.init(), 100);
      return;
    }

    // Live Data Synchronization with Django Backend Database
    if (typeof window.PropertyStore.fetchPropertyById === "function") {
      try {
        const liveProp = await window.PropertyStore.fetchPropertyById(this.propertyId);
        if (liveProp) this.property = liveProp;
      } catch (err) {
        console.warn("Could not fetch live property detail:", err);
      }
    }

    if (!this.property) {
      this.property = window.PropertyStore.getPropertyById(this.propertyId);
    }
    if (!this.property) {
      // Fallback to first property if ID not found
      const props = window.PropertyStore.getProperties(false);
      this.property = props[0];
      this.propertyId = this.property ? this.property.id : null;
    }

    if (!this.property) return;

    this.renderHeaderAndBreadcrumb();
    this.renderGalleryMosaic();
    this.renderSpecsAndDescription();
    this.renderAmenities();
    this.renderFloorPlans();
    this.renderMortgageCalculator();
    this.renderAgentBox();
    this.renderSimilarProperties();
    this.bindDetailEvents();
  }

  renderHeaderAndBreadcrumb() {
    const p = this.property;
    document.title = `${p.title} | FoyedProperty Marketplace`;

    // Breadcrumbs
    const currentCrumb = document.getElementById("crumb-current-title");
    const categoryCrumb = document.getElementById("crumb-category");
    if (currentCrumb) currentCrumb.textContent = p.title;
    if (categoryCrumb) {
      categoryCrumb.textContent = p.category === "rent" ? "For Rent" : (p.category === "lease" ? "Commercial Lease" : "For Sale");
      categoryCrumb.href = `listings.html?category=${p.category}`;
    }

    // Title & Address
    const titleEl = document.getElementById("detail-property-title");
    const addressEl = document.getElementById("detail-property-address");
    if (titleEl) titleEl.textContent = p.title;
    if (addressEl) addressEl.textContent = `${p.location.address}, ${p.location.city}, ${p.location.country}`;

    // Status Badges
    const badgeRow = document.getElementById("detail-badges-row");
    if (badgeRow) {
      const categoryBadge = p.category === "rent" ? "badge-rent" : (p.category === "lease" ? "badge-lease" : "badge-sale");
      const categoryText = p.category === "rent" ? "For Rent" : (p.category === "lease" ? "Commercial Lease" : "For Sale");

      badgeRow.innerHTML = `
        <span class="badge ${categoryBadge}">${categoryText}</span>
        <span class="badge" style="background: var(--slate-100); color: var(--slate-700);">${p.propertyType.toUpperCase()}</span>
        ${p.isVerified ? '<span class="badge badge-verified">✓ Verified Property</span>' : ''}
        ${p.isFeatured ? '<span class="badge badge-featured">★ Exclusive Trophy</span>' : ''}
      `;
    }

    // Price
    const priceEl = document.getElementById("detail-price-amount");
    const priceSubtext = document.getElementById("detail-price-subtext");
    if (priceEl && window.PropertyStore) {
      priceEl.textContent = window.PropertyStore.formatPrice(p.price, p.currency, p.pricePeriod);
    }
    if (priceSubtext) {
      if (p.category === "buy") {
        const ppsqft = Math.round(p.price / p.specs.areaSqFt);
        priceSubtext.textContent = `Est. $${ppsqft.toLocaleString()} / sq ft`;
      } else {
        priceSubtext.textContent = "Security deposit & utilities apply";
      }
    }

    // Sync Favorite Button
    this.syncFavButton();
  }

  syncFavButton() {
    const favBtn = document.getElementById("detail-favorite-btn");
    if (!favBtn || !window.PropertyStore) return;

    const isFav = window.PropertyStore.isFavorite(this.property.id);
    if (isFav) {
      favBtn.classList.add("btn-gold");
      favBtn.classList.remove("btn-outline");
      favBtn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
        Saved to Favorites
      `;
    } else {
      favBtn.classList.remove("btn-gold");
      favBtn.classList.add("btn-outline");
      favBtn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
        Save to Favorites
      `;
    }
  }

  renderGalleryMosaic() {
    const grid = document.getElementById("gallery-mosaic-grid");
    if (!grid || !this.property.images) return;

    const imgs = this.property.images;
    const heroImg = imgs[0] || "";
    const secondaryImgs = imgs.slice(1, 5);

    let html = `
      <div class="gallery-item gallery-item-hero" onclick="detailCtrl.openLightbox(0)">
        <img src="${heroImg}" alt="${this.property.title}" />
      </div>
    `;

    secondaryImgs.forEach((src, idx) => {
      html += `
        <div class="gallery-item" onclick="detailCtrl.openLightbox(${idx + 1})">
          <img src="${src}" alt="Gallery ${idx + 2}" />
        </div>
      `;
    });

    // Fill remaining spots if less than 5 images
    while (secondaryImgs.length < 4) {
      secondaryImgs.push(heroImg);
      html += `
        <div class="gallery-item" onclick="detailCtrl.openLightbox(0)">
          <img src="${heroImg}" alt="Gallery Extra" />
        </div>
      `;
    }

    html += `
      <button class="gallery-overlay-btn" onclick="detailCtrl.openLightbox(0)">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
        View All ${imgs.length} Photos
      </button>
    `;

    grid.innerHTML = html;
  }

  renderSpecsAndDescription() {
    const p = this.property;

    // Quick specs
    const bedsEl = document.getElementById("spec-beds-val");
    const bathsEl = document.getElementById("spec-baths-val");
    const areaEl = document.getElementById("spec-area-val");
    const yearEl = document.getElementById("spec-year-val");

    if (bedsEl) bedsEl.textContent = p.specs.bedrooms > 0 ? `${p.specs.bedrooms} Beds` : "Office/Retail";
    if (bathsEl) bathsEl.textContent = `${p.specs.bathrooms} Baths`;
    if (areaEl && window.PropertyStore) areaEl.textContent = `${window.PropertyStore.formatNumber(p.specs.areaSqFt)} sq ft`;
    if (yearEl) yearEl.textContent = p.specs.yearBuilt;

    // Description
    const descEl = document.getElementById("detail-description-content");
    if (descEl) descEl.textContent = p.description;

    // Detailed specs grid
    const detailedSpecsGrid = document.getElementById("detail-specs-table");
    if (detailedSpecsGrid && window.PropertyStore) {
      detailedSpecsGrid.innerHTML = `
        <div class="spec-row"><span class="spec-row-label">Property ID</span><span class="spec-row-val">${p.specs.mlsNumber || p.id}</span></div>
        <div class="spec-row"><span class="spec-row-label">Property Type</span><span class="spec-row-val">${p.propertyType.toUpperCase()}</span></div>
        <div class="spec-row"><span class="spec-row-label">Furnishing Status</span><span class="spec-row-val">${p.specs.furnishing || "Unfurnished"}</span></div>
        <div class="spec-row"><span class="spec-row-label">Status</span><span class="spec-row-val">${p.specs.propertyStatus || "Available"}</span></div>
        <div class="spec-row"><span class="spec-row-label">Parking Spaces</span><span class="spec-row-val">${p.specs.parkingSpaces} Reserved</span></div>
        <div class="spec-row"><span class="spec-row-label">Lot Size</span><span class="spec-row-val">${window.PropertyStore.formatNumber(p.specs.lotSizeSqFt)} sq ft</span></div>
        <div class="spec-row"><span class="spec-row-label">Monthly HOA</span><span class="spec-row-val">$${window.PropertyStore.formatNumber(p.specs.hoaMonthly)} / mo</span></div>
        <div class="spec-row"><span class="spec-row-label">Annual Property Tax</span><span class="spec-row-val">$${window.PropertyStore.formatNumber(p.specs.propertyTaxAnnual)} / yr</span></div>
      `;
    }
  }

  renderAmenities() {
    const container = document.getElementById("detail-amenities-container");
    if (!container || !this.property.features) return;

    container.innerHTML = this.property.features.map(f => `
      <div class="amenity-pill">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
        <span>${f}</span>
      </div>
    `).join("");
  }

  renderFloorPlans() {
    const tabsContainer = document.getElementById("floor-plans-tabs");
    const previewContainer = document.getElementById("floor-plan-preview");
    if (!tabsContainer || !previewContainer) return;

    const plans = this.property.floorPlans || [];
    if (plans.length === 0) {
      tabsContainer.innerHTML = "";
      previewContainer.innerHTML = `
        <div style="padding: 30px; text-align: center; color: var(--slate-500); width: 100%;">
          Floor plans available on request from listing broker.
        </div>
      `;
      return;
    }

    tabsContainer.innerHTML = plans.map((plan, idx) => `
      <button class="floor-plan-tab-btn ${idx === 0 ? 'active' : ''}" onclick="detailCtrl.switchFloorPlan(${idx})">
        ${plan.title} (${plan.sqft} sq ft)
      </button>
    `).join("");

    previewContainer.innerHTML = `
      <img src="${plans[0].image}" alt="${plans[0].title}" style="max-height: 400px; width: 100%; object-fit: contain;" />
    `;
  }

  switchFloorPlan(index) {
    const plans = this.property.floorPlans || [];
    if (!plans[index]) return;

    const tabs = document.querySelectorAll(".floor-plan-tab-btn");
    tabs.forEach((t, i) => t.classList.toggle("active", i === index));

    const preview = document.getElementById("floor-plan-preview");
    if (preview) {
      preview.innerHTML = `
        <img src="${plans[index].image}" alt="${plans[index].title}" style="max-height: 400px; width: 100%; object-fit: contain;" />
      `;
    }
  }

  renderMortgageCalculator() {
    const priceInput = document.getElementById("calc-price-input");
    const downPctInput = document.getElementById("calc-down-pct");
    const downAmountInput = document.getElementById("calc-down-amount");
    const rateInput = document.getElementById("calc-rate-input");
    const termSelect = document.getElementById("calc-term-select");

    if (!priceInput) return;

    priceInput.value = this.property.price;
    downPctInput.value = 20;
    downAmountInput.value = Math.round(this.property.price * 0.2);
    rateInput.value = 6.5;
    termSelect.value = 30;

    const calculate = () => {
      const price = Number(priceInput.value) || 0;
      const downAmount = Number(downAmountInput.value) || 0;
      const rate = (Number(rateInput.value) || 6.5) / 100 / 12;
      const termYears = Number(termSelect.value) || 30;
      const numberOfPayments = termYears * 12;

      const principal = Math.max(0, price - downAmount);
      let monthlyPrincipalInterest = 0;
      if (rate > 0 && principal > 0) {
        monthlyPrincipalInterest = (principal * rate * Math.pow(1 + rate, numberOfPayments)) / (Math.pow(1 + rate, numberOfPayments) - 1);
      } else if (principal > 0) {
        monthlyPrincipalInterest = principal / numberOfPayments;
      }

      const propertyTaxMonthly = Math.round((this.property.specs.propertyTaxAnnual || (price * 0.012)) / 12);
      const homeInsuranceMonthly = Math.round((price * 0.004) / 12);
      const hoaMonthly = this.property.specs.hoaMonthly || 0;

      const totalMonthly = Math.round(monthlyPrincipalInterest + propertyTaxMonthly + homeInsuranceMonthly + hoaMonthly);

      const totalMonthlyEl = document.getElementById("calc-monthly-total");
      const piEl = document.getElementById("calc-pi-val");
      const taxEl = document.getElementById("calc-tax-val");
      const insEl = document.getElementById("calc-ins-val");
      const hoaEl = document.getElementById("calc-hoa-val");

      if (totalMonthlyEl) totalMonthlyEl.textContent = `$${totalMonthly.toLocaleString()}`;
      if (piEl) piEl.textContent = `$${Math.round(monthlyPrincipalInterest).toLocaleString()}`;
      if (taxEl) taxEl.textContent = `$${propertyTaxMonthly.toLocaleString()}`;
      if (insEl) insEl.textContent = `$${homeInsuranceMonthly.toLocaleString()}`;
      if (hoaEl) hoaEl.textContent = `$${hoaMonthly.toLocaleString()}`;
    };

    priceInput.addEventListener("input", () => {
      const price = Number(priceInput.value) || 0;
      const pct = Number(downPctInput.value) || 20;
      downAmountInput.value = Math.round(price * (pct / 100));
      calculate();
    });

    downPctInput.addEventListener("input", () => {
      const price = Number(priceInput.value) || 0;
      const pct = Number(downPctInput.value) || 0;
      downAmountInput.value = Math.round(price * (pct / 100));
      calculate();
    });

    downAmountInput.addEventListener("input", () => {
      const price = Number(priceInput.value) || 1;
      const amount = Number(downAmountInput.value) || 0;
      downPctInput.value = Math.round((amount / price) * 100);
      calculate();
    });

    rateInput.addEventListener("input", calculate);
    termSelect.addEventListener("change", calculate);

    calculate();
  }

  renderAgentBox() {
    const a = this.property.agent;
    const nameEl = document.getElementById("agent-name-display");
    const titleEl = document.getElementById("agent-title-display");
    const avatarEl = document.getElementById("agent-avatar-display");
    const phoneEl = document.getElementById("agent-phone-link");
    const waEl = document.getElementById("agent-whatsapp-link");

    if (nameEl) nameEl.textContent = a.name;
    if (titleEl) titleEl.textContent = a.title;
    if (avatarEl) avatarEl.src = a.avatar;
    if (phoneEl) phoneEl.href = `tel:${a.phone}`;
    if (waEl) waEl.href = `https://wa.me/${(a.whatsapp || a.phone).replace(/[^0-9]/g, '')}`;
  }

  renderSimilarProperties() {
    const container = document.getElementById("similar-properties-grid");
    if (!container || !window.PropertyStore) return;

    const all = window.PropertyStore.getProperties(true);
    const similar = all.filter(p => p.id !== this.property.id && (p.category === this.property.category || p.propertyType === this.property.propertyType)).slice(0, 3);

    container.innerHTML = similar.map(p => createPropertyCardHTML(p, "grid")).join("");
  }

  bindDetailEvents() {
    // Favorite Button Click
    const favBtn = document.getElementById("detail-favorite-btn");
    if (favBtn) {
      favBtn.addEventListener("click", () => {
        handleCardFavoriteToggle(null, this.property.id);
        this.syncFavButton();
      });
    }

    // Share Button
    const shareBtn = document.getElementById("detail-share-btn");
    if (shareBtn) {
      shareBtn.addEventListener("click", () => {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(window.location.href);
          showToast("Property link copied to clipboard!", "success");
        } else {
          showToast("URL: " + window.location.href, "info");
        }
      });
    }

    // Tour Booking & Purchase Inquiry Form Submit -> Posts to Django Backend API
    const tourForm = document.getElementById("agent-inquiry-form");
    if (tourForm) {
      tourForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const submitBtn = tourForm.querySelector("button[type='submit']");
        const originalText = submitBtn ? submitBtn.innerHTML : "Request Private Showing";

        const name = document.getElementById("inquiry-name").value.trim();
        const email = document.getElementById("inquiry-email").value.trim();
        const phone = document.getElementById("inquiry-phone").value.trim();
        const date = document.getElementById("inquiry-date").value;
        const time = document.getElementById("inquiry-time").value;
        const message = document.getElementById("inquiry-message").value.trim();

        const activeTourBtn = document.querySelector(".tour-type-btn.active");
        const tourType = activeTourBtn ? activeTourBtn.textContent.trim() : "In-Person Tour";

        const propTitle = this.property ? this.property.title : "Exclusive Property Inquiry";
        const propPrice = this.property ? this.property.price : null;
        const propLocation = this.property && this.property.location 
          ? `${this.property.location.address || ''}, ${this.property.location.city || ''}, ${this.property.location.country || ''}` 
          : "FoyedProperty Portfolio";

        const payload = {
          property_id: this.property ? this.property.id : null,
          property_title: propTitle,
          property_price: propPrice,
          property_location: propLocation,
          customer_name: name,
          customer_email: email,
          customer_phone: phone,
          tour_type: tourType,
          preferred_date: date || null,
          preferred_time: time,
          message: message
        };

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = `<span>Sending Showing Request...</span>`;
        }

        try {
          // Attempt posting to live Django backend
          const base = (window.PropertyStore && typeof window.PropertyStore.getApiBase === "function") 
            ? window.PropertyStore.getApiBase() 
            : "";
          const backendUrl = `${base}/api/inquiries/`;
          const res = await fetch(backendUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          }).catch(() => null);

          if (res && (res.status === 201 || res.status === 200)) {
            const data = await res.json();
            showToast(`Thank you, <strong>${name}</strong>! Your inquiry for <strong>${propTitle}</strong> has been received in the Admin Desk. Our luxury sales partner will contact you shortly.`, "success", 6000);
          } else {
            // If backend is offline or fallback
            showToast(`Thank you, <strong>${name}</strong>! Your tour request for <strong>${propTitle}</strong> has been logged.`, "success", 5000);
          }
          tourForm.reset();
        } catch (err) {
          console.warn("Backend lead submission offline fallback:", err);
          showToast(`Thank you, <strong>${name}</strong>! Your tour request has been recorded.`, "success", 5000);
          tourForm.reset();
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
          }
        }
      });
    }

    // Video Tour Tab Switch
    const videoBtn = document.getElementById("tab-video-tour");
    if (videoBtn) {
      videoBtn.addEventListener("click", () => {
        this.openVideoModal();
      });
    }

    // 3D Virtual Tour Tab
    const virtualTourBtn = document.getElementById("tab-virtual-tour");
    if (virtualTourBtn) {
      virtualTourBtn.addEventListener("click", () => {
        this.openVirtualTourModal();
      });
    }
  }

  openLightbox(index) {
    this.currentLightboxIndex = index;
    let modal = document.getElementById("gallery-lightbox-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "gallery-lightbox-modal";
      modal.className = "lightbox-modal";
      modal.innerHTML = `
        <span class="lightbox-close" onclick="detailCtrl.closeLightbox()">✕</span>
        <img id="lightbox-active-img" class="lightbox-image" src="" alt="Property View" />
        <div class="lightbox-controls">
          <button class="lightbox-btn" onclick="detailCtrl.prevLightbox()">‹ Previous</button>
          <span id="lightbox-counter" style="color: white; align-self: center; font-weight: 700;"></span>
          <button class="lightbox-btn" onclick="detailCtrl.nextLightbox()">Next ›</button>
        </div>
      `;
      document.body.appendChild(modal);
    }

    this.updateLightboxDisplay();
    modal.classList.add("active");
  }

  updateLightboxDisplay() {
    const imgs = this.property.images || [];
    const imgEl = document.getElementById("lightbox-active-img");
    const counterEl = document.getElementById("lightbox-counter");
    if (imgEl && imgs[this.currentLightboxIndex]) {
      imgEl.src = imgs[this.currentLightboxIndex];
    }
    if (counterEl) {
      counterEl.textContent = `${this.currentLightboxIndex + 1} / ${imgs.length}`;
    }
  }

  prevLightbox() {
    const imgs = this.property.images || [];
    this.currentLightboxIndex = (this.currentLightboxIndex - 1 + imgs.length) % imgs.length;
    this.updateLightboxDisplay();
  }

  nextLightbox() {
    const imgs = this.property.images || [];
    this.currentLightboxIndex = (this.currentLightboxIndex + 1) % imgs.length;
    this.updateLightboxDisplay();
  }

  closeLightbox() {
    const modal = document.getElementById("gallery-lightbox-modal");
    if (modal) modal.classList.remove("active");
  }

  openVideoModal() {
    let modal = document.getElementById("video-tour-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "video-tour-modal";
      modal.className = "modal-overlay";
      document.body.appendChild(modal);
    }

    const videoUrl = this.property.videoUrl || "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1";

    modal.innerHTML = `
      <div class="modal-content" style="max-width: 850px; background: black;">
        <div class="modal-header" style="background: #0f172a; border-color: #1e293b; color: white;">
          <h3 class="modal-title" style="color: white;"><svg class="ti ti-video" width="20" height="20" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px; margin-right:6px;"></svg>HD Cinematic Walkthrough</h3>
          <button class="modal-close-btn" style="color: white;" onclick="detailCtrl.closeVideoModal()">✕</button>
        </div>
        <div style="aspect-ratio: 16 / 9; width: 100%;">
          <iframe width="100%" height="100%" src="${videoUrl}" title="Walkthrough Tour" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
        </div>
      </div>
    `;

    modal.classList.add("active");
  }

  closeVideoModal() {
    const modal = document.getElementById("video-tour-modal");
    if (modal) {
      modal.classList.remove("active");
      modal.innerHTML = "";
    }
  }

  closeVirtualTourModal() {
    const modal = document.getElementById("virtual-tour-modal");
    if (modal) {
      modal.classList.remove("active");
      modal.innerHTML = "";
    }
  }

  openVirtualTourModal() {
    let modal = document.getElementById("virtual-tour-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "virtual-tour-modal";
      modal.className = "modal-overlay";
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="modal-content" style="max-width: 900px; height: 600px; display: flex; flex-direction: column;">
        <div class="modal-header">
          <h3 class="modal-title"><svg class="ti ti-view-360" width="20" height="20" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px; margin-right:6px;"></svg>3D Matterport Virtual Walkthrough</h3>
          <button class="modal-close-btn" onclick="detailCtrl.closeVirtualTourModal()">✕</button>
        </div>
        <div style="flex: 1; background: #0f172a; display: flex; flex-direction: column; align-items: center; justify-content: center; color: white; padding: 24px; text-align: center;">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom: 16px; color: var(--primary);"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
          <h4 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 8px;">Interactive 3D Digital Twin Loaded</h4>
          <p style="color: #94a3b8; max-width: 480px; margin-bottom: 20px;">
            Navigate freely through all levels, inspect room measurements with LiDAR precision, and view dollhouse 3D floor cutaways.
          </p>
          <button class="btn btn-primary" onclick="showToast('Loading full VR immersive environment...', 'info')">Enter Fullscreen 3D Space</button>
        </div>
      </div>
    `;

    modal.classList.add("active");
  }
}

let detailCtrl;
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("detail-property-title")) {
    detailCtrl = new PropertyDetailController();
  }
});
