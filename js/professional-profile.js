/**
 * FoyedProperty Professional Network - Profile Controller
 * Detailed profile rendering, licensing verification badge display, and retainer booking.
 */

class ProfessionalProfileController {
  constructor() {
    this.professionalId = null;
    this.pro = null;
    this.init();
  }

  async init() {
    const params = new URLSearchParams(window.location.search);
    this.professionalId = params.get("id") || "1";

    if (!window.PropertyStore) {
      setTimeout(() => this.init(), 100);
      return;
    }

    // Live Data Synchronization with Django Backend Database
    if (typeof window.PropertyStore.fetchProfessionalById === "function") {
      try {
        const livePro = await window.PropertyStore.fetchProfessionalById(this.professionalId);
        if (livePro) this.pro = livePro;
      } catch (err) {
        console.warn("Could not fetch live specialist profile:", err);
      }
    }

    if (!this.pro) {
      this.pro = window.PropertyStore.getProfessionalById(this.professionalId);
    }
    if (!this.pro) {
      const all = window.PropertyStore.getProfessionals("all");
      this.pro = all[0];
    }

    if (!this.pro) return;

    this.renderHeader();
    this.renderBioAndSpecs();
    this.renderCredentialsTable();
    this.renderNotableProjects();
    this.bindRetainerForm();
  }

  renderHeader() {
    const p = this.pro;
    document.title = `${p.name} (${p.professionLabel}) | FoyedProperty Network`;

    const avatarEl = document.getElementById("pro-detail-avatar");
    const nameEl = document.getElementById("pro-detail-name");
    const badgeEl = document.getElementById("pro-detail-badge");
    const firmEl = document.getElementById("pro-detail-firm");
    const titleEl = document.getElementById("pro-detail-title");
    const locEl = document.getElementById("pro-detail-location");
    const expEl = document.getElementById("pro-detail-exp");
    const rateEl = document.getElementById("pro-detail-rate");
    const phoneLink = document.getElementById("pro-detail-phone");
    const emailLink = document.getElementById("pro-detail-email");

    if (avatarEl) avatarEl.src = p.avatar;
    if (nameEl) nameEl.textContent = p.name;
    if (badgeEl) badgeEl.textContent = p.verificationBadge || "✓ Verified Practitioner";
    if (firmEl) firmEl.textContent = p.firm;
    if (titleEl) titleEl.textContent = p.title;
    if (locEl) locEl.textContent = `📍 ${p.location}`;
    if (expEl) expEl.textContent = `⏳ ${p.experienceYears} Years Experience`;
    if (rateEl) rateEl.textContent = `Rate: ${p.hourlyRate || p.feeRate || p.fee_rate || 'Consultation from $75'}`;
    if (phoneLink) {
      phoneLink.href = `tel:${p.phone}`;
      phoneLink.textContent = p.phone;
    }
    if (emailLink) {
      emailLink.href = `mailto:${p.email}`;
      emailLink.textContent = p.email;
    }
  }

  renderBioAndSpecs() {
    const p = this.pro;
    const bioEl = document.getElementById("pro-detail-bio");
    const specsContainer = document.getElementById("pro-detail-specialties");

    if (bioEl) bioEl.textContent = p.bio;
    if (specsContainer && p.specialties) {
      specsContainer.innerHTML = p.specialties.map(s => `
        <span class="pro-specialty-pill" style="font-size: 0.85rem; padding: 6px 14px;">${s}</span>
      `).join("");
    }
  }

  renderCredentialsTable() {
    const tbody = document.getElementById("pro-credentials-tbody");
    if (!tbody || !this.pro.licensing) return;

    const lic = this.pro.licensing;
    tbody.innerHTML = `
      <tr>
        <td><strong>Licensing Board / Body</strong></td>
        <td>${lic.boardName}</td>
      </tr>
      <tr>
        <td><strong>License / Registration ID</strong></td>
        <td><span style="font-family: monospace; font-weight: 700; color: var(--primary);">${lic.licenseNumber}</span></td>
      </tr>
      <tr>
        <td><strong>Year Admitted / Chartered</strong></td>
        <td>${lic.yearAdmitted} (${new Date().getFullYear() - lic.yearAdmitted} years standing)</td>
      </tr>
      <tr>
        <td><strong>Regulatory Standing</strong></td>
        <td><span class="pro-badge-verified">✓ ${lic.status}</span></td>
      </tr>
      <tr>
        <td><strong>Primary Practice Jurisdictions</strong></td>
        <td>${(this.pro.jurisdictions || []).join(", ")}</td>
      </tr>
    `;
  }

  renderNotableProjects() {
    const list = document.getElementById("pro-projects-list");
    if (!list || !this.pro.notableProjects) return;

    list.innerHTML = this.pro.notableProjects.map(proj => `
      <div class="notable-project-item">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
        <span>${proj}</span>
      </div>
    `).join("");
  }

  bindRetainerForm() {
    const form = document.getElementById("pro-retainer-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const clientName = document.getElementById("retainer-client-name").value;
        const serviceType = document.getElementById("retainer-service-type").value;
        showToast(`Consultation inquiry for <strong>${serviceType}</strong> submitted! ${this.pro.name}'s office will follow up with ${clientName}.`, "success", 4500);
        form.reset();
      });
    }
  }
}

// Global instance
let proProfileCtrl;
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("pro-detail-name")) {
    proProfileCtrl = new ProfessionalProfileController();
  }
});
