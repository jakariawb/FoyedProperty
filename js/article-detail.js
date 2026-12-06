/**
 * FoyedProperty Knowledge Center - Article Reader Controller
 * Sticky table of contents, scroll reading progress, and related articles.
 */

class ArticleDetailController {
  constructor() {
    this.articleId = null;
    this.article = null;
    this.init();
  }

  init() {
    const params = new URLSearchParams(window.location.search);
    this.articleId = params.get("slug") || params.get("id") || "art-101";

    if (!window.PropertyStore) {
      setTimeout(() => this.init(), 100);
      return;
    }

    this.article = window.PropertyStore.getArticleById(this.articleId);
    if (!this.article) {
      const all = window.PropertyStore.getArticles("all");
      this.article = all[0];
    }

    if (!this.article) return;

    this.renderArticle();
    this.renderTableOfContents();
    this.renderRelatedArticles();
    this.setupScrollProgress();
    this.setupTOCSpy();
  }

  renderArticle() {
    const a = this.article;
    document.title = `${a.title} | FoyedProperty Knowledge Center`;

    // Breadcrumbs
    const currentCrumb = document.getElementById("crumb-article-title");
    const categoryCrumb = document.getElementById("crumb-article-category");
    if (currentCrumb) currentCrumb.textContent = a.title;
    if (categoryCrumb) {
      categoryCrumb.textContent = a.categoryLabel;
      categoryCrumb.href = `knowledge-center.html?category=${a.category}`;
    }

    // Hero details
    const categoryBadge = document.getElementById("reader-category-badge");
    const titleEl = document.getElementById("reader-title");
    const summaryEl = document.getElementById("reader-summary");
    const authorImg = document.getElementById("reader-author-img");
    const authorName = document.getElementById("reader-author-name");
    const authorTitle = document.getElementById("reader-author-title");
    const dateEl = document.getElementById("reader-date");
    const readTimeEl = document.getElementById("reader-readtime");
    const coverEl = document.getElementById("reader-cover-img");

    if (categoryBadge) categoryBadge.textContent = a.categoryLabel;
    if (titleEl) titleEl.textContent = a.title;
    if (summaryEl) summaryEl.textContent = a.summary;
    if (authorImg) authorImg.src = a.author.avatar;
    if (authorName) authorName.textContent = a.author.name;
    if (authorTitle) authorTitle.textContent = a.author.title;
    if (dateEl) dateEl.textContent = new Date(a.publishedDate).toLocaleDateString([], { month: "long", day: "numeric", year: "numeric" });
    if (readTimeEl) readTimeEl.textContent = a.readTime;
    if (coverEl) coverEl.src = a.coverImage;

    // Key Takeaways
    const takeawaysBox = document.getElementById("reader-key-takeaways");
    if (takeawaysBox && a.keyTakeaways) {
      takeawaysBox.innerHTML = `
        <div class="key-takeaways-title">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
          Executive Summary & Key Takeaways
        </div>
        ${a.keyTakeaways.map(t => `
          <div class="key-takeaway-item">
            <span style="font-weight: 800; color: #166534;">•</span>
            <span>${t}</span>
          </div>
        `).join('')}
      `;
    }

    // Content Body
    const contentEl = document.getElementById("reader-content-body");
    if (contentEl) contentEl.innerHTML = a.contentHtml;

    // Legal Disclaimer
    const disclaimerEl = document.getElementById("reader-legal-disclaimer");
    if (disclaimerEl) {
      disclaimerEl.textContent = a.legalDisclaimer;
    }
  }

  renderTableOfContents() {
    const tocList = document.getElementById("reader-toc-list");
    if (!tocList || !this.article.tableOfContents) return;

    tocList.innerHTML = this.article.tableOfContents.map((item, idx) => `
      <a href="#${item.id}" class="toc-link ${idx === 0 ? 'active' : ''}" data-target="${item.id}">
        ${item.title}
      </a>
    `).join("");
  }

  renderRelatedArticles() {
    const grid = document.getElementById("reader-related-grid");
    if (!grid || !window.PropertyStore) return;

    const all = window.PropertyStore.getArticles("all");
    const related = all.filter(item => item.id !== this.article.id).slice(0, 3);

    grid.innerHTML = related.map(art => `
      <article class="article-card">
        <div class="article-card-media" style="height: 160px;">
          <img src="${art.coverImage}" alt="${art.title}" class="article-card-img" />
        </div>
        <div class="article-card-content" style="padding: 16px;">
          <span class="badge badge-sale" style="width: fit-content; margin-bottom: 8px;">${art.categoryLabel}</span>
          <h4 style="font-size: 1.05rem; font-weight: 700; line-height: 1.35; margin-bottom: 8px;">
            <a href="article-detail.html?id=${art.id}">${art.title}</a>
          </h4>
          <div style="font-size: 0.75rem; color: var(--slate-400); margin-top: auto;">
            ${art.readTime} • By ${art.author.name.split(' ')[1] || art.author.name}
          </div>
        </div>
      </article>
    `).join("");
  }

  setupScrollProgress() {
    const progressBar = document.getElementById("reading-progress-bar");
    if (!progressBar) return;

    window.addEventListener("scroll", () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = (window.scrollY / totalScroll) * 100;
      progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    });
  }

  setupTOCSpy() {
    window.addEventListener("scroll", () => {
      const sections = document.querySelectorAll(".article-prose section[id]");
      const tocLinks = document.querySelectorAll(".toc-link");

      let currentActiveId = "";
      sections.forEach(sec => {
        const top = sec.getBoundingClientRect().top;
        if (top <= 140) {
          currentActiveId = sec.getAttribute("id");
        }
      });

      if (currentActiveId) {
        tocLinks.forEach(link => {
          link.classList.toggle("active", link.dataset.target === currentActiveId);
        });
      }
    });
  }
}

// Global instance
let articleDetailCtrl;
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("reader-title")) {
    articleDetailCtrl = new ArticleDetailController();
  }
});
