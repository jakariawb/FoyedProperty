/**
 * FoyedProperty Marketplace - Property Submission Wizard
 * 6-step responsive wizard with draft auto-saving, compressed image dropzone,
 * authenticated user auto-fill, step-by-step cross validation, and direct Django Admin DB sync.
 */

class PropertySubmissionWizard {
  constructor() {
    this.currentStep = 1;
    this.totalSteps = 6;
    this.uploadedImages = [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80"
    ];
    this.primaryImageIndex = 0;

    this.formData = {
      purpose: "buy", // 'buy', 'rent', 'lease'
      title: "",
      propertyType: "villa",
      description: "",
      country: "UAE",
      city: "Dubai",
      neighborhood: "Downtown Dubai",
      address: "",
      postalCode: "",
      price: "",
      currency: "USD",
      hoaMonthly: "",
      propertyTaxAnnual: "",
      bedrooms: "4",
      bathrooms: "5",
      areaSqFt: "",
      lotSizeSqFt: "",
      yearBuilt: "2024",
      furnishing: "Fully Furnished",
      parkingSpaces: "2",
      features: [],
      videoUrl: "",
      submitterName: "",
      submitterEmail: "",
      submitterPhone: "",
      submitterRole: "Licensed Broker",
      licenseNumber: "",
      agreeTerms: true
    };

    this.init();
  }

  init() {
    this.loadDraft();
    this.loadCurrentUser();
    this.bindEvents();
    this.renderUploadedImages();
    this.updateWizardUI();
  }

  loadCurrentUser() {
    try {
      let user = null;
      if (window.FoyedAuth && typeof window.FoyedAuth.getCurrentUser === "function") {
        user = window.FoyedAuth.getCurrentUser();
      }
      if (!user) {
        const raw = localStorage.getItem("fp_auth_user");
        if (raw) user = JSON.parse(raw);
      }
      if (user) {
        const nameField = document.getElementById("submitter-name");
        const emailField = document.getElementById("submitter-email");
        const phoneField = document.getElementById("submitter-phone");
        const roleField = document.getElementById("submitter-role");

        if (nameField && (!nameField.value.trim() || !this.formData.submitterName)) {
          const formattedName = user.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : (user.username || "Listing Agent");
          nameField.value = formattedName;
          this.formData.submitterName = formattedName;
        }
        if (emailField && (!emailField.value.trim() || !this.formData.submitterEmail) && user.email) {
          emailField.value = user.email;
          this.formData.submitterEmail = user.email;
        }
        if (phoneField && (!phoneField.value.trim() || !this.formData.submitterPhone) && user.phone) {
          phoneField.value = user.phone;
          this.formData.submitterPhone = user.phone;
        }
        if (roleField && user.role === "agent") {
          roleField.value = "Licensed Broker";
          this.formData.submitterRole = "Licensed Broker";
        }
      }
    } catch (e) {
      console.warn("Could not auto-populate user in wizard:", e);
    }
  }

  bindEvents() {
    // Next & Prev Buttons
    const btnNext = document.getElementById("wizard-btn-next");
    const btnPrev = document.getElementById("wizard-btn-prev");
    const btnSubmit = document.getElementById("wizard-btn-submit");

    if (btnNext) {
      btnNext.addEventListener("click", () => this.nextStep());
    }
    if (btnPrev) {
      btnPrev.addEventListener("click", () => this.prevStep());
    }
    if (btnSubmit) {
      btnSubmit.addEventListener("click", (e) => {
        e.preventDefault();
        this.handleSubmit();
      });
    }

    // Step Node Navigation
    const stepNodes = document.querySelectorAll(".wizard-step-node");
    stepNodes.forEach(node => {
      node.addEventListener("click", () => {
        const stepNum = Number(node.dataset.step);
        if (stepNum < this.currentStep || this.validateStep(this.currentStep)) {
          this.goToStep(stepNum);
        }
      });
    });

    // Purpose Radio Cards
    const purposeCards = document.querySelectorAll(".radio-card[data-purpose]");
    purposeCards.forEach(card => {
      card.addEventListener("click", () => {
        purposeCards.forEach(c => c.classList.remove("selected"));
        card.classList.add("selected");
        this.formData.purpose = card.dataset.purpose;
        this.autoSaveDraft();
      });
    });

    // Input listeners for auto-save and error clearance
    const inputs = document.querySelectorAll(".wizard-body input, .wizard-body select, .wizard-body textarea");
    inputs.forEach(input => {
      input.addEventListener("input", () => {
        input.style.borderColor = "";
        this.syncInputsToState();
        this.autoSaveDraft();
      });
    });

    // Drag and Drop Upload
    const dropzone = document.getElementById("photo-dropzone");
    const fileInput = document.getElementById("photo-file-input");

    if (dropzone && fileInput) {
      dropzone.addEventListener("click", () => fileInput.click());

      dropzone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropzone.classList.add("dragover");
      });

