/**
 * FoyedProperty Professional Network - Registration & Credential Submission
 * Guided registration wizard with credential validation and draft saving.
 */

class ProfessionalRegistrationWizard {
  constructor() {
    this.currentStep = 1;
    this.totalSteps = 4;
    this.formData = {
      fullName: "",
      profession: "lawyer",
      professionLabel: "Real Estate Lawyer",
      firm: "",
      title: "",
      email: "",
      phone: "",
      location: "Dubai, UAE",
      licensingBoard: "",
      licenseNumber: "",
      yearAdmitted: "2015",
      experienceYears: "10",
      hourlyRate: "$450 / hr",
      bio: "",
      specialties: [],
      website: "",
      agreeEthics: false
    };

    this.init();
  }

  init() {
    this.bindEvents();
    this.updateWizardUI();
  }

  bindEvents() {
    const btnNext = document.getElementById("pro-wizard-next");
    const btnPrev = document.getElementById("pro-wizard-prev");
    const btnSubmit = document.getElementById("pro-wizard-submit");

    if (btnNext) btnNext.addEventListener("click", () => this.nextStep());
    if (btnPrev) btnPrev.addEventListener("click", () => this.prevStep());
    if (btnSubmit) btnSubmit.addEventListener("click", () => this.handleSubmit());

    // Profession Select Change
    const profSelect = document.getElementById("reg-profession");
    if (profSelect) {
      profSelect.addEventListener("change", (e) => {
        this.formData.profession = e.target.value;
        const labels = {
          "lawyer": "Real Estate Lawyer",
          "architect": "Architect",
          "civil-engineer": "Civil Engineer & Surveyor",
          "consultant": "Real Estate Consultant",
          "agent": "Real Estate Broker"
        };
        this.formData.professionLabel = labels[e.target.value] || "Professional";
      });
    }

    // Step Nodes click
    const nodes = document.querySelectorAll(".pro-step-node");
    nodes.forEach(node => {
      node.addEventListener("click", () => {
        const stepNum = Number(node.dataset.step);
        if (stepNum < this.currentStep || this.validateStep(this.currentStep)) {
          this.goToStep(stepNum);
        }
      });
    });
  }

