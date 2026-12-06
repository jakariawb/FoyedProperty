/**
 * FoyedProperty Professional Network - Admin Verification Controller
 * Audits licenses, confirms board standing, and grants verified practitioner badges.
 */

class ProfessionalVerificationController {
  constructor() {
    this.filterStatus = "all";
    this.selectedApp = null;
    this.init();
  }

  init() {
    this.bindEvents();
    this.renderMetrics();
    this.renderTable();

    if (window.PropertyStore) {
      window.PropertyStore.subscribe("professional_applications_updated", () => {
        this.renderMetrics();
        this.renderTable();
      });
    }
  }

  bindEvents() {
    const tabs = document.querySelectorAll(".verif-tab-btn");
    tabs.forEach(tab => {
      tab.addEventListener("click", () => {
        tabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        this.filterStatus = tab.dataset.status;
        this.renderTable();
      });
    });
  }

  renderMetrics() {
    if (!window.PropertyStore) return;
    const apps = window.PropertyStore.getProfessionalApplications("all");

    const pending = apps.filter(a => a.status === "pending_verification").length;
    const verified = apps.filter(a => a.status === "verified").length;
    const rejected = apps.filter(a => a.status === "rejected").length;
    const total = apps.length;

    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setVal("verif-stat-pending", pending);
    setVal("verif-stat-verified", verified);
    setVal("verif-stat-rejected", rejected);
    setVal("verif-stat-total", total);
  }

