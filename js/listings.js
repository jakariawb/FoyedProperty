/**
 * FoyedProperty Marketplace - Listings Search & Filter Engine
 * Drives advanced filtering, sorting, pagination, split map view, and saved search.
 */

class ListingsController {
  constructor() {
    this.currentCategory = "buy";
    this.filters = {
      keyword: "",
      location: "",
      propertyTypes: [],
      minPrice: null,
      maxPrice: null,
      minSize: null,
      maxSize: null,
      bedrooms: "any",
      bathrooms: "any",
      amenities: [],
      verifiedOnly: false,
      featuredOnly: false
    };
    this.sortBy = "featured";
    this.viewMode = "grid"; // 'grid' | 'list'
    this.isMapActive = false;
    this.currentPage = 1;
    this.itemsPerPage = 6;
    this.map = null;
    this.markers = [];

    this.init();
  }

  async init() {
    this.parseURLParams();
    this.bindDOMEvents();
    this.renderActiveFilterChips();
    this.applyFiltersAndRender();

    // Live Data Synchronization with Django Backend Database
    if (window.PropertyStore && typeof window.PropertyStore.fetchProperties === "function") {
      try {
        await window.PropertyStore.fetchProperties();
        this.applyFiltersAndRender();
      } catch (err) {
        console.warn("Could not sync live properties:", err);
      }
    }

    if (window.PropertyStore && typeof window.PropertyStore.subscribe === "function") {
      window.PropertyStore.subscribe("properties_updated", () => {
        this.applyFiltersAndRender();
      });
      window.PropertyStore.subscribe("store_synced", () => {
        this.applyFiltersAndRender();
      });
    }
  }

  parseURLParams() {
    const params = new URLSearchParams(window.location.search);
    if (params.has("category")) {
      this.currentCategory = params.get("category");
    }
    if (params.has("location")) {
      this.filters.location = params.get("location");
      const locInput = document.getElementById("filter-location");
      if (locInput) locInput.value = this.filters.location;
    }
    if (params.has("type")) {
      const type = params.get("type");
      if (type && type !== "all") {
        this.filters.propertyTypes = [type];
      }
    }
    if (params.has("filter")) {
      const f = params.get("filter");
      if (f === "featured") {
        this.filters.featuredOnly = true;
      } else if (f === "newest") {
        this.sortBy = "newest";
      }
    }
    if (params.has("featured") && (params.get("featured") === "true" || params.get("featured") === "1")) {
      this.filters.featuredOnly = true;
    }
    if (params.has("sort")) {
      this.sortBy = params.get("sort");
    }
    if (params.has("minPrice")) {
      this.filters.minPrice = Number(params.get("minPrice"));
      const minP = document.getElementById("filter-min-price");
      if (minP) minP.value = this.filters.minPrice;
    }
    if (params.has("maxPrice")) {
      this.filters.maxPrice = Number(params.get("maxPrice"));
      const maxP = document.getElementById("filter-max-price");
      if (maxP) maxP.value = this.filters.maxPrice;
    }

    const sortSelect = document.getElementById("sort-select");
    if (sortSelect && this.sortBy) {
      sortSelect.value = this.sortBy;
    }

    // Set active category tab
    const catTabs = document.querySelectorAll(".category-tab");
    catTabs.forEach(tab => {
      if (tab.dataset.category === this.currentCategory) {
        tab.classList.add("active");
      } else {
        tab.classList.remove("active");
      }
    });

    // Sync checkboxes
    if (this.filters.propertyTypes.length > 0) {
      setTimeout(() => {
        const typeBoxes = document.querySelectorAll(".filter-type-checkbox");
        typeBoxes.forEach(box => {
          if (this.filters.propertyTypes.includes(box.value)) {
            box.checked = true;
          }
        });
      }, 50);
    }

    // Sync featured checkbox if exists
    const featuredCheckbox = document.getElementById("filter-featured-only");
    if (featuredCheckbox) featuredCheckbox.checked = this.filters.featuredOnly;

    this.updateActiveQuickPills();
  }

