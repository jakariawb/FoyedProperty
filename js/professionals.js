/**
 * FoyedProperty Professional Network - Directory Controller
 * Real estate consultants, agents, architects, civil engineers, and lawyers.
 */

class ProfessionalDirectoryController {
  constructor() {
    this.currentProfession = "all";
    this.searchKeyword = "";
    this.locationFilter = "";
    this.verifiedOnly = false;
    this.init();
  }

  async init() {
    this.parseURLParams();
    this.bindEvents();
    this.renderDirectory();

    // Live Data Synchronization with Django Backend Database
    if (window.PropertyStore && typeof window.PropertyStore.fetchProfessionals === "function") {
      try {
        await window.PropertyStore.fetchProfessionals();
        this.renderDirectory();
      } catch (err) {
        console.warn("Could not sync live professionals, using cached store:", err);
      }
    }

    if (window.PropertyStore && typeof window.PropertyStore.subscribe === "function") {
      window.PropertyStore.subscribe("professionals_updated", () => {
        this.renderDirectory();
      });
      window.PropertyStore.subscribe("store_synced", () => {
        this.renderDirectory();
      });
    }
  }

  parseURLParams() {
    const params = new URLSearchParams(window.location.search);
    if (params.has("profession")) {
      this.currentProfession = params.get("profession");
      const filterBtns = document.querySelectorAll(".pro-filter-btn");
      filterBtns.forEach(btn => {
        btn.classList.toggle("active", btn.dataset.profession === this.currentProfession);
      });
    }
  }

