/**
 * FoyedProperty Marketplace - Global Main JavaScript
 * Handles global header, mobile navigation, toast alerts, and modal system.
 */

// Global Toast Alert Helper
// Automatically load auth.js if not already loaded
if (!document.querySelector('script[src*="auth.js"]')) {
  const authScript = document.createElement("script");
  authScript.src = "js/auth.js";
  document.head.appendChild(authScript);
}

// Automatically load i18n.js (Luxury Bilingual EN/BN Engine) if not already loaded
if (!document.querySelector('script[src*="i18n.js"]')) {
  const i18nScript = document.createElement("script");
  i18nScript.src = "js/i18n.js";
  document.head.appendChild(i18nScript);
}

function showToast(message, type = "info", duration = 3500) {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;

  let iconSvg = "";
  if (type === "success") {
    iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
  } else if (type === "rose") {
    iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`;
  } else if (type === "warning") {
    iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;
  } else {
    iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
  }

  toast.innerHTML = `
    ${iconSvg}
    <div style="flex:1;">${message}</div>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = "toastOut 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards";
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  }, duration);
}

// Update Header Badges (Favorites & Moderation Queue)
function updateHeaderBadges() {
  const favCount = window.PropertyStore ? window.PropertyStore.getFavorites().length : 0;
  
  const favBadge = document.getElementById("header-fav-badge");
  if (favBadge) {
    favBadge.textContent = favCount;
    favBadge.style.display = favCount > 0 ? "inline-flex" : "none";
  }

  const favIconBadge = document.getElementById("header-fav-badge-icon");
  if (favIconBadge) {
    favIconBadge.textContent = favCount;
    favIconBadge.style.display = favCount > 0 ? "flex" : "none";
  }

  const modBadge = document.getElementById("header-mod-badge");
  if (modBadge && window.PropertyStore) {
    const pendingCount = window.PropertyStore.getModerationQueue().filter(s => s.status === "pending").length;
    modBadge.textContent = pendingCount;
    modBadge.style.display = pendingCount > 0 ? "inline-flex" : "none";
  }
}

// Render a Standard Property Card HTML
function createPropertyCardHTML(p, viewMode = "grid") {
  const isFav = window.PropertyStore ? window.PropertyStore.isFavorite(p.id) : false;
  const formattedPrice = window.PropertyStore ? window.PropertyStore.formatPrice(p.price, p.currency, p.pricePeriod) : `$${p.price.toLocaleString()}`;
  
  const categoryBadgeClass = p.category === "rent" ? "badge-rent" : (p.category === "lease" ? "badge-lease" : "badge-sale");
  const categoryLabel = p.category === "rent" ? "For Rent" : (p.category === "lease" ? "Commercial Lease" : "For Sale");

  const primaryImage = (p.images && p.images.length > 0) ? p.images[0] : "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80";

  return `
    <article class="property-card ${viewMode === 'list' ? 'list-view' : ''}" data-id="${p.id}" data-category="${p.category}" data-price="${p.price}">
      <div class="property-card-media">
        <img class="property-card-img" src="${primaryImage}" alt="${p.title}" loading="lazy" />
        <div class="property-media-badges">
          <span class="badge ${categoryBadgeClass}">${categoryLabel}</span>
          ${p.isFeatured ? '<span class="badge badge-featured">★ Featured</span>' : ''}
          ${p.isVerified ? '<span class="badge badge-verified">✓ Verified</span>' : ''}
        </div>
        <button class="property-fav-btn ${isFav ? 'active' : ''}" onclick="handleCardFavoriteToggle(event, '${p.id}')" title="Save to Favorites" aria-label="Save to Favorites">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>
        <div class="property-card-price-overlay">
          ${formattedPrice}
        </div>
      </div>
      <div class="property-card-content">
        <div class="property-card-location">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
          <span>${p.location.neighborhood || p.location.city}, ${p.location.country}</span>
        </div>
        <h3 class="property-card-title">
          <a href="property-detail.html?id=${p.id}">${p.title}</a>
        </h3>
        <div class="property-card-specs">
          ${p.specs.bedrooms > 0 ? `
            <div class="spec-item" title="Bedrooms">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"></path>
              </svg>
              <span>${p.specs.bedrooms} Beds</span>
            </div>
          ` : `
            <div class="spec-item" title="Commercial Type">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                <line x1="8" y1="21" x2="16" y2="21"></line>
                <line x1="12" y1="17" x2="12" y2="21"></line>
              </svg>
              <span>${p.propertyType.toUpperCase()}</span>
            </div>
          `}
          <div class="spec-item" title="Bathrooms">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 6h6a3 3 0 0 1 3 3v1H6V9a3 3 0 0 1 3-3zM4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-6z"></path>
            </svg>
            <span>${p.specs.bathrooms} Baths</span>
          </div>
          <div class="spec-item" title="Living Area">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"></path>
            </svg>
            <span>${window.PropertyStore ? window.PropertyStore.formatNumber(p.specs.areaSqFt) : p.specs.areaSqFt} sqft</span>
          </div>
        </div>
        <div class="property-card-footer">
          <div class="agent-mini">
            <img class="agent-mini-avatar" src="${p.agent.avatar}" alt="${p.agent.name}" />
            <div>
              <div class="agent-mini-name">${p.agent.name}</div>
              <div class="agent-mini-title">${p.agent.title.split(' ')[0]} Specialist</div>
            </div>
          </div>
          <div style="display:flex; gap:6px;">
            <button class="btn btn-sm btn-outline" onclick="openQuickView(event, '${p.id}')" title="Quick Preview">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>
            </button>
            <a href="property-detail.html?id=${p.id}" class="btn btn-sm btn-primary">Details</a>
          </div>
        </div>
      </div>
    </article>
  `;
}

