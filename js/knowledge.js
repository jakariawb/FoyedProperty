/**
 * FoyedProperty Knowledge Center - Hub Controller
 * Handles article filtering, instant search, category pill toggles, and downloads.
 */

class KnowledgeCenterController {
  constructor() {
    this.currentCategory = "all";
    this.searchKeyword = "";
    this.init();
  }

  init() {
    this.bindEvents();
    this.parseURLParams();
    this.renderHub();
  }

  parseURLParams() {
    const params = new URLSearchParams(window.location.search);
    if (params.has("category")) {
      this.currentCategory = params.get("category");
      const pills = document.querySelectorAll(".knowledge-cat-pill");
      pills.forEach(p => {
        p.classList.toggle("active", p.dataset.category === this.currentCategory);
      });
    }
  }

  bindEvents() {
    // Category Filter Pills
    const pills = document.querySelectorAll(".knowledge-cat-pill");
    pills.forEach(pill => {
      pill.addEventListener("click", () => {
        pills.forEach(p => p.classList.remove("active"));
        pill.classList.add("active");
        this.currentCategory = pill.dataset.category;
        this.renderHub();
      });
    });

    // Search Input
    const searchInput = document.getElementById("knowledge-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchKeyword = e.target.value.trim();
        this.renderHub();
      });
    }
  }

  renderHub() {
    if (!window.PropertyStore) return;
    const articles = window.PropertyStore.getArticles(this.currentCategory, this.searchKeyword);

    this.renderPillarFeatured(articles);
    this.renderArticlesGrid(articles);
  }

  renderPillarFeatured(articles) {
    const pillarContainer = document.getElementById("pillar-article-container");
    if (!pillarContainer) return;

    // Pick top featured or first article
    const featured = articles.find(a => a.isFeatured) || articles[0];

    if (!featured || this.searchKeyword) {
      pillarContainer.style.display = "none";
      return;
    }

    pillarContainer.style.display = "block";
    const takeawayText = featured.keyTakeaways ? featured.keyTakeaways[0] : "";

    pillarContainer.innerHTML = `
      <article class="pillar-article-card">
        <div class="pillar-card-media">
          <img src="${featured.coverImage}" alt="${featured.title}" />
        </div>
        <div class="pillar-card-body">
          <div class="pillar-badges-row">
            <span class="badge badge-sale">${featured.categoryLabel}</span>
            <span class="badge badge-featured"><svg class="ti ti-star" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="none" style="vertical-align:-1px; margin-right:3px;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>Featured Pillar Guide</span>
            <span style="font-size: 0.75rem; color: var(--slate-400);">${featured.readTime}</span>
          </div>
          <h2 class="pillar-title">
            <a href="article-detail.html?id=${featured.id}">${featured.title}</a>
          </h2>
          <p class="pillar-summary">${featured.summary}</p>
          ${takeawayText ? `
            <div class="pillar-takeaways-mini">
              <strong>Core Insight:</strong> ${takeawayText}
            </div>
          ` : ''}
          <div class="pillar-footer">
            <div class="author-mini">
              <img src="${featured.author.avatar}" alt="${featured.author.name}" class="author-mini-img" />
              <div>
                <div class="author-mini-name">${featured.author.name}</div>
                <div class="author-mini-title">${featured.author.title}</div>
              </div>
            </div>
            <a href="article-detail.html?id=${featured.id}" class="btn btn-primary btn-sm">
              Read Guide →
            </a>
          </div>
        </div>
      </article>
    `;
  }

  renderArticlesGrid(articles) {
    const grid = document.getElementById("knowledge-articles-grid");
    if (!grid) return;

    if (articles.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 64px 20px; background: var(--white); border-radius: 16px; border: 1px dashed var(--slate-300);">
          <div style="margin-bottom: 12px; color: var(--slate-400);"><svg class="ti ti-books" width="48" height="48" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="4" height="16" rx="1"></rect><rect x="9" y="4" width="4" height="16" rx="1"></rect><path d="M5 8h4"></path><path d="M9 16h4"></path><path d="M13.803 4.56l2.184 -.53c.562 -.135 1.133 .19 1.282 .732l3.695 13.418a1.02 1.02 0 0 1 -.634 1.219l-.133 .041l-2.184 .53c-.562 .135 -1.133 -.19 -1.282 -.732l-3.695 -13.418a1.02 1.02 0 0 1 .634 -1.219l.133 -.041z"></path></svg></div>
          <h3 style="font-size: 1.25rem; font-weight: 700; color: var(--slate-900); margin-bottom: 6px;">No articles found</h3>
          <p style="color: var(--slate-500); font-size: 0.9rem; max-width: 420px; margin: 0 auto 16px;">
            Try clearing your search query or selecting a different educational category.
          </p>
          <button class="btn btn-outline" onclick="knowledgeHubCtrl.resetFilters()">Clear Filters</button>
        </div>
      `;
      return;
    }

    grid.innerHTML = articles.map(art => `
      <article class="article-card">
        <div class="article-card-media">
          <img src="${art.coverImage}" alt="${art.title}" class="article-card-img" />
          <div style="position: absolute; top: 12px; left: 12px;">
            <span class="badge ${art.type === 'market-report' ? 'badge-rent' : (art.type === 'area-guide' ? 'badge-lease' : 'badge-sale')}">${art.categoryLabel}</span>
          </div>
        </div>
        <div class="article-card-content">
          <div class="article-card-meta">
            <span><svg class="ti ti-calendar" width="13" height="13" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px; margin-right:3px;"><rect x="4" y="5" width="16" height="16" rx="2"></rect><line x1="16" y1="3" x2="16" y2="7"></line><line x1="8" y1="3" x2="8" y2="7"></line><line x1="4" y1="11" x2="20" y2="11"></line></svg>${new Date(art.publishedDate).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })}</span>
            <span>⏱️ ${art.readTime}</span>
          </div>
          <h3 class="article-card-title">
            <a href="article-detail.html?id=${art.id}">${art.title}</a>
          </h3>
          <p class="article-card-desc">${art.summary}</p>
          <div class="article-card-tags">
            ${(art.tags || []).map(t => `<span class="article-tag-chip">#${t}</span>`).join('')}
          </div>
          <div class="article-card-footer">
            <div class="author-mini">
              <img src="${art.author.avatar}" alt="${art.author.name}" class="author-mini-img" style="width: 30px; height: 30px;" />
              <div style="font-size: 0.75rem; font-weight: 700; color: var(--slate-800);">${art.author.name}</div>
            </div>
            <a href="article-detail.html?id=${art.id}" style="color: var(--primary); font-size: 0.85rem; font-weight: 700;">
              Read →
            </a>
          </div>
        </div>
      </article>
    `).join("");
  }

  resetFilters() {
    this.currentCategory = "all";
    this.searchKeyword = "";
    const input = document.getElementById("knowledge-search-input");
    if (input) input.value = "";
    const pills = document.querySelectorAll(".knowledge-cat-pill");
    pills.forEach(p => p.classList.toggle("active", p.dataset.category === "all"));
    this.renderHub();
  }
}

// Global instance
let knowledgeHubCtrl;
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("knowledge-articles-grid")) {
    knowledgeHubCtrl = new KnowledgeCenterController();
  }
});