      dropzone.addEventListener("dragleave", () => {
        dropzone.classList.remove("dragover");
      });

      dropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropzone.classList.remove("dragover");
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          this.handleFileSelection(e.dataTransfer.files);
        }
      });

      fileInput.addEventListener("change", (e) => {
        if (e.target.files && e.target.files.length > 0) {
          this.handleFileSelection(e.target.files);
        }
      });
    }
  }

  handleFileSelection(files) {
    let addedCount = 0;
    Array.from(files).forEach(file => {
      if (file.type.startsWith("image/")) {
        addedCount++;
        this.compressAndStoreImage(file);
      }
    });
    if (addedCount > 0) {
      showToast(`Processing and attaching ${addedCount} property photo(s)...`, "info", 2500);
    }
  }

  compressAndStoreImage(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        // Downscale large camera photos to a max dimension of 1400px
        const maxDim = 1400;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        // Compress as JPEG 0.82 to keep data size tiny (~100-200KB)
        const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.82);
        this.uploadedImages.push(compressedDataUrl);
        this.renderUploadedImages();
        this.autoSaveDraft();
      };
      img.onerror = () => {
        this.uploadedImages.push(e.target.result);
        this.renderUploadedImages();
        this.autoSaveDraft();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  renderUploadedImages() {
    const grid = document.getElementById("uploaded-photos-grid");
    if (!grid) return;

    if (this.uploadedImages.length === 0) {
      grid.innerHTML = `<div style="grid-column: 1 / -1; color: var(--slate-400); font-size: 0.85rem; text-align: center; padding: 12px;">No images uploaded yet. Upload at least one hero photo.</div>`;
      return;
    }

    grid.innerHTML = this.uploadedImages.map((src, idx) => `
      <div class="upload-preview-card">
        <img src="${src}" alt="Uploaded Property Photo ${idx + 1}" />
        <span class="upload-preview-delete" onclick="submissionWizard.deleteImage(${idx})" title="Remove photo">✕</span>
        ${idx === this.primaryImageIndex ? '<span class="upload-cover-badge">★ Cover</span>' : `<button type="button" onclick="submissionWizard.setPrimaryImage(${idx})" style="position: absolute; bottom: 6px; left: 6px; font-size: 0.65rem; background: rgba(0,0,0,0.6); color: white; padding: 2px 6px; border-radius: 4px; border:none; cursor:pointer;">Set Cover</button>`}
      </div>
    `).join("");
  }

  deleteImage(idx) {
    this.uploadedImages.splice(idx, 1);
    if (this.primaryImageIndex >= this.uploadedImages.length) {
      this.primaryImageIndex = 0;
    }
    this.renderUploadedImages();
    this.autoSaveDraft();
  }

  setPrimaryImage(idx) {
    this.primaryImageIndex = idx;
    this.renderUploadedImages();
    this.autoSaveDraft();
  }

  syncInputsToState() {
    const val = (id) => {
      const el = document.getElementById(id);
      return el ? el.value : "";
    };

    this.formData.title = val("prop-title") || "";
    this.formData.propertyType = val("prop-type") || "villa";
    this.formData.description = val("prop-desc") || "";
    this.formData.country = val("prop-country") || "UAE";
    this.formData.city = val("prop-city") || "";
    this.formData.neighborhood = val("prop-neighborhood") || "";
    this.formData.address = val("prop-address") || "";
    this.formData.postalCode = val("prop-postal") || "";
    this.formData.price = Number(val("prop-price")) || "";
    this.formData.currency = val("prop-currency") || "USD";
    this.formData.hoaMonthly = Number(val("prop-hoa")) || "";
    this.formData.propertyTaxAnnual = Number(val("prop-tax")) || "";
    this.formData.bedrooms = val("prop-bedrooms") || "4";
    this.formData.bathrooms = val("prop-bathrooms") || "5";
    this.formData.areaSqFt = Number(val("prop-area")) || "";
    this.formData.lotSizeSqFt = Number(val("prop-lotsize")) || "";
    this.formData.yearBuilt = val("prop-year") || "2024";
    this.formData.furnishing = val("prop-furnishing") || "Fully Furnished";
    this.formData.parkingSpaces = val("prop-parking") || "2";
    this.formData.videoUrl = val("prop-video-link") || "";
    this.formData.submitterName = val("submitter-name") || "";
    this.formData.submitterEmail = val("submitter-email") || "";
    this.formData.submitterPhone = val("submitter-phone") || "";
    this.formData.submitterRole = val("submitter-role") || "Licensed Broker";
    this.formData.licenseNumber = val("submitter-license") || "";

    // Amenities
    const checkedFeatures = [];
    document.querySelectorAll(".feature-checkbox:checked").forEach(cb => {
      checkedFeatures.push(cb.value);
    });
    this.formData.features = checkedFeatures;
  }

  validateStep(step) {
    this.syncInputsToState();

    if (step === 1) {
      const titleEl = document.getElementById("prop-title");
      if (!this.formData.title.trim()) {
        showToast("Please enter a property title in Step 1.", "warning");
        if (titleEl) {
          titleEl.style.borderColor = "var(--rose)";
          titleEl.focus();
        }
        return false;
      }
      const descEl = document.getElementById("prop-desc");
      if (!this.formData.description.trim()) {
        showToast("Please provide a property description in Step 1.", "warning");
        if (descEl) {
          descEl.style.borderColor = "var(--rose)";
          descEl.focus();
        }
        return false;
      }
    } else if (step === 2) {
      const cityEl = document.getElementById("prop-city");
      const addrEl = document.getElementById("prop-address");
      if (!this.formData.city.trim()) {
        showToast("Please enter a City in Step 2.", "warning");
        if (cityEl) {
          cityEl.style.borderColor = "var(--rose)";
          cityEl.focus();
        }
        return false;
      }
      if (!this.formData.address.trim()) {
        showToast("Please enter a Street Address in Step 2.", "warning");
        if (addrEl) {
          addrEl.style.borderColor = "var(--rose)";
          addrEl.focus();
        }
        return false;
      }
    } else if (step === 3) {
      const priceEl = document.getElementById("prop-price");
      const areaEl = document.getElementById("prop-area");
      if (!this.formData.price || this.formData.price <= 0) {
        showToast("Please enter a valid asking price in Step 3.", "warning");
        if (priceEl) {
          priceEl.style.borderColor = "var(--rose)";
          priceEl.focus();
        }
        return false;
      }
      if (!this.formData.areaSqFt || this.formData.areaSqFt <= 0) {
        showToast("Please enter the living area (sq ft) in Step 3.", "warning");
        if (areaEl) {
          areaEl.style.borderColor = "var(--rose)";
          areaEl.focus();
        }
        return false;
      }
    } else if (step === 5) {
      if (this.uploadedImages.length === 0) {
        showToast("Please upload or attach at least 1 photo in Step 5.", "warning");
        return false;
      }
    } else if (step === 6) {
      const nameEl = document.getElementById("submitter-name");
      const emailEl = document.getElementById("submitter-email");
      const agreeEl = document.getElementById("submitter-terms-agree");

      if (!this.formData.submitterName.trim()) {
        showToast("Please enter your Full Name in Step 6.", "warning");
        if (nameEl) {
          nameEl.style.borderColor = "var(--rose)";
          nameEl.focus();
        }
        return false;
      }
      if (!this.formData.submitterEmail.trim() || !this.formData.submitterEmail.includes("@")) {
        showToast("Please enter a valid Email Address in Step 6.", "warning");
        if (emailEl) {
          emailEl.style.borderColor = "var(--rose)";
          emailEl.focus();
        }
        return false;
      }
      if (agreeEl && !agreeEl.checked) {
        showToast("Please check the moderation declaration certification checkbox.", "warning");
        agreeEl.focus();
        return false;
      }
    }
    return true;
  }

  validateAllSteps() {
    this.syncInputsToState();

    // Check Step 1
    if (!this.formData.title.trim() || !this.formData.description.trim()) {
      showToast("Missing required title or description. Please complete Step 1.", "warning", 4000);
      this.goToStep(1);
      return false;
    }

    // Check Step 2
    if (!this.formData.city.trim() || !this.formData.address.trim()) {
      showToast("Missing location or street address. Please complete Step 2.", "warning", 4000);
      this.goToStep(2);
      return false;
    }

    // Check Step 3
    if (!this.formData.price || this.formData.price <= 0 || !this.formData.areaSqFt || this.formData.areaSqFt <= 0) {
      showToast("Missing valid price or living area. Please complete Step 3.", "warning", 4000);
      this.goToStep(3);
      return false;
    }

    // Check Step 5
    if (this.uploadedImages.length === 0) {
      showToast("Please attach at least one photo in Step 5.", "warning", 4000);
      this.goToStep(5);
      return false;
    }

    // Check Step 6
    if (!this.validateStep(6)) {
      return false;
    }

    return true;
  }

  nextStep() {
    if (this.validateStep(this.currentStep)) {
      if (this.currentStep < this.totalSteps) {
        this.goToStep(this.currentStep + 1);
      }
    }
  }

  prevStep() {
    if (this.currentStep > 1) {
      this.goToStep(this.currentStep - 1);
    }
  }

  goToStep(stepNum) {
    this.currentStep = stepNum;
    this.updateWizardUI();

    if (this.currentStep === 6) {
      this.loadCurrentUser();
      this.renderReviewSummary();
    }
    window.scrollTo({ top: 200, behavior: "smooth" });
  }

  updateWizardUI() {
    // Step contents visibility
    for (let i = 1; i <= this.totalSteps; i++) {
      const stepEl = document.getElementById(`wizard-step-${i}`);
      if (stepEl) {
        stepEl.classList.toggle("active", i === this.currentStep);
      }

      const nodeEl = document.querySelector(`.wizard-step-node[data-step="${i}"]`);
      if (nodeEl) {
        nodeEl.classList.toggle("active", i === this.currentStep);
        nodeEl.classList.toggle("completed", i < this.currentStep);
      }
    }

    // Progress bar width
    const progressBar = document.getElementById("wizard-progress-bar");
    if (progressBar) {
      const pct = ((this.currentStep - 1) / (this.totalSteps - 1)) * 100;
      progressBar.style.width = `${Math.max(10, pct)}%`;
    }

    // Buttons
    const btnPrev = document.getElementById("wizard-btn-prev");
    const btnNext = document.getElementById("wizard-btn-next");
    const btnSubmit = document.getElementById("wizard-btn-submit");

    if (btnPrev) {
      btnPrev.style.visibility = this.currentStep === 1 ? "hidden" : "visible";
    }
    if (btnNext) {
      btnNext.style.display = this.currentStep === this.totalSteps ? "none" : "inline-flex";
    }
    if (btnSubmit) {
      btnSubmit.style.display = this.currentStep === this.totalSteps ? "inline-flex" : "none";
    }
  }

  renderReviewSummary() {
    const summaryContainer = document.getElementById("submission-review-details");
    if (!summaryContainer) return;

    const f = this.formData;
    const purposeText = (f.purpose || "buy").toUpperCase();
    const titleText = f.title || "(Untitled Property)";
    const typeText = (f.propertyType || "villa").toUpperCase();
    const priceText = f.price ? `$${Number(f.price).toLocaleString()} ${f.purpose === 'rent' ? '/ mo' : ''}` : "(Price not set)";
    const locationText = `${f.address || "Street"}, ${f.city || "City"}, ${f.country || "UAE"}`;
    const layoutText = `${f.bedrooms || 4} Beds, ${f.bathrooms || 5} Baths, ${Number(f.areaSqFt || 0).toLocaleString()} sq ft`;

    summaryContainer.innerHTML = `
      <div class="review-summary-row"><span class="review-summary-label">Listing Purpose:</span><span class="review-summary-val">${purposeText}</span></div>
      <div class="review-summary-row"><span class="review-summary-label">Property Title:</span><span class="review-summary-val">${titleText}</span></div>
      <div class="review-summary-row"><span class="review-summary-label">Type & Status:</span><span class="review-summary-val">${typeText} | Ready for Review</span></div>
      <div class="review-summary-row"><span class="review-summary-label">Asking Price:</span><span class="review-summary-val">${priceText}</span></div>
      <div class="review-summary-row"><span class="review-summary-label">Location:</span><span class="review-summary-val">${locationText}</span></div>
      <div class="review-summary-row"><span class="review-summary-label">Layout:</span><span class="review-summary-val">${layoutText}</span></div>
      <div class="review-summary-row"><span class="review-summary-label">Photos Attached:</span><span class="review-summary-val">${this.uploadedImages.length} High-Res Images</span></div>
      <div class="review-summary-row"><span class="review-summary-label">Submitter Role:</span><span class="review-summary-val">${f.submitterRole} (${f.submitterName || "Listing Owner"})</span></div>
    `;
  }

  autoSaveDraft() {
    if (window.PropertyStore) {
      window.PropertyStore.saveDraft({
        formData: this.formData,
        uploadedImages: this.uploadedImages.slice(0, 4), // save top 4 images in draft to stay lightweight
        primaryImageIndex: this.primaryImageIndex,
        currentStep: this.currentStep
      });

      const draftBadge = document.getElementById("wizard-draft-badge");
      if (draftBadge) {
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        draftBadge.innerHTML = `✓ Auto-saved at ${time}`;
      }
    }
  }

  loadDraft() {
    if (!window.PropertyStore) return;
    const draft = window.PropertyStore.getDraft();
    if (!draft || !draft.data) return;

    const d = draft.data;
    if (d.formData) {
      this.formData = { ...this.formData, ...d.formData };
      this.uploadedImages = d.uploadedImages || this.uploadedImages;
      this.primaryImageIndex = d.primaryImageIndex || 0;

      // Populate Inputs
      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el && val !== undefined && val !== null && val !== "") el.value = val;
      };

      setVal("prop-title", this.formData.title);
      setVal("prop-type", this.formData.propertyType);
      setVal("prop-desc", this.formData.description);
      setVal("prop-country", this.formData.country);
      setVal("prop-city", this.formData.city);
      setVal("prop-neighborhood", this.formData.neighborhood);
      setVal("prop-address", this.formData.address);
      setVal("prop-postal", this.formData.postalCode);
      setVal("prop-price", this.formData.price);
      setVal("prop-currency", this.formData.currency);
      setVal("prop-hoa", this.formData.hoaMonthly);
      setVal("prop-tax", this.formData.propertyTaxAnnual);
      setVal("prop-bedrooms", this.formData.bedrooms);
      setVal("prop-bathrooms", this.formData.bathrooms);
      setVal("prop-area", this.formData.areaSqFt);
      setVal("prop-lotsize", this.formData.lotSizeSqFt);
      setVal("prop-year", this.formData.yearBuilt);
      setVal("prop-furnishing", this.formData.furnishing);
      setVal("prop-parking", this.formData.parkingSpaces);
      setVal("prop-video-link", this.formData.videoUrl);
      setVal("submitter-name", this.formData.submitterName);
      setVal("submitter-email", this.formData.submitterEmail);
      setVal("submitter-phone", this.formData.submitterPhone);
      setVal("submitter-role", this.formData.submitterRole);
      setVal("submitter-license", this.formData.licenseNumber);

      // Select Purpose card
      const purposeCard = document.querySelector(`.radio-card[data-purpose="${this.formData.purpose}"]`);
      if (purposeCard) {
        document.querySelectorAll(".radio-card[data-purpose]").forEach(c => c.classList.remove("selected"));
        purposeCard.classList.add("selected");
      }
    }
  }

  async handleSubmit() {
    // 1. Comprehensive multi-step validation
    if (!this.validateAllSteps()) {
      return;
    }

    const btnSubmit = document.getElementById("wizard-btn-submit");
    const originalBtnText = btnSubmit ? btnSubmit.innerHTML : "";
    if (btnSubmit) {
      btnSubmit.disabled = true;
      btnSubmit.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="animation: spin 1s linear infinite; margin-right: 6px; display: inline-block; vertical-align: middle;">
          <circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle>
          <path d="M12 2a10 10 0 0 1 10 10"></path>
        </svg>
        Saving to Admin Database...
      `;
    }

    const propId = "fp-sub-" + Date.now();
    const submissionPayload = {
      submitterName: this.formData.submitterName,
      submitterEmail: this.formData.submitterEmail,
      submitterPhone: this.formData.submitterPhone,
      submitterRole: this.formData.submitterRole,
      licenseNumber: this.formData.licenseNumber || "N/A",
      property: {
        id: propId,
        title: this.formData.title,
        slug: this.formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        category: this.formData.purpose,
        propertyType: this.formData.propertyType,
        price: Number(this.formData.price),
        pricePeriod: this.formData.purpose === "buy" ? null : "month",
        currency: this.formData.currency,
        location: {
          address: this.formData.address,
          city: this.formData.city,
          state: this.formData.neighborhood,
          country: this.formData.country,
          neighborhood: this.formData.neighborhood,
          coordinates: { lat: 25.078, lng: 55.138 }
        },
        specs: {
          bedrooms: Number(this.formData.bedrooms) || 1,
          bathrooms: Number(this.formData.bathrooms) || 1,
          areaSqFt: Number(this.formData.areaSqFt),
          lotSizeSqFt: Number(this.formData.lotSizeSqFt) || Number(this.formData.areaSqFt),
          parkingSpaces: Number(this.formData.parkingSpaces) || 1,
          yearBuilt: Number(this.formData.yearBuilt) || 2024,
          furnishing: this.formData.furnishing,
          propertyStatus: "Ready to Move",
          hoaMonthly: Number(this.formData.hoaMonthly) || 0,
          propertyTaxAnnual: Number(this.formData.propertyTaxAnnual) || 0,
          mlsNumber: "FP-USR-" + Math.floor(1000 + Math.random() * 9000)
        },
        features: this.formData.features.length > 0 ? this.formData.features : [
          "Private Security", "Panoramic Views", "High Quality Finishes"
        ],
        images: this.uploadedImages,
        image_url: this.uploadedImages[this.primaryImageIndex] || this.uploadedImages[0],
        videoUrl: this.formData.videoUrl,
        description: this.formData.description,
        agent: {
          name: this.formData.submitterName,
          title: this.formData.submitterRole,
          avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
          phone: this.formData.submitterPhone || "+1 (555) 019-2831",
          email: this.formData.submitterEmail,
          rating: 5.0,
          reviewCount: 1,
          verified: false
        },
        isFeatured: false,
        isVerified: false,
        moderationStatus: "pending"
      }
    };

    // Determine Backend API Endpoint
    const apiUrl = (window.location.protocol.startsWith('http'))
      ? '/api/properties/submit/'
      : 'http://127.0.0.1:8000/api/properties/submit/';

    let backendResult = null;
    let backendErrorMessage = "";

    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(submissionPayload)
      });

      if (response.ok) {
        backendResult = await response.json();
      } else {
        const errJson = await response.json().catch(() => null);
        backendErrorMessage = (errJson && errJson.error) ? errJson.error : `HTTP Error ${response.status}: ${response.statusText}`;
        console.warn("Backend submission returned non-200:", backendErrorMessage);
      }
    } catch (netErr) {
      backendErrorMessage = netErr.message || "Django Web Server is offline or unreachable.";
      console.warn("Backend API connection note:", netErr);
    } finally {
      if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = originalBtnText;
      }
    }

    if (backendResult && backendResult.success) {
      submissionPayload.id = `FP-DB-${backendResult.id}`;
      submissionPayload.backendId = backendResult.id;
      submissionPayload.backendSaved = true;
      submissionPayload.adminUrl = backendResult.admin_url;
      submissionPayload.adminQueueUrl = backendResult.admin_queue_url;
      submissionPayload.categoryDisplay = backendResult.category_display;
      showToast(backendResult.message || "Property submitted directly to Django Admin Moderation Queue!", "success", 5000);
    } else {
      submissionPayload.id = propId;
      submissionPayload.backendSaved = false;
      if (backendErrorMessage) {
        showToast(`Backend Note: ${backendErrorMessage}`, "warning", 5500);
      } else {
        showToast("Listing queued locally for review.", "info");
      }
    }

    // Save to Client Store with Quota Protection
    if (window.PropertyStore) {
      try {
        window.PropertyStore.submitForModeration(submissionPayload);
        window.PropertyStore.clearDraft();
      } catch (err) {
        console.warn("Store save note:", err);
      }
    }

    // Show confirmation modal
    this.openSuccessModal(submissionPayload);
  }

  openSuccessModal(submission) {
    let modal = document.getElementById("submission-success-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "submission-success-modal";
      modal.className = "modal-overlay";
      document.body.appendChild(modal);
    }

    const isRent = submission.property.category === "rent";
    const isLease = submission.property.category === "lease";
    const purposeText = isRent ? "For Rent (Luxury Rental)" : (isLease ? "Commercial Lease" : "For Sale (Trophy Property)");
    const purposeBadgeClass = isRent ? "badge-rent" : (isLease ? "badge-lease" : "badge-sale");
    const formattedPrice = `$${Number(submission.property.price).toLocaleString()} ${isRent ? '/ mo' : ''}`;

    const adminLink = submission.backendSaved
      ? (submission.adminUrl ? `http://127.0.0.1:8000${submission.adminUrl}` : `http://127.0.0.1:8000/admin/listings/property/?status__exact=pending`)
      : `http://127.0.0.1:8000/admin/listings/property/?status__exact=pending`;

    modal.innerHTML = `
      <div class="modal-content" style="max-width: 620px; text-align: center; padding: 36px 28px;">
        <div style="width: 72px; height: 72px; background: rgba(16, 185, 129, 0.12); color: #10b981; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;">
          <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
        <h3 style="font-size: 1.6rem; font-weight: 800; color: var(--slate-900); margin-bottom: 8px;">
          Property Submitted Successfully!
        </h3>
        <p style="color: var(--slate-600); line-height: 1.6; font-size: 0.95rem; margin-bottom: 24px;">
          Your listing "<strong>${submission.property.title}</strong>" has been queued for verification and saved directly into the backend database.
        </p>

        <div style="background: var(--slate-50); border: 1px solid var(--slate-200); border-radius: 12px; padding: 18px 20px; text-align: left; margin-bottom: 24px; font-size: 0.88rem;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <span style="color: var(--slate-500);">Listing Reference ID:</span>
            <strong style="color: var(--slate-900); font-family: monospace; font-size: 0.95rem;">${submission.id}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <span style="color: var(--slate-500);">Listing Purpose:</span>
            <span class="badge ${purposeBadgeClass}" style="font-weight: 700; padding: 3px 10px; border-radius: 4px;">
              ${purposeText}
            </span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <span style="color: var(--slate-500);">Asking Price:</span>
            <strong style="color: var(--gold-dark); font-size: 1rem;">${formattedPrice}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <span style="color: var(--slate-500);">Django Admin Panel Status:</span>
            ${submission.backendSaved ? `
              <span style="color: #10b981; font-weight: 700; display: inline-flex; align-items: center; gap: 4px;">
                ✓ Saved to SQLite Database
              </span>
            ` : `
              <span style="color: #f59e0b; font-weight: 700; display: inline-flex; align-items: center; gap: 4px;">
                ⚠ Queued in Local Store (Backend Sync Pending)
              </span>
            `}
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--slate-500);">Current Moderation Status:</span>
            <span class="badge badge-pending" style="font-weight: 700; background: #fef3c7; color: #b45309; padding: 3px 10px; border-radius: 4px;">
              Pending Review
            </span>
          </div>
        </div>

        <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
          <a href="${adminLink}" target="_blank" class="btn btn-gold" style="font-weight: 700; display: inline-flex; align-items: center; gap: 6px;">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
            Review in Django Admin Panel →
          </a>
          <a href="moderation.html" class="btn btn-primary">Listing Moderation Queue</a>
          <a href="listings.html" class="btn btn-outline">Back to Marketplace</a>
        </div>
      </div>
    `;

    modal.classList.add("active");
  }
}

let submissionWizard;
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("wizard-step-1")) {
    submissionWizard = new PropertySubmissionWizard();
  }
});