// Favorite Toggle Handler from any card
function handleCardFavoriteToggle(e, propId) {
  if (e) e.stopPropagation();
  if (!window.PropertyStore) return;
  const isNowFav = window.PropertyStore.toggleFavorite(propId);
  
  // Find all favorite buttons for this propId on the current page and toggle their state
  const buttons = document.querySelectorAll(`button[onclick*="'${propId}'"]`);
  buttons.forEach(btn => {
    if (btn.classList.contains("property-fav-btn")) {
      if (isNowFav) {
        btn.classList.add("active");
        btn.querySelector("svg").setAttribute("fill", "currentColor");
      } else {
        btn.classList.remove("active");
        btn.querySelector("svg").setAttribute("fill", "none");
      }
    }
  });

  const prop = window.PropertyStore.getPropertyById(propId);
  const title = prop ? prop.title : "Property";
  if (isNowFav) {
    showToast(`<strong>${title}</strong> added to your favorites!`, "rose");
  } else {
    showToast(`Removed from favorites.`, "info");
  }
}

// Quick View Modal
function openQuickView(e, propId) {
  if (e) e.stopPropagation();
  if (!window.PropertyStore) return;
  const prop = window.PropertyStore.getPropertyById(propId);
  if (!prop) return;

  let modal = document.getElementById("quickview-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "quickview-modal";
    modal.className = "modal-overlay";
    document.body.appendChild(modal);
  }

  const formattedPrice = window.PropertyStore.formatPrice(prop.price, prop.currency, prop.pricePeriod);
  const primaryImg = (prop.images && prop.images[0]) || "";

  modal.innerHTML = `
    <div class="modal-content" style="max-width: 780px;">
      <div class="modal-header">
        <div>
          <h3 class="modal-title">${prop.title}</h3>
          <p style="font-size: 0.85rem; color: var(--slate-500); margin-top: 2px;">
            ${prop.location.address}, ${prop.location.city}
          </p>
        </div>
        <button class="modal-close-btn" onclick="closeQuickView()">✕</button>
      </div>
      <div class="modal-body" style="padding: 0;">
        <div style="height: 320px; overflow: hidden; position: relative;">
          <img src="${primaryImg}" alt="${prop.title}" style="width: 100%; height: 100%; object-fit: cover;" />
          <div style="position: absolute; bottom: 16px; left: 16px; background: rgba(15,23,42,0.9); color: white; padding: 6px 14px; border-radius: 8px; font-size: 1.3rem; font-weight: 800;">
            ${formattedPrice}
          </div>
        </div>
        <div style="padding: 24px;">
          <div style="display: flex; gap: 20px; padding-bottom: 16px; border-bottom: 1px solid var(--slate-100); margin-bottom: 16px;">
            <div><strong>${prop.specs.bedrooms}</strong> Beds</div>
            <div><strong>${prop.specs.bathrooms}</strong> Baths</div>
            <div><strong>${window.PropertyStore.formatNumber(prop.specs.areaSqFt)}</strong> sqft</div>
            <div><strong>${prop.specs.yearBuilt}</strong> Year Built</div>
            <div><strong>${prop.propertyType.toUpperCase()}</strong></div>
          </div>
          <p style="color: var(--slate-600); line-height: 1.6; font-size: 0.95rem; margin-bottom: 20px;">
            ${prop.description}
          </p>
          <div style="margin-bottom: 20px;">
            <h5 style="font-size: 0.85rem; text-transform: uppercase; color: var(--slate-400); margin-bottom: 10px;">Highlights</h5>
            <div style="display: flex; flex-wrap: wrap; gap: 8px;">
              ${prop.features.slice(0, 5).map(f => `<span class="badge" style="background: var(--slate-100); color: var(--slate-700);">${f}</span>`).join('')}
            </div>
          </div>
          <div style="display: flex; align-items: center; justify-content: space-between; background: var(--slate-50); padding: 14px 20px; border-radius: var(--radius-md); border: 1px solid var(--slate-200);">
            <div style="display: flex; align-items: center; gap: 12px;">
              <img src="${prop.agent.avatar}" style="width: 44px; height: 44px; border-radius: 50%; object-fit: cover;" />
              <div>
                <div style="font-weight: 700; color: var(--slate-900); font-size: 0.95rem;">${prop.agent.name}</div>
                <div style="font-size: 0.75rem; color: var(--slate-500);">${prop.agent.title}</div>
              </div>
            </div>
            <a href="tel:${prop.agent.phone}" class="btn btn-sm btn-outline">Call Agent</a>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-outline" onclick="closeQuickView()">Close</button>
        <a href="property-detail.html?id=${prop.id}" class="btn btn-primary">Open Full Property Page →</a>
      </div>
    </div>
  `;

  modal.classList.add("active");
  modal.onclick = (e) => {
    if (e.target === modal) closeQuickView();
  };
}