  bindEvents() {
    // Profession Filter Buttons
    const filterBtns = document.querySelectorAll(".pro-filter-btn");
    filterBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        filterBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.currentProfession = btn.dataset.profession;
        this.renderDirectory();
      });
    });

    // Keyword Search
    const searchInput = document.getElementById("pro-search-keyword");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchKeyword = e.target.value.trim();
        this.renderDirectory();
      });
    }

    // Location Filter
    const locInput = document.getElementById("pro-search-location");
    if (locInput) {
      locInput.addEventListener("input", (e) => {
        this.locationFilter = e.target.value.trim();
        this.renderDirectory();
      });
    }

    // Verified Toggle
    const verifiedCheck = document.getElementById("pro-filter-verified");
    if (verifiedCheck) {
      verifiedCheck.addEventListener("change", (e) => {
        this.verifiedOnly = e.target.checked;
        this.renderDirectory();
      });
    }
  }

  renderDirectory() {
    const grid = document.getElementById("professionals-directory-grid");
    const countDisplay = document.getElementById("pro-count-display");
    if (!grid || !window.PropertyStore) return;

    this.updateFilterCounts();

    const list = window.PropertyStore.getProfessionals(
      this.currentProfession,
      this.locationFilter,
      this.searchKeyword,
      this.verifiedOnly
    );

    if (countDisplay) {
      countDisplay.textContent = `${list.length} Accredited Professional${list.length === 1 ? '' : 's'}`;
    }

    if (list.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 64px 20px; background: var(--white); border-radius: 16px; border: 1px dashed var(--slate-300);">
          <div style="margin-bottom: 12px; color: var(--slate-400);"><svg class="ti ti-search" width="48" height="48" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg></div>
          <h3 style="font-size: 1.25rem; font-weight: 700; color: var(--slate-900); margin-bottom: 6px;">No matching professionals found</h3>
          <p style="color: var(--slate-500); font-size: 0.9rem; max-width: 420px; margin: 0 auto 16px;">
            Try clearing your location or search terms, or explore another professional discipline.
          </p>
          <button class="btn btn-outline" onclick="proDirectoryCtrl.resetFilters()">Clear All Filters</button>
        </div>
      `;
      return;
    }

    const newHtml = list.map(pro => `
      <article class="professional-card">
        <div class="pro-card-header-bg">
          <div class="pro-card-avatar-wrap">
            <img src="${pro.avatar}" alt="${pro.name}" class="pro-card-avatar" onerror="this.src='https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80';" />
          </div>
          <div style="position: absolute; top: 12px; right: 14px;">
            <span class="badge ${this.getBadgeClass(pro.profession)}">${pro.professionLabel}</span>
          </div>
        </div>
        <div class="pro-card-body">
          <div class="pro-card-name-row">
            <h3 class="pro-card-name">
              <a href="professional-profile.html?id=${pro.id}">${pro.name}</a>
            </h3>
            ${pro.isVerified ? `<span class="pro-badge-verified">✓ Verified</span>` : ''}
          </div>
          <div class="pro-card-firm">${pro.firm}</div>
          <div class="pro-card-meta">
            <span><svg class="ti ti-map-pin" width="13" height="13" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px; margin-right:3px;"></svg>${pro.location}</span>
            <span>★ ${pro.rating} (${pro.reviewCount})</span>
            <span>⏳ ${pro.experienceYears} Yrs Exp</span>
          </div>

          <div class="pro-card-license-box">
            <strong>Licensing Board & Registration</strong>
            ${pro.licensing ? `${pro.licensing.boardName} • <span style="font-family: monospace; font-weight: 600;">${pro.licensing.licenseNumber}</span>` : 'Registered Practitioner'}
          </div>

          <div class="pro-card-specialties">
            ${(pro.specialties || []).slice(0, 3).map(s => `<span class="pro-specialty-pill">${s}</span>`).join('')}
          </div>

          <div class="pro-card-footer">
            <a href="professional-profile.html?id=${pro.id}" class="btn btn-sm btn-outline" style="flex: 1;">
              View Credentials
            </a>
            <a href="professional-profile.html?id=${pro.id}#retainer-form" class="btn btn-sm btn-gold">
              Retain / Contact
            </a>
          </div>
        </div>
      </article>
    `).join("");

    if (grid.innerHTML !== newHtml) {
      grid.innerHTML = newHtml;
      if (window.setupScrollEntranceEngine) {
        window.setupScrollEntranceEngine(grid);
      }
    }
  }

  updateFilterCounts() {
    if (!window.PropertyStore) return;
    const all = window.PropertyStore.getProfessionals("all");
    const counts = {
      all: all.length,
      lawyer: all.filter(p => p.profession === 'lawyer').length,
      architect: all.filter(p => p.profession === 'architect').length,
      'civil-engineer': all.filter(p => p.profession === 'engineer' || p.profession === 'civil-engineer').length,
      consultant: all.filter(p => p.profession === 'consultant').length,
      agent: all.filter(p => p.profession === 'agent' || p.profession === 'broker').length,
    };

    const filterBtns = document.querySelectorAll(".pro-filter-btn");
    filterBtns.forEach(btn => {
      const prof = btn.dataset.profession;
      const count = counts[prof];
      if (count !== undefined) {
        const svg = btn.querySelector("svg");
        const svgHtml = svg ? svg.outerHTML : (prof === 'civil-engineer' ? '🏗️ ' : '');
        let label = "All Disciplines";
        if (prof === 'lawyer') label = "Real Estate Lawyers";
        else if (prof === 'architect') label = "Architects";
        else if (prof === 'civil-engineer') label = "Civil Engineers & Surveyors";
        else if (prof === 'consultant') label = "Real Estate Consultants";
        else if (prof === 'agent') label = "Luxury Agents & Brokers";

        btn.innerHTML = `${svgHtml}${label} (${count})`;
      }
    });
  }

  getBadgeClass(profession) {
    switch (profession) {
      case "lawyer": return "badge-lease";
      case "architect": return "badge-sale";
      case "civil-engineer": return "badge-rent";
      case "consultant": return "badge-featured";
      case "agent": return "badge-verified";
      default: return "badge-sale";
    }
  }

  resetFilters() {
    this.currentProfession = "all";
    this.searchKeyword = "";
    this.locationFilter = "";
    this.verifiedOnly = false;

    const kw = document.getElementById("pro-search-keyword");
    const loc = document.getElementById("pro-search-location");
    const v = document.getElementById("pro-filter-verified");

    if (kw) kw.value = "";
    if (loc) loc.value = "";
    if (v) v.checked = false;

    const btns = document.querySelectorAll(".pro-filter-btn");
    btns.forEach(b => b.classList.toggle("active", b.dataset.profession === "all"));

    this.renderDirectory();
  }
}

// Global instance
let proDirectoryCtrl;
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("professionals-directory-grid")) {
    proDirectoryCtrl = new ProfessionalDirectoryController();
  }
});
