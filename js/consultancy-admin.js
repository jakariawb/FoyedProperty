/**
 * FoyedProperty Consultancy - Executive Appointment & Intake Command Controller
 * Modern luxury portal to review advisory submissions, assign accredited RICS/Bar specialists,
 * configure calendar slots, dispatch meeting invitations, and export records.
 */

class ConsultancyAdminController {
  constructor() {
    this.filterStatus = "all";
    this.filterCategory = "all";
    this.filterMode = "all";
    this.searchQuery = "";
    this.selectedRequest = null;
    this.deleteTargetId = null;

    this.init();
  }

  init() {
    this.bindEvents();
    this.renderMetrics();
    this.renderTable();

    if (window.PropertyStore) {
      window.PropertyStore.subscribe("consultation_requests_updated", () => {
        this.renderMetrics();
        this.renderTable();
      });
    }
  }

  bindEvents() {
    // Status Filter Tabs
    const tabs = document.querySelectorAll(".consult-tab-pill");
    tabs.forEach(tab => {
      tab.addEventListener("click", () => {
        tabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        this.filterStatus = tab.dataset.status;
        this.renderTable();
      });
    });

    // Real-Time Search Input
    const searchInput = document.getElementById("consult-search-input");
    const clearBtn = document.getElementById("consult-search-clear");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchQuery = (e.target.value || "").trim().toLowerCase();
        if (clearBtn) {
          clearBtn.style.display = this.searchQuery ? "block" : "none";
        }
        this.renderTable();
      });
    }
  }

  setFilter(status) {
    this.filterStatus = status;
    const tabs = document.querySelectorAll(".consult-tab-pill");
    tabs.forEach(t => {
      if (t.dataset.status === status) {
        t.classList.add("active");
      } else {
        t.classList.remove("active");
      }
    });
    this.renderTable();
  }

  handleCategoryChange(category) {
    this.filterCategory = category;
    this.renderTable();
  }

  handleModeChange(mode) {
    this.filterMode = mode;
    this.renderTable();
  }

  clearSearch() {
    const input = document.getElementById("consult-search-input");
    const clearBtn = document.getElementById("consult-search-clear");
    if (input) input.value = "";
    if (clearBtn) clearBtn.style.display = "none";
    this.searchQuery = "";
    this.renderTable();
  }

  syncQueue() {
    const btn = document.getElementById("btn-sync-queue");
    if (btn) {
      btn.innerHTML = `<svg class="ti ti-loader" width="16" height="16" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" style="animation: spin 1s linear infinite;"><path d="M12 3a9 9 0 1 0 9 9"></path></svg> <span>Syncing...</span>`;
    }
    setTimeout(() => {
      this.renderMetrics();
      this.renderTable();
      if (btn) {
        btn.innerHTML = `<svg class="ti ti-refresh" width="16" height="16" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -5v5h5"></path><path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 5v-5h-5"></path></svg> <span>Sync Queue</span>`;
      }
      if (typeof showToast === "function") {
        showToast("Consultation queue synchronized with live registry.", "success", 2800);
      }
    }, 400);
  }

  renderMetrics() {
    if (!window.PropertyStore) return;
    const requests = window.PropertyStore.getConsultationRequests();

    const pending = requests.filter(r => r.status === "pending").length;
    const scheduled = requests.filter(r => r.status === "appointment_scheduled").length;
    const inProgress = requests.filter(r => r.status === "in_progress").length;
    const completed = requests.filter(r => r.status === "completed").length;
    const total = requests.length;

    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setVal("app-stat-pending", pending);
    setVal("app-stat-scheduled", scheduled);
    setVal("app-stat-inprogress", inProgress + completed);
    setVal("app-stat-total", total);

    // Tab count badges
    setVal("tab-count-all", total);
    setVal("tab-count-pending", pending);
    setVal("tab-count-scheduled", scheduled);
    setVal("tab-count-inprogress", inProgress);
    setVal("tab-count-completed", completed);
  }

  getFilteredRequests() {
    if (!window.PropertyStore) return [];
    let requests = window.PropertyStore.getConsultationRequests();

    // 1. Status Filter
    if (this.filterStatus !== "all") {
      requests = requests.filter(r => r.status === this.filterStatus);
    }

    // 2. Category Filter
    if (this.filterCategory !== "all") {
      requests = requests.filter(r => {
        const cat = (r.serviceCategory || "").toLowerCase();
        const name = (r.serviceName || "").toLowerCase();
        if (this.filterCategory === "valuation") return cat.includes("val") || name.includes("val");
        if (this.filterCategory === "legal") return cat.includes("legal") || name.includes("deed") || name.includes("legal");
        if (this.filterCategory === "land") return cat.includes("land") || name.includes("land") || name.includes("plot");
        if (this.filterCategory === "residential") return cat.includes("flat") || name.includes("flat") || name.includes("house") || name.includes("due diligence");
        return true;
      });
    }

    // 3. Mode Filter
    if (this.filterMode !== "all") {
      requests = requests.filter(r => {
        const mode = (r.preferredContact || "").toLowerCase() + " " + ((r.appointmentDetails && r.appointmentDetails.mode) || "").toLowerCase();
        if (this.filterMode === "video") return mode.includes("video") || mode.includes("meet") || mode.includes("zoom");
        if (this.filterMode === "in_person") return mode.includes("person") || mode.includes("boardroom") || mode.includes("hq");
        if (this.filterMode === "site") return mode.includes("site") || mode.includes("inspect");
        if (this.filterMode === "phone") return mode.includes("phone") || mode.includes("call");
        return true;
      });
    }

    // 4. Search Query Filter
    if (this.searchQuery) {
      const q = this.searchQuery;
      requests = requests.filter(r => {
        const name = (r.fullName || r.clientName || "").toLowerCase();
        const id = (r.id || "").toLowerCase();
        const email = (r.email || r.clientEmail || "").toLowerCase();
        const phone = (r.phone || r.clientPhone || "").toLowerCase();
        const service = (r.serviceName || "").toLowerCase();
        const address = (r.propertyAddress || r.property_location || "").toLowerCase();
        const consultant = (r.assignedConsultant ? r.assignedConsultant.name : "").toLowerCase();

        return name.includes(q) || id.includes(q) || email.includes(q) || phone.includes(q) || service.includes(q) || address.includes(q) || consultant.includes(q);
      });
    }

    return requests;
  }

  renderTable() {
    const tbody = document.getElementById("consultation-table-body");
    const metaCount = document.getElementById("table-meta-count");
    if (!tbody || !window.PropertyStore) return;

    const requests = this.getFilteredRequests();

    if (metaCount) {
      metaCount.textContent = `Showing ${requests.length} consultation dossier${requests.length === 1 ? '' : 's'}`;
    }

    if (requests.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 60px 24px; color: var(--slate-400);">
            <div style="width: 56px; height: 56px; border-radius: 50%; background: var(--slate-100); display: flex; align-items: center; justify-content: center; margin: 0 auto 14px; color: var(--slate-400);">
              <svg class="ti ti-inbox" width="28" height="28" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"></rect><path d="M4 13h4l2 3h4l2 -3h4"></path></svg>
            </div>
            <div style="font-weight: 700; color: var(--slate-700); font-size: 1.05rem; margin-bottom: 4px;">No Consultation Requests Found</div>
            <div style="font-size: 0.85rem; max-width: 400px; margin: 0 auto; line-height: 1.5;">
              No requests match the active filter criteria. Try adjusting your search query or reset the filter status.
            </div>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = requests.map(req => {
      const clientName = req.fullName || req.clientName || "Private Client";
      const clientEmail = req.email || req.clientEmail || "";
      const clientPhone = req.phone || req.clientPhone || "";
      const propertyAddr = req.propertyAddress || req.property_location || "Confidential Location";
      const serviceName = req.serviceName || "General Advisory";
      const estValue = req.estimatedValue ? `$${Number(req.estimatedValue).toLocaleString()}` : null;
      const prefDate = req.preferredDate || "Flexible";
      const prefTime = req.preferredTimeSlot || req.preferred_time || "To be arranged";
      const mode = (req.preferredContact || (req.appointmentDetails && req.appointmentDetails.mode) || "Virtual Video").trim();

      // Initials Monogram
      const initials = clientName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map(w => w[0].toUpperCase())
        .join("");

      // Service Track Pill Style
      let trackTag = `<span class="consult-track-tag general">Advisory</span>`;
      const servLower = serviceName.toLowerCase();
      if (servLower.includes("valua")) {
        trackTag = `<span class="consult-track-tag valuation">RICS Valuation</span>`;
      } else if (servLower.includes("deed") || servLower.includes("legal") || servLower.includes("convey")) {
        trackTag = `<span class="consult-track-tag legal">Title Deeds & Legal</span>`;
      } else if (servLower.includes("land") || servLower.includes("plot")) {
        trackTag = `<span class="consult-track-tag land">Land & Plot</span>`;
      } else if (servLower.includes("flat") || servLower.includes("house") || servLower.includes("due")) {
        trackTag = `<span class="consult-track-tag residential">Due Diligence</span>`;
      }

      // Meeting Mode Display
      let modeIcon = `<svg class="ti ti-video" width="12" height="12" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"></svg>`;
      if (mode.toLowerCase().includes("person") || mode.toLowerCase().includes("boardroom")) {
        modeIcon = `<svg class="ti ti-building" width="12" height="12" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"></svg>`;
      } else if (mode.toLowerCase().includes("site")) {
        modeIcon = `<svg class="ti ti-map-pin" width="12" height="12" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"></svg>`;
      } else if (mode.toLowerCase().includes("phone")) {
        modeIcon = `<svg class="ti ti-phone" width="12" height="12" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"></svg>`;
      }

      // Status Badge
      let statusBadge = `<span class="appointment-status-pill status-pending-app"><span class="live-pulse-dot" style="background:#d97706; box-shadow:none; width:6px; height:6px;"></span> Needs Review</span>`;
      if (req.status === "appointment_scheduled") {
        statusBadge = `<span class="appointment-status-pill status-scheduled"><svg class="ti ti-calendar-check" width="13" height="13" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"></svg> Scheduled</span>`;
      } else if (req.status === "in_progress") {
        statusBadge = `<span class="appointment-status-pill status-in_progress"><svg class="ti ti-refresh" width="13" height="13" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"></svg> In Progress</span>`;
      } else if (req.status === "completed") {
        statusBadge = `<span class="appointment-status-pill status-completed"><svg class="ti ti-check" width="13" height="13" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"></svg> Completed</span>`;
      } else if (req.status === "cancelled") {
        statusBadge = `<span class="appointment-status-pill status-cancelled">✕ Cancelled</span>`;
      }

      // Specialist Box
      let specialistDisplay = `
        <div class="consult-unassigned-badge" onclick="consultAdminCtrl.openArrangeModal('${req.id}')" title="Click to assign specialist">
          <svg class="ti ti-user-plus" width="13" height="13" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"></svg>
          Unassigned • Match
        </div>
      `;
      if (req.assignedConsultant && req.assignedConsultant.name) {
        const specInitials = req.assignedConsultant.name.split(" ").slice(0, 2).map(w => w[0]).join("");
        specialistDisplay = `
          <div class="consult-specialist-box">
            <div class="consult-spec-avatar" title="${req.assignedConsultant.name}">${specInitials}</div>
            <div>
              <div class="consult-spec-name">${req.assignedConsultant.name}</div>
              <div class="consult-spec-title">${req.assignedConsultant.title || 'Senior Specialist'}</div>
            </div>
          </div>
        `;
      }

      return `
        <tr>
          <!-- Client Column -->
          <td>
            <div class="consult-client-cell">
              <div class="consult-avatar">${initials || 'FP'}</div>
              <div>
                <div class="consult-client-name">${clientName}</div>
                <div class="consult-client-id">#${req.id}</div>
                <div class="consult-contact-row">
                  ${clientPhone ? `<a href="tel:${clientPhone}" class="consult-contact-link" title="Call ${clientPhone}"><svg class="ti ti-phone" width="12" height="12" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none"><path d="M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2"></path></svg></a>` : ''}
                  ${clientEmail ? `<a href="mailto:${clientEmail}" class="consult-contact-link" title="Email ${clientEmail}"><svg class="ti ti-mail" width="12" height="12" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none"><rect x="3" y="5" width="18" height="14" rx="2"></rect><polyline points="3 7 12 13 21 7"></polyline></svg></a>` : ''}
                </div>
              </div>
            </div>
          </td>

          <!-- Advisory Service Column -->
          <td>
            <div>${trackTag}</div>
            <div class="consult-service-title">${serviceName}</div>
            <div class="consult-mode-chip">${modeIcon} <span>${mode}</span></div>
          </td>

          <!-- Target Property Column -->
          <td>
            <div class="consult-prop-address" title="${propertyAddr}">
              <svg class="ti ti-map-pin" width="14" height="14" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0; color:var(--slate-400);"></svg>
              <span>${propertyAddr}</span>
            </div>
            ${estValue ? `<div class="consult-prop-val">Est: ${estValue}</div>` : ''}
          </td>

          <!-- Date & Time Column -->
          <td>
            <div class="consult-schedule-date">
              <svg class="ti ti-calendar" width="14" height="14" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" style="color:var(--slate-400);"></svg>
              <span>${prefDate}</span>
            </div>
            <div class="consult-schedule-time">
              <svg class="ti ti-clock" width="13" height="13" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" style="color:var(--slate-400);"></svg>
              <span>${prefTime}</span>
            </div>
          </td>

          <!-- Assigned Specialist Column -->
          <td>${specialistDisplay}</td>

          <!-- Status Badge Column -->
          <td>${statusBadge}</td>

          <!-- Executive Actions Column -->
          <td>
            <div class="consult-actions-cell">
              <button class="btn-consult-arrange ${req.status === 'pending' ? 'primary' : 'secondary'}" onclick="consultAdminCtrl.openArrangeModal('${req.id}')" title="Configure schedule and consultant">
                <svg class="ti ti-calendar-time" width="14" height="14" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"></svg>
                <span>${req.status === 'pending' ? 'Arrange' : 'Edit Slot'}</span>
              </button>

              <button class="btn-consult-icon preview" onclick="consultAdminCtrl.openDossierModal('${req.id}')" title="View Full Client Dossier">
                <svg class="ti ti-eye" width="16" height="16" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2"></circle><path d="M22 12c-2.667 4.667 -6 7 -10 7s-7.333 -2.333 -10 -7c2.667 -4.667 6 -7 10 -7s7.333 2.333 10 7"></path></svg>
              </button>

              <button class="btn-consult-icon delete" onclick="consultAdminCtrl.promptDelete('${req.id}', '${clientName.replace(/'/g, "\\'")}')" title="Delete Consultation Request">
                <svg class="ti ti-trash" width="16" height="16" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-14m3 0v-2a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v2"></path></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  }

  openArrangeModal(requestId) {
    if (!window.PropertyStore) return;
    const requests = window.PropertyStore.getConsultationRequests();
    const req = requests.find(r => String(r.id) === String(requestId));
    if (!req) return;

    this.selectedRequest = req;
    const consultants = window.PropertyStore.getConsultants ? window.PropertyStore.getConsultants() : [];

    let modal = document.getElementById("arrange-appointment-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "arrange-appointment-modal";
      modal.className = "consult-modal-overlay";
      document.body.appendChild(modal);
    }

    const assignedName = req.assignedConsultant ? req.assignedConsultant.name : "";
    const confirmedDate = (req.appointmentDetails && req.appointmentDetails.date) || req.preferredDate || new Date().toISOString().split("T")[0];
    const confirmedTime = (req.appointmentDetails && req.appointmentDetails.time) || req.preferredTimeSlot || "14:00 - 15:30 UTC";
    const meetingLink = (req.appointmentDetails && req.appointmentDetails.meetingLink) || `https://meet.google.com/foy-prop-${String(req.id).replace(/\D/g, '') || '820'}`;
    const notes = (req.appointmentDetails && req.appointmentDetails.notes) || "";
    const clientName = req.fullName || req.clientName || "Private Client";

    modal.innerHTML = `
      <div class="consult-modal-card">
        
        <!-- Header -->
        <div class="consult-modal-header">
          <div class="consult-modal-header-left">
            <div class="consult-modal-icon-badge">
              <svg class="ti ti-calendar-event" width="22" height="22" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="16" rx="2"></rect><line x1="16" y1="3" x2="16" y2="7"></line><line x1="8" y1="3" x2="8" y2="7"></line><line x1="4" y1="11" x2="20" y2="11"></line></svg>
            </div>
            <div>
              <h3 class="consult-modal-title">Arrange Consultation Slot</h3>
              <p class="consult-modal-subtitle">Dossier #${req.id} • Submitted by ${clientName}</p>
            </div>
          </div>
          <button class="consult-modal-close" onclick="consultAdminCtrl.closeArrangeModal()" aria-label="Close modal">✕</button>
        </div>

        <!-- Body -->
        <div class="consult-modal-body">
          
          <!-- Client Dossier Summary Card -->
          <div class="consult-dossier-summary">
            <div class="consult-dossier-grid">
              <div class="consult-dossier-item">
                <span class="consult-dossier-label">Client Name</span>
                <span class="consult-dossier-val">${clientName}</span>
              </div>
              <div class="consult-dossier-item">
                <span class="consult-dossier-label">Contact Details</span>
                <span class="consult-dossier-val">${req.email || req.clientEmail || 'N/A'} • ${req.phone || req.clientPhone || 'N/A'}</span>
              </div>
              <div class="consult-dossier-item">
                <span class="consult-dossier-label">Advisory Service</span>
                <span class="consult-dossier-val" style="color: var(--gold); font-weight:700;">${req.serviceName || 'General Advisory'}</span>
              </div>
              <div class="consult-dossier-item">
                <span class="consult-dossier-label">Target Asset & Valuation</span>
                <span class="consult-dossier-val">${req.propertyAddress || req.property_location || 'Confidential'} ${req.estimatedValue ? `(Est: $${Number(req.estimatedValue).toLocaleString()})` : ''}</span>
              </div>
              ${req.specificNeeds ? `
                <div class="consult-dossier-quote">
                  "${req.specificNeeds}"
                </div>
              ` : ''}
            </div>
          </div>

          <!-- Scheduling Form -->
          <div class="consult-form-section-title">
            <svg class="ti ti-adjustments-horizontal" width="18" height="18" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none"><circle cx="14" cy="6" r="2"></circle><line x1="4" y1="6" x2="12" y2="6"></line><line x1="16" y1="6" x2="20" y2="6"></line><circle cx="8" cy="12" r="2"></circle><line x1="4" y1="12" x2="6" y2="12"></line><line x1="10" y1="12" x2="20" y2="12"></line><circle cx="17" cy="18" r="2"></circle><line x1="4" y1="18" x2="15" y2="18"></line><line x1="19" y1="18" x2="20" y2="18"></line></svg>
            Specialist Assignment & Session Parameters
          </div>

          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin-bottom: 16px;">
            <div class="form-group">
              <label style="font-size: 0.825rem; font-weight: 700; color: var(--slate-700); margin-bottom: 6px; display: block;">
                Assign Accredited Specialist <span style="color: #dc2626;">*</span>
              </label>
              <select id="modal-consultant-select" class="form-control" style="width: 100%; padding: 10px 14px; border-radius: 10px; border: 1px solid var(--slate-200); font-size: 0.9rem;">
                <option value="">-- Choose Lead Consultant --</option>
                ${consultants.map(c => `
                  <option value="${c.name}" ${assignedName === c.name ? 'selected' : ''}>
                    ${c.name} — ${c.title}
                  </option>
                `).join('')}
              </select>
            </div>

            <div class="form-group">
              <label style="font-size: 0.825rem; font-weight: 700; color: var(--slate-700); margin-bottom: 6px; display: block;">
                Confirmed Session Date <span style="color: #dc2626;">*</span>
              </label>
              <input type="date" id="modal-app-date" class="form-control" value="${confirmedDate}" style="width: 100%; padding: 10px 14px; border-radius: 10px; border: 1px solid var(--slate-200); font-size: 0.9rem;" />
            </div>
          </div>

          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin-bottom: 16px;">
            <div class="form-group">
              <label style="font-size: 0.825rem; font-weight: 700; color: var(--slate-700); margin-bottom: 6px; display: block;">
                Confirmed Time Window <span style="color: #dc2626;">*</span>
              </label>
              <input type="text" id="modal-app-time" class="form-control" value="${confirmedTime}" placeholder="e.g. 14:00 - 15:30 UTC" style="width: 100%; padding: 10px 14px; border-radius: 10px; border: 1px solid var(--slate-200); font-size: 0.9rem;" />
              <div style="display: flex; gap: 6px; margin-top: 6px;">
                <button type="button" class="btn btn-sm btn-outline" style="font-size: 0.72rem; padding: 3px 8px;" onclick="document.getElementById('modal-app-time').value = '10:00 - 11:30 AM'">10:00 AM</button>
                <button type="button" class="btn btn-sm btn-outline" style="font-size: 0.72rem; padding: 3px 8px;" onclick="document.getElementById('modal-app-time').value = '02:00 - 03:30 PM'">02:00 PM</button>
                <button type="button" class="btn btn-sm btn-outline" style="font-size: 0.72rem; padding: 3px 8px;" onclick="document.getElementById('modal-app-time').value = '04:30 - 06:00 PM'">04:30 PM</button>
              </div>
            </div>

            <div class="form-group">
              <label style="font-size: 0.825rem; font-weight: 700; color: var(--slate-700); margin-bottom: 6px; display: block;">
                Meeting Delivery Format
              </label>
              <select id="modal-app-mode" class="form-control" style="width: 100%; padding: 10px 14px; border-radius: 10px; border: 1px solid var(--slate-200); font-size: 0.9rem;">
                <option value="Virtual Video Conference (Google Meet)" ${req.preferredContact.includes('Video') ? 'selected' : ''}>Virtual Video Conference (Google Meet / Zoom)</option>
                <option value="In-Person Boardroom (HQ)" ${req.preferredContact.includes('In-Person') ? 'selected' : ''}>In-Person Boardroom (Dubai / London / NY HQ)</option>
                <option value="On-Site Property Inspection Visit">On-Site Forensic Property Inspection</option>
                <option value="Telephone Advisory Session">Telephone Direct Advisory Session</option>
              </select>
            </div>
          </div>

          <div class="form-group" style="margin-bottom: 16px;">
            <label style="font-size: 0.825rem; font-weight: 700; color: var(--slate-700); margin-bottom: 6px; display: block;">
              Meeting Link or Boardroom Suite Address
            </label>
            <div class="consult-link-generator-bar">
              <input type="text" id="modal-app-link" class="form-control" value="${meetingLink}" placeholder="https://meet.google.com/..." style="flex: 1; padding: 10px 14px; border-radius: 10px; border: 1px solid var(--slate-200); font-size: 0.9rem;" />
              <button type="button" class="btn-generate-meet" onclick="consultAdminCtrl.generateNewMeetLink()" title="Generate fresh encrypted Google Meet link">
                <svg class="ti ti-link" width="14" height="14" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none"><path d="M10 14a3.5 3.5 0 0 0 5 0l4 -4a3.5 3.5 0 0 0 -5 -5l-.5 .5"></path><path d="M14 10a3.5 3.5 0 0 0 -5 0l-4 4a3.5 3.5 0 0 0 5 5l.5 -.5"></path></svg>
                Generate Link
              </button>
            </div>
          </div>

          <div class="form-group" style="margin-bottom: 16px;">
            <label style="font-size: 0.825rem; font-weight: 700; color: var(--slate-700); margin-bottom: 6px; display: block;">
              Preparation Brief & Scope Instructions for Client
            </label>
            <textarea id="modal-app-notes" class="form-control" rows="2" placeholder="e.g. Please bring original title deed copy, khatiyan, and cadastral survey map to the advisory session." style="width: 100%; padding: 10px 14px; border-radius: 10px; border: 1px solid var(--slate-200); font-size: 0.88rem;">${notes}</textarea>
          </div>

          <div class="form-group">
            <label style="font-size: 0.825rem; font-weight: 700; color: var(--slate-700); margin-bottom: 8px; display: block;">
              Update Intake Status
            </label>
            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
              <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.85rem; cursor: pointer; background: var(--slate-50); padding: 6px 12px; border-radius: 8px; border: 1px solid var(--slate-200);">
                <input type="radio" name="modal-status-choice" value="pending" ${req.status === 'pending' ? 'checked' : ''} />
                <span>Pending Review</span>
              </label>
              <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.85rem; cursor: pointer; background: var(--slate-50); padding: 6px 12px; border-radius: 8px; border: 1px solid var(--slate-200);">
                <input type="radio" name="modal-status-choice" value="appointment_scheduled" ${req.status === 'appointment_scheduled' ? 'checked' : ''} />
                <span>Scheduled</span>
              </label>
              <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.85rem; cursor: pointer; background: var(--slate-50); padding: 6px 12px; border-radius: 8px; border: 1px solid var(--slate-200);">
                <input type="radio" name="modal-status-choice" value="in_progress" ${req.status === 'in_progress' ? 'checked' : ''} />
                <span>In Progress</span>
              </label>
              <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.85rem; cursor: pointer; background: var(--slate-50); padding: 6px 12px; border-radius: 8px; border: 1px solid var(--slate-200);">
                <input type="radio" name="modal-status-choice" value="completed" ${req.status === 'completed' ? 'checked' : ''} />
                <span>Completed</span>
              </label>
            </div>
          </div>

        </div>

        <!-- Footer -->
        <div class="consult-modal-footer">
          <div style="display: flex; gap: 8px;">
            ${req.status === 'appointment_scheduled' ? `
              <button class="btn btn-sm btn-outline" style="color: #059669; border-color: #a7f3d0;" onclick="consultAdminCtrl.handleUpdateStatus('completed')">
                <svg class="ti ti-check" width="14" height="14" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" fill="none"></svg>
                Mark Completed
              </button>
            ` : ''}
            <button class="btn btn-sm btn-outline" style="color: #dc2626; border-color: #fecaca;" onclick="consultAdminCtrl.promptDelete('${req.id}', '${clientName.replace(/'/g, "\\'")}')">
              Delete Request
            </button>
          </div>
          <div style="display: flex; gap: 10px;">
            <button class="btn btn-outline" onclick="consultAdminCtrl.closeArrangeModal()">Cancel</button>
            <button class="btn btn-gold" onclick="consultAdminCtrl.handleConfirmAppointment()">
              <svg class="ti ti-send" width="16" height="16" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"></svg>
              <span>Confirm & Dispatch Appointment</span>
            </button>
          </div>
        </div>

      </div>
    `;

    modal.classList.add("active");
  }

  closeArrangeModal() {
    const modal = document.getElementById("arrange-appointment-modal");
    if (modal) modal.classList.remove("active");
  }

  generateNewMeetLink() {
    const randomCode = Math.random().toString(36).substring(2, 5) + "-" + Math.random().toString(36).substring(2, 6) + "-" + Math.random().toString(36).substring(2, 5);
    const linkInput = document.getElementById("modal-app-link");
    if (linkInput) {
      linkInput.value = `https://meet.google.com/foy-${randomCode}`;
      if (typeof showToast === "function") {
        showToast("Encrypted Google Meet link generated!", "info", 2000);
      }
    }
  }

  handleConfirmAppointment() {
    if (!this.selectedRequest || !window.PropertyStore) return;

    const consultantName = document.getElementById("modal-consultant-select").value;
    const date = document.getElementById("modal-app-date").value;
    const time = document.getElementById("modal-app-time").value;
    const mode = document.getElementById("modal-app-mode").value;
    const meetingLink = document.getElementById("modal-app-link").value;
    const notes = document.getElementById("modal-app-notes").value;
    
    const statusRadio = document.querySelector('input[name="modal-status-choice"]:checked');
    const selectedStatus = statusRadio ? statusRadio.value : "appointment_scheduled";

    if (!consultantName) {
      if (typeof showToast === "function") {
        showToast("Please assign a consultant specialist to lead this session.", "warning");
      } else {
        alert("Please assign a consultant specialist to lead this session.");
      }
      return;
    }

    const consultants = window.PropertyStore.getConsultants ? window.PropertyStore.getConsultants() : [];
    const consultantObj = consultants.find(c => c.name === consultantName) || { name: consultantName, title: "Advisory Specialist" };

    const appointmentDetails = {
      date,
      time,
      mode,
      meetingLink,
      notes
    };

    window.PropertyStore.updateConsultationStatus(
      this.selectedRequest.id,
      selectedStatus,
      appointmentDetails,
      consultantObj
    );

    this.closeArrangeModal();
    const clientName = this.selectedRequest.fullName || this.selectedRequest.clientName || "Client";
    if (typeof showToast === "function") {
      showToast(`Appointment confirmed with <strong>${consultantObj.name}</strong> for ${clientName}!`, "success", 4500);
    }
  }

  handleUpdateStatus(newStatus) {
    if (!this.selectedRequest || !window.PropertyStore) return;
    window.PropertyStore.updateConsultationStatus(this.selectedRequest.id, newStatus);
    this.closeArrangeModal();
    if (typeof showToast === "function") {
      showToast(`Status updated to "${newStatus.replace('_', ' ').toUpperCase()}".`, "info");
    }
  }

  openDossierModal(requestId) {
    if (!window.PropertyStore) return;
    const requests = window.PropertyStore.getConsultationRequests();
    const req = requests.find(r => String(r.id) === String(requestId));
    if (!req) return;

    let modal = document.getElementById("dossier-preview-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "dossier-preview-modal";
      modal.className = "consult-modal-overlay";
      document.body.appendChild(modal);
    }

    const clientName = req.fullName || req.clientName || "Private Client";
    const appDetails = req.appointmentDetails || {};

    modal.innerHTML = `
      <div class="consult-modal-card" style="max-width: 680px;">
        <div class="consult-modal-header">
          <div class="consult-modal-header-left">
            <div class="consult-modal-icon-badge">
              <svg class="ti ti-file-certificate" width="22" height="22" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none"><path d="M14 3v4a1 1 0 0 0 1 1h4"></path><path d="M5 8v-3a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2h-5"></path><circle cx="6" cy="14" r="3"></circle><path d="M4.5 17l-1.5 5l3 -1.5l3 1.5l-1.5 -5"></path></svg>
            </div>
            <div>
              <h3 class="consult-modal-title">Client Consultation Dossier</h3>
              <p class="consult-modal-subtitle">Registry File: #${req.id}</p>
            </div>
          </div>
          <button class="consult-modal-close" onclick="document.getElementById('dossier-preview-modal').classList.remove('active')">✕</button>
        </div>

        <div class="consult-modal-body">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 20px; font-size: 0.9rem;">
            <div>
              <span style="font-size: 0.72rem; text-transform: uppercase; color: var(--slate-400); font-weight:700; display:block;">Full Name</span>
              <strong>${clientName}</strong>
            </div>
            <div>
              <span style="font-size: 0.72rem; text-transform: uppercase; color: var(--slate-400); font-weight:700; display:block;">Submission Date</span>
              <span>${new Date(req.createdAt).toLocaleString()}</span>
            </div>
            <div>
              <span style="font-size: 0.72rem; text-transform: uppercase; color: var(--slate-400); font-weight:700; display:block;">Email Address</span>
              <a href="mailto:${req.email || req.clientEmail}" style="color: var(--primary); text-decoration:none;">${req.email || req.clientEmail || 'N/A'}</a>
            </div>
            <div>
              <span style="font-size: 0.72rem; text-transform: uppercase; color: var(--slate-400); font-weight:700; display:block;">Phone Number</span>
              <a href="tel:${req.phone || req.clientPhone}" style="color: var(--slate-800); text-decoration:none;">${req.phone || req.clientPhone || 'N/A'}</a>
            </div>
          </div>

          <div style="background: var(--slate-50); border: 1px solid var(--slate-200); border-radius: 12px; padding: 16px; margin-bottom: 18px;">
            <div style="font-size: 0.75rem; text-transform: uppercase; color: var(--slate-500); font-weight: 700; margin-bottom: 8px;">Advisory Scope & Property Details</div>
            <div style="font-size: 0.9rem; line-height: 1.6; color: var(--slate-800);">
              <div><strong>Service:</strong> ${req.serviceName || 'General Consultation'}</div>
              <div><strong>Property Location:</strong> ${req.propertyAddress || req.property_location || 'Not specified'}</div>
              ${req.estimatedValue ? `<div><strong>Estimated Valuation:</strong> $${Number(req.estimatedValue).toLocaleString()}</div>` : ''}
              ${req.deed_numbers ? `<div><strong>Title Deed / RS Khatian:</strong> ${req.deed_numbers}</div>` : ''}
            </div>
          </div>

          ${req.specificNeeds ? `
            <div style="margin-bottom: 18px;">
              <span style="font-size: 0.75rem; text-transform: uppercase; color: var(--slate-500); font-weight:700; display:block; margin-bottom: 6px;">Client's Specific Needs & Inquiries</span>
              <div style="background: #ffffff; border-left: 3px solid var(--gold); border: 1px solid var(--slate-200); border-left-width: 4px; border-radius: 8px; padding: 12px 16px; font-size: 0.88rem; color: var(--slate-700); line-height: 1.5;">
                "${req.specificNeeds}"
              </div>
            </div>
          ` : ''}

          <!-- Appointment Status Box -->
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px;">
            <div style="font-size: 0.75rem; text-transform: uppercase; color: var(--slate-500); font-weight: 700; margin-bottom: 8px;">Current Arrangement Status</div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 0.88rem;">
              <div><strong>Assigned Specialist:</strong> ${req.assignedConsultant ? req.assignedConsultant.name : 'Unassigned'}</div>
              <div><strong>Status:</strong> ${req.status}</div>
              <div><strong>Session Date:</strong> ${appDetails.date || req.preferredDate || 'Pending'}</div>
              <div><strong>Time Window:</strong> ${appDetails.time || req.preferredTimeSlot || 'Pending'}</div>
              ${appDetails.meetingLink ? `<div style="grid-column: 1 / -1;"><strong>Meeting Room URL:</strong> <a href="${appDetails.meetingLink}" target="_blank" style="color: var(--gold); word-break: break-all;">${appDetails.meetingLink}</a></div>` : ''}
            </div>
          </div>
        </div>

        <div class="consult-modal-footer" style="justify-content: flex-end;">
          <button class="btn btn-outline" onclick="document.getElementById('dossier-preview-modal').classList.remove('active')">Close</button>
          <button class="btn btn-gold" onclick="document.getElementById('dossier-preview-modal').classList.remove('active'); consultAdminCtrl.openArrangeModal('${req.id}')">
            Edit Arrangement
          </button>
        </div>
      </div>
    `;

    modal.classList.add("active");
  }

  promptDelete(requestId, clientName) {
    this.deleteTargetId = requestId;

    let modal = document.getElementById("consult-delete-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "consult-delete-modal";
      modal.className = "consult-modal-overlay";
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="consult-delete-card">
        <div class="consult-delete-icon">
          <svg class="ti ti-trash" width="28" height="28" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-14m3 0v-2a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v2"></path></svg>
        </div>
        <h3 style="font-size: 1.25rem; font-weight: 800; color: var(--slate-900); margin-bottom: 8px;">
          Delete Consultation Request?
        </h3>
        <p style="color: var(--slate-500); font-size: 0.9rem; line-height: 1.5; margin-bottom: 24px;">
          Are you sure you want to permanently delete consultation dossier <strong>#${requestId}</strong> for <strong>${clientName}</strong>? This action cannot be undone.
        </p>
        <div style="display: flex; gap: 12px; justify-content: center;">
          <button class="btn btn-outline" onclick="document.getElementById('consult-delete-modal').classList.remove('active')">
            Cancel
          </button>
          <button class="btn" style="background: #dc2626; color: #fff; border: none; padding: 10px 20px; font-weight: 700; border-radius: 10px; cursor: pointer;" onclick="consultAdminCtrl.confirmDelete()">
            Yes, Delete Permanently
          </button>
        </div>
      </div>
    `;

    modal.classList.add("active");
  }

  confirmDelete() {
    if (!this.deleteTargetId || !window.PropertyStore) return;

    const id = this.deleteTargetId;
    window.PropertyStore.deleteConsultationRequest(id);

    const modal = document.getElementById("consult-delete-modal");
    if (modal) modal.classList.remove("active");

    const arrangeModal = document.getElementById("arrange-appointment-modal");
    if (arrangeModal) arrangeModal.classList.remove("active");

    this.deleteTargetId = null;

    if (typeof showToast === "function") {
      showToast(`Consultation request #${id} deleted.`, "info", 3000);
    }
  }

  deleteRequest(requestId, clientName) {
    this.promptDelete(requestId, clientName);
  }

  exportCSV() {
    const requests = this.getFilteredRequests();
    if (!requests || requests.length === 0) {
      if (typeof showToast === "function") {
        showToast("No consultation requests to export.", "warning");
      }
      return;
    }

    const headers = [
      "ID",
      "Created At",
      "Client Name",
      "Email",
      "Phone",
      "Service Name",
      "Category",
      "Meeting Mode",
      "Property Address",
      "Estimated Value",
      "Preferred Date",
      "Preferred Time",
      "Assigned Specialist",
      "Status"
    ];

    const rows = requests.map(r => {
      const escape = (str) => `"${String(str || '').replace(/"/g, '""')}"`;
      return [
        escape(r.id),
        escape(r.createdAt),
        escape(r.fullName || r.clientName),
        escape(r.email || r.clientEmail),
        escape(r.phone || r.clientPhone),
        escape(r.serviceName),
        escape(r.serviceCategory),
        escape(r.preferredContact || (r.appointmentDetails && r.appointmentDetails.mode)),
        escape(r.propertyAddress || r.property_location),
        escape(r.estimatedValue || ""),
        escape(r.preferredDate),
        escape(r.preferredTimeSlot || r.preferred_time),
        escape(r.assignedConsultant ? r.assignedConsultant.name : "Unassigned"),
        escape(r.status)
      ].join(",");
    });

    const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `FoyedProperty_Consultation_Requests_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (typeof showToast === "function") {
      showToast(`Exported ${requests.length} records to CSV!`, "success", 3000);
    }
  }
}

// Global instance initialization
let consultAdminCtrl;
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("consultation-table-body")) {
    consultAdminCtrl = new ConsultancyAdminController();
  }
});