function closeQuickView() {
  const modal = document.getElementById("quickview-modal");
  if (modal) modal.classList.remove("active");
}

// Mobile Hamburger Toggle & Drawer
function setupMobileMenu() {
  const toggleBtn = document.querySelector(".mobile-toggle-btn");
  const drawer = document.querySelector(".mobile-drawer");
  if (toggleBtn && drawer) {
    toggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      drawer.classList.toggle("open");
    });

    // Close drawer when clicking any link inside
    drawer.querySelectorAll("a").forEach(a => {
      a.addEventListener("click", () => {
        drawer.classList.remove("open");
      });
    });

    // Close drawer when clicking outside
    document.addEventListener("click", (e) => {
      if (!drawer.contains(e.target) && !toggleBtn.contains(e.target)) {
        drawer.classList.remove("open");
      }
    });
  }
}

// Desktop & Touch Navigation Dropdown Support (Single-Active Anti-Collision Architecture)
function setupNavDropdowns() {
  const closeAllNavDropdowns = () => {
    document.querySelectorAll(".nav-item-dropdown.dropdown-open").forEach(d => d.classList.remove("dropdown-open"));
  };

  const closeUserDropdown = () => {
    const userMenu = document.getElementById("header-user-dropdown");
    if (userMenu && userMenu.classList.contains("active")) {
      userMenu.classList.remove("active");
    }
  };

  // Click handler for touch devices and portal button toggles
  document.querySelectorAll(".nav-item-dropdown > .nav-link, .nav-item-dropdown > button").forEach(trigger => {
    trigger.addEventListener("click", (e) => {
      const parent = trigger.closest(".nav-item-dropdown");
      if (!parent) return;
      const isAnchor = trigger.tagName === "A" && trigger.getAttribute("href") && trigger.getAttribute("href") !== "#";

      // If clicking a non-navigating button (like Portals) or on tablet/touch, toggle the dropdown
      if (window.innerWidth <= 1160 || !isAnchor) {
        const isOpen = parent.classList.contains("dropdown-open");
        closeAllNavDropdowns();
        closeUserDropdown();
        if (!isOpen) {
          e.preventDefault();
          parent.classList.add("dropdown-open");
        }
      }
    });
  });

  // Anti-collision: hovering any nav item instantly clears any stuck .dropdown-open on other items
  document.querySelectorAll(".nav-item-dropdown").forEach(dropdown => {
    dropdown.addEventListener("mouseenter", () => {
      document.querySelectorAll(".nav-item-dropdown.dropdown-open").forEach(d => {
        if (d !== dropdown) d.classList.remove("dropdown-open");
      });
      closeUserDropdown();
    });
  });

  // When mouse leaves the entire header, clear any opened dropdowns
  const header = document.querySelector(".header");
  if (header) {
    header.addEventListener("mouseleave", () => {
      closeAllNavDropdowns();
    });
  }

  // Close dropdowns on outside click
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav-item-dropdown")) {
      closeAllNavDropdowns();
    }
  });

  // Close on Escape key press
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAllNavDropdowns();
      closeUserDropdown();
    }
  });
}

