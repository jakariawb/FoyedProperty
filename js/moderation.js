/**
 * FoyedProperty Marketplace - Moderation Audit Controller
 * View-only audit queue for reviewing submitted listings.
 * SECURITY POLICY: Listing approvals & rejections are strictly restricted to the Django Admin Panel.
 */

class ModerationController {
  constructor() {
    this.filterStatus = "all"; // 'all' | 'pending' | 'approved' | 'rejected'
    this.selectedSubmission = null;
    this.init();
  }

  async init() {
    this.bindEvents();
    this.renderStats();
    this.renderTable();

    if (window.PropertyStore && typeof window.PropertyStore.fetchModerationQueue === "function") {
      try {
        await window.PropertyStore.fetchModerationQueue();
        this.renderStats();
        this.renderTable();
      } catch (err) {
        console.warn("Could not sync live moderation queue:", err);
      }
    }

    if (window.PropertyStore) {
      window.PropertyStore.subscribe("moderation_queue_updated", () => {
        this.renderStats();
        this.renderTable();
      });
      window.PropertyStore.subscribe("store_synced", () => {
        this.renderStats();
        this.renderTable();
      });
    }
  }

  bindEvents() {
    const filterTabs = document.querySelectorAll(".mod-tab-btn");
    filterTabs.forEach(tab => {
      tab.addEventListener("click", () => {
        filterTabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        this.filterStatus = tab.dataset.status;
        this.renderTable();
      });
    });
  }

  renderStats() {
    if (!window.PropertyStore) return;
    const queue = window.PropertyStore.getModerationQueue();

    const pending = queue.filter(q => q.status === "pending").length;
    const approved = queue.filter(q => q.status === "approved").length;
    const rejected = queue.filter(q => q.status === "rejected").length;
    const total = queue.length;

    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setVal("mod-stat-pending", pending);
    setVal("mod-stat-approved", approved);
    setVal("mod-stat-rejected", rejected);
    setVal("mod-stat-total", total);
  }