  validateStep(step) {
    this.syncForm();

    if (step === 1) {
      if (!this.formData.fullName || !this.formData.email || !this.formData.firm) {
        showToast("Please provide your full name, email, and firm name.", "warning");
        return false;
      }
    } else if (step === 2) {
      if (!this.formData.licensingBoard || !this.formData.licenseNumber) {
        showToast("Please enter your official licensing board name and license number.", "warning");
        return false;
      }
    } else if (step === 3) {
      if (!this.formData.bio || this.formData.bio.length < 30) {
        showToast("Please enter a professional biography (at least 30 characters).", "warning");
        return false;
      }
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

    if (this.currentStep === 4) {
      this.renderReviewSummary();
    }
    window.scrollTo({ top: 180, behavior: "smooth" });
  }

  updateWizardUI() {
    for (let i = 1; i <= this.totalSteps; i++) {
      const stepEl = document.getElementById(`pro-step-${i}`);
      if (stepEl) {
        stepEl.classList.toggle("active", i === this.currentStep);
      }

      const nodeEl = document.querySelector(`.pro-step-node[data-step="${i}"]`);
      if (nodeEl) {
        nodeEl.classList.toggle("active", i === this.currentStep);
        nodeEl.classList.toggle("completed", i < this.currentStep);
      }
    }

    const btnPrev = document.getElementById("pro-wizard-prev");
    const btnNext = document.getElementById("pro-wizard-next");
    const btnSubmit = document.getElementById("pro-wizard-submit");

    if (btnPrev) btnPrev.style.visibility = this.currentStep === 1 ? "hidden" : "visible";
    if (btnNext) btnNext.style.display = this.currentStep === this.totalSteps ? "none" : "inline-flex";
    if (btnSubmit) btnSubmit.style.display = this.currentStep === this.totalSteps ? "inline-flex" : "none";
  }

  syncForm() {
    const val = (id) => {
      const el = document.getElementById(id);
      return el ? el.value.trim() : "";
    };

    this.formData.fullName = val("reg-fullname");
    this.formData.firm = val("reg-firm");
    this.formData.title = val("reg-title");
    this.formData.email = val("reg-email");
    this.formData.phone = val("reg-phone");
    this.formData.location = val("reg-location");
    this.formData.licensingBoard = val("reg-board");
    this.formData.licenseNumber = val("reg-licensenumber");
    this.formData.yearAdmitted = val("reg-yearadmitted");
    this.formData.experienceYears = val("reg-experience");
    this.formData.hourlyRate = val("reg-rate") || "By Consultation";
    this.formData.bio = val("reg-bio");
    this.formData.website = val("reg-website");

    // Specialties checkboxes
    const specs = [];
    document.querySelectorAll(".reg-specialty-checkbox:checked").forEach(cb => {
      specs.push(cb.value);
    });
    this.formData.specialties = specs;
  }

  renderReviewSummary() {
    const container = document.getElementById("pro-review-details");
    if (!container) return;

    const f = this.formData;
    container.innerHTML = `
      <div class="review-summary-row"><span class="review-summary-label">Applicant:</span><span class="review-summary-val">${f.fullName} (${f.professionLabel})</span></div>
      <div class="review-summary-row"><span class="review-summary-label">Firm & Title:</span><span class="review-summary-val">${f.title}, ${f.firm}</span></div>
      <div class="review-summary-row"><span class="review-summary-label">Licensing Body:</span><span class="review-summary-val">${f.licensingBoard}</span></div>
      <div class="review-summary-row"><span class="review-summary-label">License Number:</span><span class="review-summary-val" style="font-family: monospace;">${f.licenseNumber} (Admitted ${f.yearAdmitted})</span></div>
      <div class="review-summary-row"><span class="review-summary-label">Practice Location:</span><span class="review-summary-val">${f.location}</span></div>
      <div class="review-summary-row"><span class="review-summary-label">Specialties (${f.specialties.length}):</span><span class="review-summary-val">${f.specialties.join(', ') || "General Practice"}</span></div>
    `;
  }

  handleSubmit() {
    this.syncForm();

    const agreeCheck = document.getElementById("reg-agree-terms");
    if (agreeCheck && !agreeCheck.checked) {
      showToast("Please agree to the professional code of conduct and verification terms.", "warning");
      return;
    }

    if (!window.PropertyStore) return;

    const newApp = window.PropertyStore.submitProfessionalApplication(this.formData);

    this.openSuccessModal(newApp);
  }

  openSuccessModal(app) {
    let modal = document.getElementById("pro-register-success-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "pro-register-success-modal";
      modal.className = "modal-overlay";
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="modal-content" style="max-width: 620px; text-align: center; padding: 36px 30px;">
        <div style="width: 72px; height: 72px; background: var(--emerald-light); color: var(--emerald); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px;">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
        <h3 style="font-size: 1.6rem; font-weight: 800; color: var(--slate-900); margin-bottom: 8px;">
          Credentials Submitted for Verification!
        </h3>
        <p style="color: var(--slate-600); font-size: 0.95rem; line-height: 1.6; margin-bottom: 24px;">
          Thank you, <strong>${app.fullName}</strong>. Your application as a verified <strong>${app.professionLabel}</strong> has entered our credential verification queue. Our audit team checks active bar / licensing board status within 24-48 hours.
        </p>

        <div style="background: var(--slate-50); border: 1px solid var(--slate-200); border-radius: 12px; padding: 16px; text-align: left; margin-bottom: 24px; font-size: 0.875rem;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
            <span style="color: var(--slate-500);">Application Reference:</span>
            <strong>${app.id}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
            <span style="color: var(--slate-500);">Licensing Board Verified:</span>
            <span>${app.licensingBoard}</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--slate-500);">Verification Status:</span>
            <span class="badge badge-pending">Pending Credential Audit</span>
          </div>
        </div>

        <div style="display: flex; gap: 12px; justify-content: center;">
          <a href="professional-verification.html" class="btn btn-primary">Open Admin Verification Portal →</a>
          <a href="professionals.html" class="btn btn-outline">Back to Directory</a>
        </div>
      </div>
    `;

    modal.classList.add("active");
  }
}

// Global instance
let proRegWizard;
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("pro-step-1")) {
    proRegWizard = new ProfessionalRegistrationWizard();
  }
});