// Active Nav Link Highlighting Engine (Auto-detects page, category, and section)
function highlightActiveNavLink() {
  const currentPath = window.location.pathname.split("/").pop() || "index.html";
  const urlParams = new URLSearchParams(window.location.search);
  const currentCategory = urlParams.get("category");

  // Reset any active states first
  document.querySelectorAll(".nav-menu .nav-link, .nav-dropdown-item, .mobile-drawer-link").forEach(link => {
    link.classList.remove("active");
  });

  // Explicit mapping for sub-pages to their parent nav dropdowns
  const parentMappings = {
    "property-detail.html": "listings.html",
    "professional-profile.html": "professionals.html",
    "register-professional.html": "professionals.html",
    "article-detail.html": "knowledge-center.html",
    "knowledge-publish.html": "knowledge-center.html",
    "moderation.html": "moderation.html",
    "consultancy-admin.html": "consultancy-admin.html",
    "professional-verification.html": "professional-verification.html"
  };

  const lookupPath = parentMappings[currentPath] || currentPath;

  document.querySelectorAll(".nav-menu .nav-link, .nav-dropdown-item, .mobile-drawer-link").forEach(link => {
    const href = link.getAttribute("href");
    if (!href) return;
    const linkPath = href.split("?")[0].split("#")[0];
    const linkParams = new URLSearchParams(href.split("?")[1] || "");
    const linkCategory = linkParams.get("category");

    if (linkPath === lookupPath || linkPath === currentPath) {
      if (currentCategory && linkCategory) {
        if (currentCategory === linkCategory) {
          link.classList.add("active");
          const parentDropdown = link.closest(".nav-item-dropdown");
          if (parentDropdown) {
            const topLink = parentDropdown.querySelector(".nav-link");
            if (topLink) topLink.classList.add("active");
          }
        }
      } else if (!currentCategory && !linkCategory) {
        link.classList.add("active");
        const parentDropdown = link.closest(".nav-item-dropdown");
        if (parentDropdown) {
          const topLink = parentDropdown.querySelector(".nav-link");
          if (topLink) topLink.classList.add("active");
        }
      }
    }
  });
}

// Global Modal Backdrop and Escape Key Handler
document.addEventListener("click", (e) => {
  if (e.target && e.target.classList && e.target.classList.contains("modal-overlay")) {
    e.target.classList.remove("active");
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.querySelectorAll(".modal-overlay.active").forEach((m) => {
      m.classList.remove("active");
    });
  }
});