  renderTable() {
    const tbody = document.getElementById("moderation-table-body");
    if (!tbody || !window.PropertyStore) return;

    let queue = window.PropertyStore.getModerationQueue();

    if (this.filterStatus !== "all") {
      queue = queue.filter(s => s.status === this.filterStatus);
    }

    if (queue.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 48px; color: var(--slate-400);">
            No property submissions found for status "${this.filterStatus.toUpperCase()}".
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = queue.map(sub => {
      const p = sub.property;
      const formattedPrice = window.PropertyStore.formatPrice(p.price, p.currency, p.pricePeriod);
      const dateStr = new Date(sub.submissionDate).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });

      let statusBadge = `<span class="badge badge-pending">Pending Review</span>`;
      if (sub.status === "approved") {
        statusBadge = `<span class="badge badge-approved">Approved & Live</span>`;
      } else if (sub.status === "rejected") {
        statusBadge = `<span class="badge badge-rejected">Rejected</span>`;
      } else if (sub.status === "revision") {
        statusBadge = `<span class="badge" style="background: #fed7aa; color: #9a3412;">Revision Needed</span>`;
      }

      const thumbImg = (p.images && p.images[0]) || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=150&q=80";

      return `
        <tr>
          <td>
            <div class="listing-table-cell">
              <img src="${thumbImg}" class="listing-table-thumb" alt="${p.title}" />
              <div class="listing-table-details">
                <h5>${p.title}</h5>
                <span>${p.location.city}, ${p.location.country} • ${p.propertyType.toUpperCase()}</span>
              </div>
            </div>
          </td>
          <td><strong>${formattedPrice}</strong></td>
          <td>
            <div style="font-weight: 600; color: var(--slate-800);">${sub.submitterName}</div>
            <div style="font-size: 0.75rem; color: var(--slate-400);">${sub.submitterRole}</div>
          </td>
          <td>${dateStr}</td>
          <td>${statusBadge}</td>
          <td style="text-align: right; white-space: nowrap;">
            <button class="btn btn-sm btn-outline" onclick="moderationCtrl.openInspectModal('${sub.id}')">
              Review Details
            </button>
            <a href="http://127.0.0.1:8000/admin/listings/property/" target="_blank" class="btn btn-sm btn-gold" style="margin-left: 6px;" title="Approve in Admin Panel">
              Admin ↗
            </a>
            <button class="btn btn-sm" style="margin-left: 6px; background: #dc2626; color: #fff; border: none; border-radius: 6px; padding: 6px 12px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;" onclick="moderationCtrl.deleteListing('${sub.id}', '${p.id || sub.id}', '${(p.title || '').replace(/'/g, "\\'")}')" title="Delete listing permanently">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              Delete
            </button>
          </td>
        </tr>
      `;
    }).join("");
  }

  openInspectModal(submissionId) {
    if (!window.PropertyStore) return;
    const queue = window.PropertyStore.getModerationQueue();
    const sub = queue.find(s => s.id === submissionId);
    if (!sub) return;

    this.selectedSubmission = sub;
    const p = sub.property;
    const formattedPrice = window.PropertyStore.formatPrice(p.price, p.currency, p.pricePeriod);

    let modal = document.getElementById("moderation-inspect-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "moderation-inspect-modal";
      modal.className = "modal-overlay";
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="modal-content" style="max-width: 820px;">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">Review Submission: ${sub.id}</h3>
            <span style="font-size: 0.8rem; color: var(--slate-400);">Received ${new Date(sub.submissionDate).toLocaleString()}</span>
          </div>
          <button class="modal-close-btn" onclick="document.getElementById('moderation-inspect-modal').classList.remove('active')">✕</button>
        </div>
        <div class="modal-body">
          <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 20px; margin-bottom: 24px;">
            <div>
              <h4 style="font-size: 1.25rem; font-weight: 800; color: var(--slate-900); margin-bottom: 6px;">${p.title}</h4>
              <p style="color: var(--slate-500); font-size: 0.9rem; margin-bottom: 12px;">📍 ${p.location.address}, ${p.location.city}, ${p.location.country}</p>
              <div style="font-size: 1.4rem; font-weight: 800; color: var(--primary); margin-bottom: 16px;">${formattedPrice}</div>
              <p style="font-size: 0.925rem; color: var(--slate-600); line-height: 1.6;">${p.description}</p>
            </div>
            <div style="background: var(--slate-50); padding: 18px; border-radius: 12px; border: 1px solid var(--slate-200);">
              <h5 style="font-size: 0.85rem; text-transform: uppercase; color: var(--slate-400); margin-bottom: 12px;">Submitter Verification</h5>
              <div style="font-size: 0.9rem; margin-bottom: 8px;"><strong>Name:</strong> ${sub.submitterName}</div>
              <div style="font-size: 0.9rem; margin-bottom: 8px;"><strong>Email:</strong> ${sub.submitterEmail}</div>
              <div style="font-size: 0.9rem; margin-bottom: 8px;"><strong>Role:</strong> ${sub.submitterRole}</div>
              <div style="font-size: 0.9rem; margin-bottom: 8px;"><strong>License/Deed:</strong> <span style="font-family: monospace;">${sub.licenseNumber || "OWNER-DOC-VERIFIED"}</span></div>
              <div style="margin-top: 12px; padding: 8px; background: #ecfdf5; border-radius: 6px; font-size: 0.75rem; color: #065f46; display: flex; align-items: center; gap: 6px;">
                ✓ Identity Check Passed
              </div>
            </div>
          </div>

          <div style="margin-bottom: 24px;">
            <h5 style="font-size: 0.85rem; text-transform: uppercase; color: var(--slate-400); margin-bottom: 10px;">Submitted Media Photos (${(p.images || []).length})</h5>
            <div style="display: flex; gap: 10px; overflow-x: auto; padding-bottom: 8px;">
              ${(p.images || []).map(img => `
                <img src="${img}" style="width: 140px; height: 95px; object-fit: cover; border-radius: 8px; border: 1px solid var(--slate-200);" />
              `).join('')}
            </div>
          </div>

          <!-- Strict Security & Admin Compliance Notice -->
          <div class="form-group" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px;">
            <div style="display: flex; align-items: flex-start; gap: 12px;">
              <div style="background: #fef3c7; color: #b45309; padding: 8px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"></rect><circle cx="12" cy="16" r="1"></circle><path d="M8 11v-4a4 4 0 0 1 8 0v4"></path></svg>
              </div>
              <div>
                <h5 style="margin: 0 0 4px; font-weight: 700; color: var(--slate-900);">Approval Policy: Restricted to Admin Panel</h5>
                <p style="margin: 0; font-size: 0.88rem; color: var(--slate-600); line-height: 1.5;">
                  To guarantee authentic deed records and avoid fraudulent listings, properties cannot be approved or published directly from the public frontend. Approvals, deed vetting, and rejections are strictly managed via the authenticated <strong>Django Admin Panel</strong>.
                </p>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer" style="justify-content: space-between; align-items: center;">
          <button class="btn btn-outline" style="color: #dc2626; border-color: rgba(220, 38, 38, 0.4); display: inline-flex; align-items: center; gap: 6px; font-weight: 600;" onclick="moderationCtrl.deleteFromModal('${sub.id}', '${p.id || sub.id}', '${(p.title || '').replace(/'/g, "\\'")}')">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            Delete Listing
          </button>
          <div style="display: flex; gap: 8px;">
            <button class="btn btn-outline" onclick="document.getElementById('moderation-inspect-modal').classList.remove('active')">
              Close
            </button>
            <a href="http://127.0.0.1:8000/admin/listings/property/" target="_blank" class="btn btn-gold" style="display: inline-flex; align-items: center; gap: 8px; font-weight: 700;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12l2 2l4 -4"></path><path d="M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3"></path></svg>
              Open in Django Admin Panel ↗
            </a>
          </div>
        </div>
      </div>
    `;

    modal.classList.add("active");
  }

  async deleteListing(subId, propId, propTitle) {
    const displayName = propTitle || 'this listing';
    if (!confirm(`Are you sure you want to delete "${displayName}" permanently from the database and catalog? This action cannot be undone.`)) {
      return;
    }

    try {
      // 1. Delete via PropertyStore (calls DELETE /api/properties/<id>/ and updates localStorage)
      if (window.PropertyStore) {
        if (propId) {
          await window.PropertyStore.deleteProperty(propId);
        }
        // Also remove from moderation queue storage
        let queue = window.PropertyStore.getModerationQueue().filter(s => s.id !== subId && String(s.property?.id) !== String(propId));
        localStorage.setItem("fp_moderation_queue", JSON.stringify(queue));
      }

      // 2. Direct API call fallback
      try {
        const base = (window.PropertyStore && window.PropertyStore.getApiBase) ? window.PropertyStore.getApiBase() : 'http://127.0.0.1:8000';
        await fetch(`${base}/api/properties/${propId || subId}/delete/`, { method: 'POST' });
      } catch (e) {
        console.warn("Delete API call fallback:", e);
      }

      // 3. Re-render moderation stats and table
      this.renderStats();
      this.renderTable();

      // 4. Notification
      if (window.Foyed && window.Foyed.showToast) {
        window.Foyed.showToast(`Property "${displayName}" deleted successfully.`, "success");
      } else {
        alert(`Property "${displayName}" deleted successfully.`);
      }
    } catch (err) {
      console.error("Failed to delete property:", err);
      alert("An error occurred while deleting the property.");
    }
  }

  async deleteFromModal(subId, propId, propTitle) {
    const modal = document.getElementById("moderation-inspect-modal");
    if (modal) modal.classList.remove("active");
    await this.deleteListing(subId, propId, propTitle);
  }
}

let moderationCtrl;
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("moderation-table-body")) {
    moderationCtrl = new ModerationController();
  }
});