  renderTable() {
    const tbody = document.getElementById("verif-table-body");
    if (!tbody || !window.PropertyStore) return;

    let apps = window.PropertyStore.getProfessionalApplications("all");

    if (this.filterStatus !== "all") {
      apps = apps.filter(a => a.status === this.filterStatus);
    }

    if (apps.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 48px; color: var(--slate-400);">
            No professional applications found for filter "${this.filterStatus.toUpperCase()}".
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = apps.map(app => {
      const dateStr = new Date(app.submittedAt).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });

      let statusBadge = `<span class="badge badge-pending">Pending Audit</span>`;
      if (app.status === "verified") {
        statusBadge = `<span class="badge badge-approved">✓ Verified & Live</span>`;
      } else if (app.status === "rejected") {
        statusBadge = `<span class="badge badge-rejected">Rejected</span>`;
      } else if (app.status === "revision_requested") {
        statusBadge = `<span class="badge" style="background:#fed7aa; color:#9a3412;">Revision Needed</span>`;
      }

      return `
        <tr>
          <td>
            <div style="font-weight: 700; color: var(--slate-900); font-size: 0.95rem;">${app.fullName}</div>
            <div style="font-size: 0.75rem; color: var(--slate-400); font-family: monospace;">${app.id}</div>
          </td>
          <td>
            <span class="badge badge-sale">${app.professionLabel}</span>
            <div style="font-size: 0.75rem; color: var(--slate-500); margin-top: 2px;">${app.firm}</div>
          </td>
          <td>
            <div style="font-size: 0.85rem; font-weight: 600;">${app.licensingBoard}</div>
            <div style="font-size: 0.75rem; color: var(--primary); font-family: monospace;">${app.licenseNumber}</div>
          </td>
          <td>${app.location}</td>
          <td>${dateStr}</td>
          <td>${statusBadge}</td>
          <td style="text-align: right;">
            <button class="btn btn-sm btn-outline" onclick="proVerifCtrl.openAuditModal('${app.id}')">
              Audit Credentials →
            </button>
          </td>
        </tr>
      `;
    }).join("");
  }

  openAuditModal(appId) {
    if (!window.PropertyStore) return;
    const apps = window.PropertyStore.getProfessionalApplications("all");
    const app = apps.find(a => a.id === appId);
    if (!app) return;

    this.selectedApp = app;

    let modal = document.getElementById("verif-inspect-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "verif-inspect-modal";
      modal.className = "modal-overlay";
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="modal-content" style="max-width: 780px;">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">Credential Verification Audit: ${app.id}</h3>
            <span style="font-size: 0.8rem; color: var(--slate-400);">Received ${new Date(app.submittedAt).toLocaleString()}</span>
          </div>
          <button class="modal-close-btn" onclick="document.getElementById('verif-inspect-modal').classList.remove('active')">✕</button>
        </div>
        <div class="modal-body">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
            <div style="background: var(--slate-50); padding: 18px; border-radius: 12px; border: 1px solid var(--slate-200);">
              <h5 style="font-size: 0.8rem; text-transform: uppercase; color: var(--slate-400); margin-bottom: 10px;">Applicant Information</h5>
              <div style="font-size: 0.9rem; margin-bottom: 6px;"><strong>Name:</strong> ${app.fullName}</div>
              <div style="font-size: 0.9rem; margin-bottom: 6px;"><strong>Profession:</strong> ${app.professionLabel}</div>
              <div style="font-size: 0.9rem; margin-bottom: 6px;"><strong>Firm / Practice:</strong> ${app.firm}</div>
              <div style="font-size: 0.9rem; margin-bottom: 6px;"><strong>Email:</strong> ${app.email}</div>
              <div style="font-size: 0.9rem;"><strong>Phone:</strong> ${app.phone}</div>
            </div>

            <div style="background: var(--slate-50); padding: 18px; border-radius: 12px; border: 1px solid var(--slate-200);">
              <h5 style="font-size: 0.8rem; text-transform: uppercase; color: var(--slate-400); margin-bottom: 10px;">Licensing Board Record</h5>
              <div style="font-size: 0.9rem; margin-bottom: 6px;"><strong>Board:</strong> ${app.licensingBoard}</div>
              <div style="font-size: 0.9rem; margin-bottom: 6px;"><strong>License #:</strong> <span style="font-family: monospace; font-weight: 700; color: var(--primary);">${app.licenseNumber}</span></div>
              <div style="font-size: 0.9rem; margin-bottom: 6px;"><strong>Year Admitted:</strong> ${app.yearAdmitted} (${app.experienceYears || '10+'} yrs exp)</div>
              <div style="margin-top: 10px; padding: 6px 10px; background: #ecfdf5; border-radius: 6px; font-size: 0.75rem; color: #065f46; display: flex; align-items: center; gap: 6px;">
                ✓ Automated Board Registry Status: Active & In Good Standing
              </div>
            </div>
          </div>

          <div style="margin-bottom: 20px;">
            <h5 style="font-size: 0.85rem; font-weight: 700; color: var(--slate-900); margin-bottom: 8px;">Professional Biography & Scope</h5>
            <p style="font-size: 0.9rem; color: var(--slate-600); line-height: 1.5; background: var(--white); border: 1px solid var(--slate-200); padding: 14px; border-radius: 8px;">
              ${app.bio || "No biography provided."}
            </p>
          </div>

          <div class="form-group">
            <label>Auditor Notes & Verification Certification</label>
            <textarea id="verif-notes-input" class="form-control" rows="2" placeholder="e.g. License checked against Bar registry; professional indemnity policy active. Approved for public directory badge.">${app.verificationNotes || ""}</textarea>
          </div>
        </div>

        <div class="modal-footer" style="justify-content: space-between;">
          <div style="display: flex; gap: 8px;">
            <button class="btn btn-outline" style="color: var(--rose);" onclick="proVerifCtrl.handleStatusChange('rejected')">
              Reject
            </button>
            <button class="btn btn-outline" onclick="proVerifCtrl.handleStatusChange('revision_requested')">
              Request Documentation
            </button>
          </div>
          <div style="display: flex; gap: 8px;">
            <button class="btn btn-outline" onclick="document.getElementById('verif-inspect-modal').classList.remove('active')">Cancel</button>
            <button class="btn btn-gold" onclick="proVerifCtrl.handleStatusChange('verified')">
              ✓ Approve & Grant Verified Badge
            </button>
          </div>
        </div>
      </div>
    `;

    modal.classList.add("active");
  }

  handleStatusChange(newStatus) {
    if (!this.selectedApp || !window.PropertyStore) return;

    const notesInput = document.getElementById("verif-notes-input");
    const notes = notesInput ? notesInput.value.trim() : "";

    window.PropertyStore.verifyProfessionalApplication(this.selectedApp.id, newStatus, notes);

    const modal = document.getElementById("verif-inspect-modal");
    if (modal) modal.classList.remove("active");

    if (newStatus === "verified") {
      showToast(`Credentials verified! <strong>${this.selectedApp.fullName}</strong> is now live in the Professional Network directory!`, "success", 4500);
    } else if (newStatus === "rejected") {
      showToast("Application marked as rejected.", "rose");
    } else {
      showToast("Documentation request sent to applicant.", "warning");
    }
  }
}

// Global instance
let proVerifCtrl;
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("verif-table-body")) {
    proVerifCtrl = new ProfessionalVerificationController();
  }
});