// =============================================================================
// Masterclass Scrolling Motion & Universal Animation Engine
// =============================================================================

// High-Precision Scrolling Motion & Progress Controller
let scrollTicking = false;
function updateScrollProgress() {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrollPct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

  // 1. Neon Top Progress Bar
  const progressBar = document.querySelector(".scroll-progress-bar");
  if (progressBar) {
    progressBar.style.width = `${scrollPct}%`;
  }

  // 2. Sticky Glass Header Elevation & Compacting
  const header = document.querySelector(".header");
  if (header) {
    if (scrollTop > 20) {
      header.classList.add("scrolled");
      document.body.classList.add("header-scrolled");
    } else {
      header.classList.remove("scrolled");
      document.body.classList.remove("header-scrolled");
    }
  }

  // 3. Floating Back to Top Button & Radial SVG Meter
  const backToTopBtn = document.getElementById("back-to-top-btn");
  if (backToTopBtn) {
    if (scrollTop > 280) {
      backToTopBtn.classList.add("visible");
    } else {
      backToTopBtn.classList.remove("visible");
    }

    // Update circular SVG stroke
    const ringIndicator = backToTopBtn.querySelector(".progress-ring-indicator");
    if (ringIndicator) {
      const circumference = 144.51; // 2 * PI * 23
      const offset = circumference - (circumference * scrollPct) / 100;
      ringIndicator.style.strokeDashoffset = offset;
    }

    // Update percentage tooltip
    const pctTooltip = backToTopBtn.querySelector(".back-to-top-pct-tooltip");
    if (pctTooltip) {
      pctTooltip.textContent = `${Math.round(scrollPct)}% Top`;
    }
  }
}

window.addEventListener("scroll", () => {
  if (!scrollTicking) {
    window.requestAnimationFrame(() => {
      updateScrollProgress();
      scrollTicking = false;
    });
    scrollTicking = true;
  }
}, { passive: true });

// Setup Floating Back to Top Button with Circular SVG Progress Ring
function setupBackToTop() {
  let btn = document.getElementById("back-to-top-btn");
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "back-to-top-btn";
    btn.className = "back-to-top-btn";
    btn.setAttribute("aria-label", "Scroll back to top");
    btn.setAttribute("title", "Scroll to top");
    document.body.appendChild(btn);
  }

  btn.innerHTML = `
    <svg class="progress-ring-svg" width="52" height="52" viewBox="0 0 52 52">
      <defs>
        <linearGradient id="bttGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#38bdf8"/>
          <stop offset="60%" stop-color="#f59e0b"/>
          <stop offset="100%" stop-color="#d97706"/>
        </linearGradient>
      </defs>
      <circle class="progress-ring-bg" cx="26" cy="26" r="23" stroke-width="3" fill="none" />
      <circle class="progress-ring-indicator" cx="26" cy="26" r="23" stroke="url(#bttGradient)" stroke-width="3.2" stroke-linecap="round" fill="none" stroke-dasharray="144.5" stroke-dashoffset="144.5" />
    </svg>
    <span class="back-to-top-arrow">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="18 15 12 9 6 15"></polyline>
      </svg>
    </span>
    <span class="back-to-top-pct-tooltip">0% Top</span>
  `;

  btn.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });
}