  updateActiveQuickPills() {
    const pills = document.querySelectorAll(".quick-pill-item");
    const currentType = this.filters.propertyTypes[0] || "";
    pills.forEach(pill => {
      pill.classList.remove("active");
      const pillType = pill.dataset.type || "";
      const pillFilter = pill.dataset.filter || "";
      if (this.filters.featuredOnly && pillFilter === "featured") {
        pill.classList.add("active");
      } else if (this.sortBy === "newest" && pillFilter === "newest") {
        pill.classList.add("active");
      } else if (currentType && pillType === currentType) {
        pill.classList.add("active");
      } else if (!currentType && !this.filters.featuredOnly && this.sortBy !== "newest" && (pillType === "all" || pillType === "")) {
        pill.classList.add("active");
      }
    });
  }

  bindDOMEvents() {
    // Quick Category Pills
    const quickPills = document.querySelectorAll(".quick-pill-item");
    quickPills.forEach(pill => {
      pill.addEventListener("click", (e) => {
        e.preventDefault();
        const type = pill.dataset.type || "";
        const filter = pill.dataset.filter || "";

        // Reset quick state
        this.filters.featuredOnly = false;
        if (filter === "featured") {
          this.filters.featuredOnly = true;
          this.filters.propertyTypes = [];
        } else if (filter === "newest") {
          this.sortBy = "newest";
          this.filters.propertyTypes = [];
          const sortSelect = document.getElementById("sort-select");
          if (sortSelect) sortSelect.value = "newest";
        } else if (type === "all" || type === "") {
          this.filters.propertyTypes = [];
        } else {
          this.filters.propertyTypes = [type];
        }

        // Uncheck/check checkboxes
        const typeBoxes = document.querySelectorAll(".filter-type-checkbox");
        typeBoxes.forEach(box => {
          box.checked = this.filters.propertyTypes.includes(box.value);
        });

        // Ensure category is 'buy' for buy property filters
        if (pill.dataset.category) {
          this.currentCategory = pill.dataset.category;
          const catTabs = document.querySelectorAll(".category-tab");
          catTabs.forEach(tab => {
            tab.classList.toggle("active", tab.dataset.category === this.currentCategory);
          });
        }

        this.updateActiveQuickPills();
        this.currentPage = 1;
        this.applyFiltersAndRender();
      });
    });

    // Category Tabs Switcher
    const catTabs = document.querySelectorAll(".category-tab");
    catTabs.forEach(tab => {
      tab.addEventListener("click", () => {
        catTabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        this.currentCategory = tab.dataset.category;
        this.currentPage = 1;
        this.applyFiltersAndRender();
      });
    });

    // Keyword Search
    const searchInput = document.getElementById("filter-keyword");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.filters.keyword = e.target.value.trim().toLowerCase();
        this.currentPage = 1;
        this.applyFiltersAndRender();
      });
    }

    // Location Input
    const locInput = document.getElementById("filter-location");
    if (locInput) {
      locInput.addEventListener("input", (e) => {
        this.filters.location = e.target.value.trim().toLowerCase();
        this.currentPage = 1;
        this.applyFiltersAndRender();
      });
    }

    // Property Types Checkboxes
    const typeBoxes = document.querySelectorAll(".filter-type-checkbox");
    typeBoxes.forEach(box => {
      box.addEventListener("change", () => {
        const checked = Array.from(typeBoxes)
          .filter(b => b.checked)
          .map(b => b.value);
        this.filters.propertyTypes = checked;
        this.currentPage = 1;
        this.applyFiltersAndRender();
      });
    });

    // Price Inputs & Sliders
    const minPriceInput = document.getElementById("filter-min-price");
    const maxPriceInput = document.getElementById("filter-max-price");
    const priceSlider = document.getElementById("filter-price-slider");

    if (minPriceInput && maxPriceInput && priceSlider) {
      minPriceInput.addEventListener("change", () => {
        this.filters.minPrice = minPriceInput.value ? Number(minPriceInput.value) : null;
        this.currentPage = 1;
        this.applyFiltersAndRender();
      });

      maxPriceInput.addEventListener("change", () => {
        this.filters.maxPrice = maxPriceInput.value ? Number(maxPriceInput.value) : null;
        priceSlider.value = maxPriceInput.value || priceSlider.max;
        this.currentPage = 1;
        this.applyFiltersAndRender();
      });

      priceSlider.addEventListener("input", (e) => {
        maxPriceInput.value = e.target.value;
        this.filters.maxPrice = Number(e.target.value);
        this.currentPage = 1;
        this.applyFiltersAndRender();
      });
    }

    // Size Slider & Inputs
    const minSizeInput = document.getElementById("filter-min-size");
    const maxSizeInput = document.getElementById("filter-max-size");
    const sizeSlider = document.getElementById("filter-size-slider");

    if (minSizeInput && maxSizeInput && sizeSlider) {
      minSizeInput.addEventListener("change", () => {
        this.filters.minSize = minSizeInput.value ? Number(minSizeInput.value) : null;
        this.currentPage = 1;
        this.applyFiltersAndRender();
      });

      maxSizeInput.addEventListener("change", () => {
        this.filters.maxSize = maxSizeInput.value ? Number(maxSizeInput.value) : null;
        sizeSlider.value = maxSizeInput.value || sizeSlider.max;
        this.currentPage = 1;
        this.applyFiltersAndRender();
      });

      sizeSlider.addEventListener("input", (e) => {
        maxSizeInput.value = e.target.value;
        this.filters.maxSize = Number(e.target.value);
        this.currentPage = 1;
        this.applyFiltersAndRender();
      });
    }

    // Bedroom Pills
    const bedPills = document.querySelectorAll(".bed-pill");
    bedPills.forEach(pill => {
      pill.addEventListener("click", () => {
        bedPills.forEach(p => p.classList.remove("active"));
        pill.classList.add("active");
        this.filters.bedrooms = pill.dataset.value;
        this.currentPage = 1;
        this.applyFiltersAndRender();
      });
    });

    // Bathroom Pills
    const bathPills = document.querySelectorAll(".bath-pill");
    bathPills.forEach(pill => {
      pill.addEventListener("click", () => {
        bathPills.forEach(p => p.classList.remove("active"));
        pill.classList.add("active");
        this.filters.bathrooms = pill.dataset.value;
        this.currentPage = 1;
        this.applyFiltersAndRender();
      });
    });

    // Amenities Checkboxes
    const amenityBoxes = document.querySelectorAll(".filter-amenity-checkbox");
    amenityBoxes.forEach(box => {
      box.addEventListener("change", () => {
        const checked = Array.from(amenityBoxes)
          .filter(b => b.checked)
          .map(b => b.value);
        this.filters.amenities = checked;
        this.currentPage = 1;
        this.applyFiltersAndRender();
      });
    });

    // Verified Toggle
    const verifiedToggle = document.getElementById("filter-verified-only");
    if (verifiedToggle) {
      verifiedToggle.addEventListener("change", (e) => {
        this.filters.verifiedOnly = e.target.checked;
        this.currentPage = 1;
        this.applyFiltersAndRender();
      });
    }

    // Featured Toggle
    const featuredToggle = document.getElementById("filter-featured-only");
    if (featuredToggle) {
      featuredToggle.addEventListener("change", (e) => {
        this.filters.featuredOnly = e.target.checked;
        this.updateActiveQuickPills();
        this.currentPage = 1;
        this.applyFiltersAndRender();
      });
    }

    // Sort Dropdown
    const sortSelect = document.getElementById("sort-select");
    if (sortSelect) {
      sortSelect.addEventListener("change", (e) => {
        this.sortBy = e.target.value;
        this.applyFiltersAndRender();
      });
    }

    // Grid / List View Toggle
    const gridBtn = document.getElementById("view-mode-grid");
    const listBtn = document.getElementById("view-mode-list");
    if (gridBtn && listBtn) {
      gridBtn.addEventListener("click", () => {
        this.viewMode = "grid";
        gridBtn.classList.add("active");
        listBtn.classList.remove("active");
        this.renderCards(this.getFilteredProperties());
      });
      listBtn.addEventListener("click", () => {
        this.viewMode = "list";
        listBtn.classList.add("active");
        gridBtn.classList.remove("active");
        this.renderCards(this.getFilteredProperties());
      });
    }

    // Split Map Toggle
    const mapToggleBtn = document.getElementById("toggle-split-map");
    if (mapToggleBtn) {
      mapToggleBtn.addEventListener("click", () => {
        this.isMapActive = !this.isMapActive;
        const wrapper = document.querySelector(".listings-grid-wrapper");
        const mapContainer = document.querySelector(".listings-map-container");
        if (wrapper && mapContainer) {
          if (this.isMapActive) {
            wrapper.classList.add("map-split-active");
            mapContainer.classList.add("active");
            mapToggleBtn.classList.add("btn-primary");
            mapToggleBtn.classList.remove("btn-outline");
            this.initMap();
          } else {
            wrapper.classList.remove("map-split-active");
            mapContainer.classList.remove("active");
            mapToggleBtn.classList.remove("btn-primary");
            mapToggleBtn.classList.add("btn-outline");
          }
        }
      });
    }

    // Reset Filters Button
    const resetBtn = document.getElementById("filter-reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        this.resetFilters();
      });
    }

    // Save Search CTA
    const saveSearchBtn = document.getElementById("btn-save-search");
    if (saveSearchBtn) {
      saveSearchBtn.addEventListener("click", () => {
        this.openSaveSearchModal();
      });
    }
  }

  resetFilters() {
    this.filters = {
      keyword: "",
      location: "",
      propertyTypes: [],
      minPrice: null,
      maxPrice: null,
      minSize: null,
      maxSize: null,
      bedrooms: "any",
      bathrooms: "any",
      amenities: [],
      verifiedOnly: false,
      featuredOnly: false
    };
    this.sortBy = "featured";

    // Reset inputs
    document.querySelectorAll(".filter-input").forEach(i => i.value = "");
    document.querySelectorAll(".filter-type-checkbox").forEach(c => c.checked = false);
    document.querySelectorAll(".filter-amenity-checkbox").forEach(c => c.checked = false);
    const verifiedToggle = document.getElementById("filter-verified-only");
    if (verifiedToggle) verifiedToggle.checked = false;
    const featuredToggle = document.getElementById("filter-featured-only");
    if (featuredToggle) featuredToggle.checked = false;

    document.querySelectorAll(".bed-pill").forEach(p => p.classList.toggle("active", p.dataset.value === "any"));
    document.querySelectorAll(".bath-pill").forEach(p => p.classList.toggle("active", p.dataset.value === "any"));

    const priceSlider = document.getElementById("filter-price-slider");
    if (priceSlider) priceSlider.value = priceSlider.max;

    const sizeSlider = document.getElementById("filter-size-slider");
    if (sizeSlider) sizeSlider.value = sizeSlider.max;

    const sortSelect = document.getElementById("sort-select");
    if (sortSelect) sortSelect.value = "featured";

    this.updateActiveQuickPills();

    this.currentPage = 1;
    this.applyFiltersAndRender();
    showToast("Filters reset to default.", "info");
  }

  getFilteredProperties() {
    const all = window.PropertyStore ? window.PropertyStore.getProperties(true) : [];

    return all.filter(p => {
      // Category filter
      if (this.currentCategory !== "all" && p.category !== this.currentCategory) {
        return false;
      }

      // Featured filter
      if (this.filters.featuredOnly && !p.isFeatured) {
        return false;
      }

      // Keyword filter (title, description)
      if (this.filters.keyword) {
        const text = `${p.title} ${p.description}`.toLowerCase();
        if (!text.includes(this.filters.keyword)) return false;
      }

      // Location filter
      if (this.filters.location) {
        const loc = `${p.location.address} ${p.location.city} ${p.location.neighborhood || ''} ${p.location.country}`.toLowerCase();
        if (!loc.includes(this.filters.location)) return false;
      }

      // Property type filter with comprehensive subcategory aliases
      if (this.filters.propertyTypes.length > 0) {
        const pType = (p.propertyType || "").toLowerCase();
        const matchesType = this.filters.propertyTypes.some(filterType => {
          const ft = filterType.toLowerCase();
          if (ft === "all" || ft === "") return true;
          if (pType === ft) return true;
          // Aliases & Sub-categories
          if (ft === "land" && (pType.includes("land") || pType === "plot")) return true;
          if (ft === "residential_land" && (pType === "residential_land" || (pType.includes("land") && !pType.includes("commercial") && !pType.includes("agricultural") && !pType.includes("industrial")))) return true;
          if (ft === "commercial_land" && (pType === "commercial_land" || (pType.includes("land") && pType.includes("commercial")))) return true;
          if (ft === "agricultural_land" && (pType === "agricultural_land" || pType.includes("agro") || pType.includes("agricultural"))) return true;
          if (ft === "industrial_land" && (pType === "industrial_land" || (pType.includes("land") && pType.includes("industrial")))) return true;
          if (ft === "plot" && (pType === "plot" || pType.includes("plot") || pType.includes("land"))) return true;
          if (ft === "flat" && (pType === "flat" || pType === "apartment")) return true;
          if (ft === "apartment" && (pType === "apartment" || pType === "flat" || pType === "penthouse")) return true;
          if (ft === "house" && (pType === "house" || pType === "duplex" || pType === "villa")) return true;
          if (ft === "duplex" && (pType === "duplex" || pType.includes("duplex"))) return true;
          if (ft === "commercial_building" && (pType === "commercial_building" || pType === "commercial")) return true;
          if (ft === "shop" && (pType === "shop" || pType.includes("shop") || pType.includes("retail"))) return true;
          if (ft === "office" && (pType === "office" || pType.includes("office"))) return true;
          if (ft === "warehouse" && (pType === "warehouse" || pType.includes("warehouse"))) return true;
          if (ft === "industrial" && (pType === "industrial" || pType.includes("industrial") || pType === "warehouse")) return true;
          if (ft === "development_project" && (pType === "development_project" || pType.includes("project") || pType.includes("development"))) return true;
          if (ft === "penthouse" && pType.includes("penthouse")) return true;
          if (ft === "villa" && pType.includes("villa")) return true;
          return false;
        });
        if (!matchesType) return false;
      }

      // Price filter
      if (this.filters.minPrice !== null && p.price < this.filters.minPrice) return false;
      if (this.filters.maxPrice !== null && p.price > this.filters.maxPrice) return false;

      // Size filter
      if (this.filters.minSize !== null && p.specs.areaSqFt < this.filters.minSize) return false;
      if (this.filters.maxSize !== null && p.specs.areaSqFt > this.filters.maxSize) return false;

      // Bedrooms filter
      if (this.filters.bedrooms !== "any") {
        const reqBeds = Number(this.filters.bedrooms);
        if (p.specs.bedrooms < reqBeds) return false;
      }

      // Bathrooms filter
      if (this.filters.bathrooms !== "any") {
        const reqBaths = Number(this.filters.bathrooms);
        if (p.specs.bathrooms < reqBaths) return false;
      }

      // Amenities filter
      if (this.filters.amenities.length > 0) {
        const propFeatures = p.features.map(f => f.toLowerCase());
        const matchesAll = this.filters.amenities.every(amenity => 
          propFeatures.some(f => f.includes(amenity.toLowerCase()))
        );
        if (!matchesAll) return false;
      }

      // Verified filter
      if (this.filters.verifiedOnly && !p.isVerified) return false;

      return true;
    });
  }

  sortProperties(properties) {
    const list = [...properties];
    switch (this.sortBy) {
      case "price-asc":
        return list.sort((a, b) => a.price - b.price);
      case "price-desc":
        return list.sort((a, b) => b.price - a.price);
      case "size-desc":
        return list.sort((a, b) => b.specs.areaSqFt - a.specs.areaSqFt);
      case "newest":
        return list.sort((a, b) => new Date(b.dateListed || 0) - new Date(a.dateListed || 0));
      case "featured":
      default:
        return list.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
    }
  }

  applyFiltersAndRender() {
    const filtered = this.getFilteredProperties();
    const sorted = this.sortProperties(filtered);

    // Update count display
    const countNumber = document.getElementById("results-count-number");
    const countText = document.getElementById("results-count-text");
    if (countNumber) countNumber.textContent = sorted.length;
    if (countText) countText.textContent = `properties found for ${this.currentCategory.toUpperCase()}`;

    this.renderActiveFilterChips();
    this.renderCards(sorted);
    this.renderPagination(sorted.length);
    this.updateMapMarkers(sorted);
  }

  renderCards(allMatches) {
    const grid = document.getElementById("property-listings-grid");
    if (!grid) return;

    if (allMatches.length === 0) {
      grid.innerHTML = `
        <div class="no-results-state" style="grid-column: 1 / -1;">
          <div class="no-results-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          </div>
          <h3 class="no-results-title">No matching properties found</h3>
          <p class="no-results-desc">Try loosening your price, bedroom, or amenity filters, or change the search location.</p>
          <button class="btn btn-outline" onclick="listingsCtrl.resetFilters()">Clear All Filters</button>
        </div>
      `;
      return;
    }

    if (this.viewMode === "list") {
      grid.classList.add("list-layout");
    } else {
      grid.classList.remove("list-layout");
    }

    // Pagination slice
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const paginated = allMatches.slice(startIndex, startIndex + this.itemsPerPage);

    const newCardsHtml = paginated.map(p => createPropertyCardHTML(p, this.viewMode)).join("");
    if (grid.innerHTML !== newCardsHtml) {
      grid.innerHTML = newCardsHtml;
      if (window.setupScrollEntranceEngine) {
        window.setupScrollEntranceEngine(grid);
      }
    }
  }

  renderPagination(totalItems) {
    const container = document.getElementById("pagination-container");
    if (!container) return;

    const totalPages = Math.ceil(totalItems / this.itemsPerPage);
    if (totalPages <= 1) {
      container.innerHTML = "";
      return;
    }

    let buttonsHtml = `
      <button class="page-btn" ${this.currentPage === 1 ? 'disabled' : ''} onclick="listingsCtrl.goToPage(${this.currentPage - 1})">
        ‹
      </button>
    `;

    for (let i = 1; i <= totalPages; i++) {
      buttonsHtml += `
        <button class="page-btn ${this.currentPage === i ? 'active' : ''}" onclick="listingsCtrl.goToPage(${i})">
          ${i}
        </button>
      `;
    }

    buttonsHtml += `
      <button class="page-btn" ${this.currentPage === totalPages ? 'disabled' : ''} onclick="listingsCtrl.goToPage(${this.currentPage + 1})">
        ›
      </button>
    `;

    container.innerHTML = buttonsHtml;
  }

  goToPage(pageNum) {
    this.currentPage = pageNum;
    this.applyFiltersAndRender();
    window.scrollTo({ top: 350, behavior: "smooth" });
  }

  renderActiveFilterChips() {
    const container = document.getElementById("active-filters-chips");
    if (!container) return;

    let chipsHtml = "";

    if (this.filters.location) {
      chipsHtml += `<span class="filter-chip"><svg class="ti ti-map-pin" width="13" height="13" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px; margin-right:3px;"><circle cx="12" cy="11" r="3"></circle><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z"></path></svg>Location: ${this.filters.location} <span class="chip-remove" onclick="listingsCtrl.removeFilter('location')">✕</span></span>`;
    }
    if (this.filters.propertyTypes.length > 0) {
      chipsHtml += `<span class="filter-chip">Type: ${this.filters.propertyTypes.join(', ')} <span class="chip-remove" onclick="listingsCtrl.removeFilter('propertyTypes')">✕</span></span>`;
    }
    if (this.filters.maxPrice) {
      chipsHtml += `<span class="filter-chip">Max Price: $${this.filters.maxPrice.toLocaleString()} <span class="chip-remove" onclick="listingsCtrl.removeFilter('maxPrice')">✕</span></span>`;
    }
    if (this.filters.bedrooms !== "any") {
      chipsHtml += `<span class="filter-chip">${this.filters.bedrooms}+ Beds <span class="chip-remove" onclick="listingsCtrl.removeFilter('bedrooms')">✕</span></span>`;
    }
    if (this.filters.amenities.length > 0) {
      chipsHtml += `<span class="filter-chip">Amenities: ${this.filters.amenities.join(', ')} <span class="chip-remove" onclick="listingsCtrl.removeFilter('amenities')">✕</span></span>`;
    }
    if (this.filters.verifiedOnly) {
      chipsHtml += `<span class="filter-chip">✓ Verified Only <span class="chip-remove" onclick="listingsCtrl.removeFilter('verifiedOnly')">✕</span></span>`;
    }

    container.innerHTML = chipsHtml;
  }

  removeFilter(filterKey) {
    if (filterKey === "location") {
      this.filters.location = "";
      const locInput = document.getElementById("filter-location");
      if (locInput) locInput.value = "";
    } else if (filterKey === "propertyTypes") {
      this.filters.propertyTypes = [];
      document.querySelectorAll(".filter-type-checkbox").forEach(c => c.checked = false);
    } else if (filterKey === "maxPrice") {
      this.filters.maxPrice = null;
      const pInput = document.getElementById("filter-max-price");
      if (pInput) pInput.value = "";
    } else if (filterKey === "bedrooms") {
      this.filters.bedrooms = "any";
      document.querySelectorAll(".bed-pill").forEach(p => p.classList.toggle("active", p.dataset.value === "any"));
    } else if (filterKey === "amenities") {
      this.filters.amenities = [];
      document.querySelectorAll(".filter-amenity-checkbox").forEach(c => c.checked = false);
    } else if (filterKey === "verifiedOnly") {
      this.filters.verifiedOnly = false;
      const v = document.getElementById("filter-verified-only");
      if (v) v.checked = false;
    }
    this.currentPage = 1;
    this.applyFiltersAndRender();
  }

  // Interactive Map Rendering
  initMap() {
    const mapElement = document.getElementById("map-view");
    if (!mapElement) return;

    if (!window.L) {
      // If Leaflet library is not available, provide fallback interactive canvas
      mapElement.innerHTML = `
        <div style="padding: 24px; text-align: center; height: 100%; display: flex; flex-direction: column; justify-content: center; align-items: center; background: #e2e8f0; color: #475569;">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-bottom: 12px; color: var(--primary);"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon><line x1="8" y1="2" x2="8" y2="18"></line><line x1="16" y1="6" x2="16" y2="22"></line></svg>
          <h4 style="font-weight: 700; color: #0f172a; margin-bottom: 4px;">Interactive Map Simulator</h4>
          <p style="font-size: 0.85rem; max-width: 280px; margin-bottom: 16px;">Visualizing property coordinates across global metro zones.</p>
          <div id="simulated-map-pins" style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: center;"></div>
        </div>
      `;
      this.updateMapMarkers(this.getFilteredProperties());
      return;
    }

    if (!this.map) {
      this.map = L.map("map-view").setView([25.0782, 55.1388], 11);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(this.map);
    }
    this.updateMapMarkers(this.getFilteredProperties());
  }

  updateMapMarkers(properties) {
    if (window.L && this.map) {
      this.markers.forEach(m => this.map.removeLayer(m));
      this.markers = [];

      const group = [];
      properties.forEach(p => {
        if (p.location && p.location.coordinates) {
          const { lat, lng } = p.location.coordinates;
          const formattedPrice = window.PropertyStore.formatPrice(p.price, p.currency, p.pricePeriod);
          const icon = L.divIcon({
            className: "custom-map-icon",
            html: `<div class="map-price-marker">${formattedPrice}</div>`,
            iconSize: [80, 24]
          });
          const marker = L.marker([lat, lng], { icon }).addTo(this.map);
          marker.bindPopup(`
            <div style="width: 200px;">
              <img src="${p.images[0]}" style="width: 100%; height: 110px; object-fit: cover; border-radius: 6px; margin-bottom: 6px;" />
              <div style="font-weight: 700; font-size: 0.85rem; color: #0f172a; margin-bottom: 4px;">${p.title}</div>
              <div style="font-weight: 800; color: var(--primary); font-size: 0.95rem;">${formattedPrice}</div>
              <a href="property-detail.html?id=${p.id}" style="display: block; margin-top: 6px; font-size: 0.8rem; color: var(--primary); font-weight: 600;">View Property →</a>
            </div>
          `);
          this.markers.push(marker);
          group.push([lat, lng]);
        }
      });

      if (group.length > 0) {
        this.map.fitBounds(group, { padding: [40, 40] });
      }
    } else {
      const pinContainer = document.getElementById("simulated-map-pins");
      if (pinContainer) {
        pinContainer.innerHTML = properties.map(p => `
          <button class="map-price-marker" onclick="openQuickView(event, '${p.id}')">
            ${p.location.city}: ${window.PropertyStore.formatPrice(p.price, p.currency, p.pricePeriod)}
          </button>
        `).join("");
      }
    }
  }

  // Save Search Modal
  openSaveSearchModal() {
    let modal = document.getElementById("save-search-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "save-search-modal";
      modal.className = "modal-overlay";
      document.body.appendChild(modal);
    }

    const currentMatches = this.getFilteredProperties().length;
    const defaultTitle = `${this.currentCategory.toUpperCase()} in ${this.filters.location || "All Locations"} (${currentMatches} matches)`;

    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="modal-title"><svg class="ti ti-bell" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px; margin-right:6px; color:var(--primary);"></svg>Save This Property Search</h3>
          <button class="modal-close-btn" onclick="document.getElementById('save-search-modal').classList.remove('active')">✕</button>
        </div>
        <div class="modal-body">
          <p style="color: var(--slate-600); font-size: 0.925rem; margin-bottom: 18px;">
            Get instant alerts when new properties matching your active filter criteria are listed on FoyedProperty.
          </p>
          <div class="form-group">
            <label>Search Title / Label</label>
            <input type="text" id="save-search-name-input" class="form-control" value="${defaultTitle}" />
          </div>
          <div class="form-group">
            <label>Alert Notification Frequency</label>
            <select id="save-search-freq-input" class="form-control">
              <option value="instant">Instant (As soon as property is listed)</option>
              <option value="daily" selected>Daily Digest</option>
              <option value="weekly">Weekly Summary</option>
            </select>
          </div>
          <div style="background: var(--slate-50); padding: 14px; border-radius: var(--radius-md); border: 1px solid var(--slate-200); font-size: 0.85rem; color: var(--slate-600);">
            <strong>Active criteria:</strong> Category: ${this.currentCategory.toUpperCase()} | Location: ${this.filters.location || "Any"} | Types: ${this.filters.propertyTypes.length ? this.filters.propertyTypes.join(', ') : "Any"}
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" onclick="document.getElementById('save-search-modal').classList.remove('active')">Cancel</button>
          <button class="btn btn-primary" onclick="listingsCtrl.handleConfirmSaveSearch()">Save Search & Alerts</button>
        </div>
      </div>
    `;

    modal.classList.add("active");
  }

  handleConfirmSaveSearch() {
    const nameInput = document.getElementById("save-search-name-input");
    const freqInput = document.getElementById("save-search-freq-input");
    const title = nameInput ? nameInput.value.trim() : "Custom Search";
    const freq = freqInput ? freqInput.value : "daily";

    if (window.PropertyStore) {
      window.PropertyStore.saveSearch({
        name: title,
        category: this.currentCategory,
        location: this.filters.location,
        propertyType: this.filters.propertyTypes.join(","),
        minPrice: this.filters.minPrice,
        maxPrice: this.filters.maxPrice,
        minBedrooms: this.filters.bedrooms,
        alertFrequency: freq,
        matchCount: this.getFilteredProperties().length
      });

      document.getElementById("save-search-modal").classList.remove("active");
      showToast(`Search "<strong>${title}</strong>" saved to your dashboard!`, "success");
    }
  }
}

// Global instance
let listingsCtrl;
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("property-listings-grid")) {
    listingsCtrl = new ListingsController();
  }
});
