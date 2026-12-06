/**
 * FoyedProperty Knowledge Center - Publication Engine
 * Allows editors and staff to draft and publish market reports, regulatory updates, and area guides.
 */

class KnowledgePublishController {
  constructor() {
    this.init();
  }

  init() {
    this.bindEvents();
    this.populateAuthors();
  }

  populateAuthors() {
    const select = document.getElementById("pub-author-select");
    if (!select || !window.PropertyStore) return;

    const consultants = window.PropertyStore.getConsultants();
    select.innerHTML = consultants.map(c => `
      <option value="${c.name}">${c.name} (${c.title})</option>
    `).join("");
  }

  bindEvents() {
    const form = document.getElementById("article-publish-form");
    if (form) {
      form.addEventListener("submit", (e) => this.handlePublish(e));
    }
  }

  handlePublish(e) {
    e.preventDefault();
    if (!window.PropertyStore) return;

    const val = (id) => {
      const el = document.getElementById(id);
      return el ? el.value.trim() : "";
    };

    const title = val("pub-title");
    const category = val("pub-category");
    const type = val("pub-type");
    const readTime = val("pub-readtime") || "6 min read";
    const authorName = val("pub-author-select");
    const coverImage = val("pub-cover-url") || "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80";
    const summary = val("pub-summary");
    const takeawaysRaw = val("pub-takeaways");
    const content = val("pub-content");
    const tagsRaw = val("pub-tags");
    const disclaimer = val("pub-disclaimer");

    if (!title || !category || !summary || !content) {
      showToast("Please fill out all required fields.", "warning");
      return;
    }

    const consultants = window.PropertyStore.getConsultants();
    const authorObj = consultants.find(c => c.name === authorName) || {
      name: authorName,
      title: "Research Analyst",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
      credentials: "FoyedProperty Research Group"
    };

    const keyTakeaways = takeawaysRaw.split("\n").map(t => t.trim()).filter(t => t.length > 0);
    const tags = tagsRaw.split(",").map(t => t.trim()).filter(t => t.length > 0);

    const categoryLabels = {
      "land-docs": "Land Documents",
      "property-law": "Property Law",
      "registration": "Registration",
      "buying": "Buying Guides",
      "investment": "Investment Strategies",
      "market-reports": "Market Reports",
      "area-guides": "Area Guides"
    };

    const newArticle = window.PropertyStore.publishArticle({
      title,
      category,
      categoryLabel: categoryLabels[category] || "Educational Guide",
      type,
      readTime,
      author: authorObj,
      coverImage,
      summary,
      keyTakeaways: keyTakeaways.length ? keyTakeaways : [
        "Verified insights from the FoyedProperty Research Group.",
        "Always cross-reference municipal regulations before closing."
      ],
      contentHtml: `<div class="published-user-content">${content}</div>`,
      tags: tags.length ? tags : ["Real Estate", "Insights"],
      legalDisclaimer: disclaimer || "Notice & Legal Disclaimer: This publication provides general educational information only and does not constitute formal legal counsel, tax advice, or certified investment recommendations. For specific legal determinations, consult FoyedProperty Consultancy."
    });

    e.target.reset();
    this.openSuccessModal(newArticle);
  }

  openSuccessModal(art) {
    let modal = document.getElementById("publish-success-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "publish-success-modal";
      modal.className = "modal-overlay";
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="modal-content" style="max-width: 600px; text-align: center; padding: 36px 28px;">
        <div style="width: 68px; height: 68px; background: var(--emerald-light); color: var(--emerald); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px;">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
        <h3 style="font-size: 1.5rem; font-weight: 800; color: var(--slate-900); margin-bottom: 8px;">
          Article Published Successfully!
        </h3>
        <p style="color: var(--slate-600); font-size: 0.95rem; line-height: 1.5; margin-bottom: 20px;">
          "<strong>${art.title}</strong>" is now live on the Knowledge Center hub under the <strong>${art.categoryLabel}</strong> section.
        </p>
        <div style="display: flex; gap: 12px; justify-content: center;">
          <a href="article-detail.html?id=${art.id}" class="btn btn-primary">
            Read Live Article →
          </a>
          <a href="knowledge-center.html" class="btn btn-outline">
            Back to Knowledge Hub
          </a>
        </div>
      </div>
    `;

    modal.classList.add("active");
  }
}

// Global instance
let pubCtrl;
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("article-publish-form")) {
    pubCtrl = new KnowledgePublishController();
  }
});