// Rolling Number Counter Animation on Scroll Entrance
function animateCounter(el) {
  if (!el || el.dataset.counterActive === "true" || el.dataset.counterDone === "true") return;
  const rawText = el.textContent.trim();
  const match = rawText.match(/^([^\d]*)([\d,.]+)([^\d]*)$/);
  if (!match) return;

  const prefix = match[1];
  const numClean = match[2].replace(/,/g, '');
  const suffix = match[3];
  const target = parseFloat(numClean);
  if (isNaN(target)) return;

  el.dataset.counterActive = "true";
  const isFloat = numClean.includes('.');
  const decimals = isFloat ? numClean.split('.')[1].length : 0;
  const duration = 1600;
  const startTime = performance.now();

  function step(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
    const current = target * ease;

    const formattedNum = isFloat
      ? current.toFixed(decimals)
      : Math.floor(current).toLocaleString();

    el.textContent = `${prefix}${formattedNum}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = rawText;
      el.dataset.counterDone = "true";
      delete el.dataset.counterActive;
    }
  }

  requestAnimationFrame(step);
}

// Masterclass Scroll-Driven Entrance & Animation Observer
let scrollObserver = null;

function isElementInViewport(el) {
  if (!el || typeof el.getBoundingClientRect !== "function") return false;
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || document.documentElement.clientHeight || 800;
  const vw = window.innerWidth || document.documentElement.clientWidth || 1200;
  return rect.top < vh && rect.bottom > 0 && rect.left < vw && rect.right > 0;
}

function setupScrollEntranceEngine() {
  if (!('IntersectionObserver' in window)) return;

  if (!scrollObserver) {
    scrollObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          el.classList.add("is-revealed");

          // Trigger counter rolling if numbers exist (excluding badge tags)
          const counterTargets = el.querySelectorAll(".stat-number, .stat-value, .metric-value, .hero-stat-val, [data-counter]");
          counterTargets.forEach(c => animateCounter(c));
          if (el.classList.contains("stat-number") || el.hasAttribute("data-counter")) {
            animateCounter(el);
          }

          // Clean up inline transforms after transition completes so card hovers work 100%
          const onTransitionEnd = (e) => {
            if (e.target === el) {
              el.classList.add("motion-done");
              el.removeEventListener("transitionend", onTransitionEnd);
            }
          };
          el.addEventListener("transitionend", onTransitionEnd);
          setTimeout(() => {
            el.classList.add("motion-done");
          }, 850);

          obs.unobserve(el);
        }
      });
    }, {
      threshold: 0.05,
      rootMargin: "0px 0px -40px 0px"
    });
  }

  registerScrollCandidates(document);
  setupDynamicScrollWatcher();
}

function registerScrollCandidates(root) {
  if (!scrollObserver) return;

  const candidateSelectors = [
    "section",
    ".section-header",
    ".category-section-header",
    ".hero-search-bar",
    ".category-visual-card",
    ".property-card",
    ".property-card-modern",
    ".professional-card",
    ".pro-card",
    ".service-card",
    ".consultant-card",
    ".article-card",
    ".pillar-article-card",
    ".process-card",
    ".why-card",
    ".case-card",
    ".stat-card",
    ".feature-card",
    ".admin-card",
    ".summary-metric-card",
    ".data-table",
    ".form-step",
    ".filter-sidebar",
    ".footer-col",
    "[data-reveal]"
  ].join(", ");

  const elements = (root || document).querySelectorAll(candidateSelectors);
  const isPostLoad = document.readyState === "complete";

  elements.forEach(el => {
    if (el.classList.contains("is-revealed") || el.classList.contains("motion-done")) {
      return;
    }

    // If an element is already in the viewport post-initial load (e.g. injected dynamically by backend sync),
    // mark it revealed immediately to prevent sudden delayed animations while the user is stationary.
    if (isPostLoad && isElementInViewport(el)) {
      el.classList.add("is-revealed", "motion-done");
      return;
    }

    if (!el.classList.contains("scroll-reveal")) {
      if (el.dataset.reveal === "scale") {
        el.classList.add("scroll-reveal-scale");
      } else if (el.dataset.reveal === "left") {
        el.classList.add("scroll-reveal-left");
      } else if (el.dataset.reveal === "right") {
        el.classList.add("scroll-reveal-right");
      } else {
        el.classList.add("scroll-reveal");
      }
      scrollObserver.observe(el);
    }
  });
}

// Automatically watch for dynamically injected cards with rAF debounce
let dynamicScrollWatcherActive = false;
let dynamicScrollRaf = null;

function setupDynamicScrollWatcher() {
  if (dynamicScrollWatcherActive || !('MutationObserver' in window)) return;
  dynamicScrollWatcherActive = true;

  const mutationObserver = new MutationObserver(mutations => {
    let shouldScan = false;
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node.nodeType === 1) {
          shouldScan = true;
          break;
        }
      }
      if (shouldScan) break;
    }
    if (shouldScan) {
      if (dynamicScrollRaf) cancelAnimationFrame(dynamicScrollRaf);
      dynamicScrollRaf = requestAnimationFrame(() => {
        registerScrollCandidates(document);
      });
    }
  });

  mutationObserver.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Responsive & Fast 3D Depth & Magnetic Lighting for Cards on Desktop
function setupCardMagneticHover() {
  if (!window.matchMedia("(pointer: fine)").matches) return;

  const cardSelectors = ".category-visual-card, .property-card, .professional-card";
  let activeCard = null;
  let rafId = null;
  let transformStr = "";

  document.addEventListener("mousemove", (e) => {
    const card = e.target.closest(cardSelectors);
    if (!card) {
      if (activeCard) {
        activeCard.style.transform = "";
        activeCard = null;
      }
      return;
    }

    activeCard = card;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -3.2;
    const rotateY = ((x - centerX) / centerX) * 3.2;

    transformStr = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-8px) scale(1.012)`;

    if (!rafId) {
      rafId = requestAnimationFrame(() => {
        if (activeCard) {
          activeCard.style.transform = transformStr;
        }
        rafId = null;
      });
    }
  }, { passive: true });

  document.addEventListener("mouseout", (e) => {
    const card = e.target.closest(cardSelectors);
    if (!card) return;
    if (!card.contains(e.relatedTarget)) {
      card.style.transform = "";
      if (activeCard === card) activeCard = null;
    }
  });
}

// Marketplace Catalog News Headline Tickers Controls
function setupMarketplaceNewsTickers() {
  const tickers = document.querySelectorAll(".marketplace-news-headline-bar");
  tickers.forEach(ticker => {
    const track = ticker.querySelector(".marketplace-ticker-track");
    const pauseBtn = ticker.querySelector(".ticker-pause-btn") || ticker.querySelector("#ticker-pause-btn") || ticker.querySelector("#home-ticker-pause-btn");
    const dirBtn = ticker.querySelector(".ticker-dir-btn") || ticker.querySelector("#ticker-direction-btn") || ticker.querySelector("#home-ticker-direction-btn");

    if (pauseBtn && track) {
      pauseBtn.addEventListener("click", () => {
        const isPaused = track.classList.toggle("paused");
        pauseBtn.setAttribute("title", isPaused ? "Resume Headline Motion" : "Pause Headline Motion");
        pauseBtn.innerHTML = isPaused
          ? `<svg class="icon-play" width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>`
          : `<svg class="icon-pause" width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>`;
      });
    }

    if (dirBtn && track) {
      dirBtn.addEventListener("click", () => {
        const isRTL = track.classList.toggle("motion-right-to-left");
        dirBtn.setAttribute("title", isRTL ? "Motion: Right to Left" : "Motion: Left to Right");
      });
    }
  });
}

// =============================================================================
// Universal Scroll-Reactive Motion & Idle Auto-Motion Engine
// "site a duka screle kora motion hoi but scrole kora thema gala site auto motion hoi"
// =============================================================================
function setupUniversalScrollReactiveMotion() {
  const getMotionTracks = () => {
    return Array.from(document.querySelectorAll(
      ".practice-filter-motion-track, .subnav-motion-track, .marketplace-ticker-track, [data-motion-track]"
    ));
  };

  let lastScrollY = window.scrollY || window.pageYOffset || 0;
  let scrollStopTimer = null;
  let targetRate = 1.0;
  let currentRate = 1.0;
  let rafId = null;

  const applyRateToTracks = (rate) => {
    const tracks = getMotionTracks();
    tracks.forEach(track => {
      if (!track) return;
      if (typeof track.getAnimations === "function") {
        const anims = track.getAnimations();
        if (anims && anims.length > 0) {
          anims.forEach(anim => {
            try { anim.playbackRate = rate; } catch (e) {}
          });
        }
      }
    });
  };

  const updatePlaybackRates = () => {
    const diff = targetRate - currentRate;
    if (Math.abs(diff) > 0.04) {
      currentRate += diff * 0.16; // Smooth fluid spring deceleration
      applyRateToTracks(currentRate);
      rafId = requestAnimationFrame(updatePlaybackRates);
    } else {
      currentRate = targetRate;
      applyRateToTracks(currentRate);
      rafId = null;
    }
  };

  // 1. Page Scroll: Motion accelerates dynamically with scroll velocity
  window.addEventListener("scroll", () => {
    const currentScrollY = window.scrollY || window.pageYOffset || 0;
    const delta = Math.abs(currentScrollY - lastScrollY);
    lastScrollY = currentScrollY;

    // Scale speed smoothly: 1.0x (idle) up to 3.5x (fast scroll)
    const boost = Math.min(delta / 9, 2.5);
    targetRate = 1.0 + boost;

    if (!rafId) {
      rafId = requestAnimationFrame(updatePlaybackRates);
    }

    // 2. Scroll Stop: When scrolling stops ("scrole kora thema gala"), smoothly return to gentle Auto-Motion
    clearTimeout(scrollStopTimer);
    scrollStopTimer = setTimeout(() => {
      targetRate = 1.0; // Return smoothly to standard continuous auto-motion
      if (!rafId) {
        rafId = requestAnimationFrame(updatePlaybackRates);
      }
    }, 180);
  }, { passive: true });

  // 3. Track-level Interaction: Touch / Wheel pause handling without abrupt restart timers
  getMotionTracks().forEach(track => {
    const viewport = track.closest(".practice-filter-nav-viewport, .subnav-viewport, .marketplace-ticker-viewport") || track.parentElement;
    if (!viewport || viewport.dataset.motionBound === "true") return;
    viewport.dataset.motionBound = "true";

    viewport.addEventListener("mouseenter", () => {
      track.classList.add("paused");
    });
    viewport.addEventListener("mouseleave", () => {
      const isExplicitlyPaused = viewport.querySelector(".ticker-pause-btn.is-paused") || track.dataset.userPaused === "true";
      if (!isExplicitlyPaused) {
        track.classList.remove("paused");
      }
    });
  });
}

// Auto-Scroll Showcase Controller (Inert to ensure strictly user-controlled scroll behavior)
window.FoyedAutoScroll = {
  active: false,
  start() {},
  stop() {},
  toggle() { return false; },
  scheduleNextStep() {},
  bindUserEvents() {}
};

// Backward compatibility alias & global exports
window.setupScrollReveal = setupScrollEntranceEngine;
window.setupScrollEntranceEngine = setupScrollEntranceEngine;
window.updateScrollProgress = updateScrollProgress;
window.setupUniversalScrollReactiveMotion = setupUniversalScrollReactiveMotion;

// Init on DOM ready
document.addEventListener("DOMContentLoaded", () => {
  setupMobileMenu();
  setupNavDropdowns();
  highlightActiveNavLink();
  updateHeaderBadges();
  setupBackToTop();
  updateScrollProgress();
  setupScrollEntranceEngine();
  setupCardMagneticHover();
  setupMarketplaceNewsTickers();
  setupUniversalScrollReactiveMotion();

  if (window.FoyedI18n && typeof window.FoyedI18n.init === "function") {
    window.FoyedI18n.init();
  }

  if (window.PropertyStore) {
    window.PropertyStore.subscribe("favorites_updated", () => {
      updateHeaderBadges();
    });
    window.PropertyStore.subscribe("moderation_queue_updated", () => {
      updateHeaderBadges();
    });
    window.PropertyStore.subscribe("consultation_requests_updated", () => {
      updateHeaderBadges();
    });
    window.PropertyStore.subscribe("professional_applications_updated", () => {
      updateHeaderBadges();
    });
  }

  // Auto-mount WhatsApp Concierge across all pages
  if (!document.getElementById("foyed-whatsapp-widget") && !document.querySelector('script[src*="whatsapp-widget.js"]')) {
    const waScript = document.createElement("script");
    waScript.src = "js/whatsapp-widget.js";
    waScript.defer = true;
    document.body.appendChild(waScript);
  }
});
