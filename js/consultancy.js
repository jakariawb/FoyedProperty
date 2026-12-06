/**
 * FoyedProperty Consultancy - Interactive Controller
 * Multi-track advisory management, fee & risk estimator, document verification checklist,
 * sticky sub-navigation tracking, FAQ accordion, and Django API synchronization.
 */

class ConsultancyController {
  constructor() {
    this.selectedCategory = "all";
    this.selectedMode = "Virtual Video Conference";
    this.init();
  }

  init() {
    this.bindEvents();
    this.initFAQ();
    this.initSubNavTracking();
    this.initCalculator();
    this.autoFillUser();
    this.fetchLiveServices();
    this.renderTeamCounselGrid();
    if (typeof window.setupUniversalScrollReactiveMotion === "function") {
      window.setupUniversalScrollReactiveMotion();
    }

    // Dynamic synchronization with specialists added/updated in Django Admin
    if (window.PropertyStore && typeof window.PropertyStore.subscribe === "function") {
      window.PropertyStore.subscribe("professionals_updated", (list) => {
        this.renderTeamCounselGrid(list);
      });
      window.PropertyStore.subscribe("store_synced", () => {
        this.renderTeamCounselGrid();
      });
    }

    if (window.PropertyStore && typeof window.PropertyStore.fetchProfessionals === "function") {
      window.PropertyStore.fetchProfessionals().then(list => {
        if (list && list.length > 0) {
          this.renderTeamCounselGrid(list);
        }
      }).catch(() => {});
    }
  }

  autoFillUser() {
    try {
      let user = null;
      if (window.FoyedAuth && typeof window.FoyedAuth.getCurrentUser === "function") {
        user = window.FoyedAuth.getCurrentUser();
      }
      if (!user) {
        const raw = localStorage.getItem("fp_auth_user");
        if (raw) user = JSON.parse(raw);
      }
      if (user) {
        const nameEl = document.getElementById("consult-name");
        const emailEl = document.getElementById("consult-email");
        const phoneEl = document.getElementById("consult-phone");

        if (nameEl && !nameEl.value.trim()) {
          nameEl.value = user.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : (user.username || "");
        }
        if (emailEl && !emailEl.value.trim() && user.email) {
          emailEl.value = user.email;
        }
        if (phoneEl && !phoneEl.value.trim() && user.phone) {
          phoneEl.value = user.phone;
        }
      }

      // Initialize default date to next business day
      const dateEl = document.getElementById("consult-date");
      if (dateEl && !dateEl.value) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        dateEl.value = tomorrow.toISOString().split("T")[0];
        dateEl.min = new Date().toISOString().split("T")[0];
      }
    } catch (e) {
      console.warn("Could not auto-populate user in consultancy form:", e);
    }
  }

  bindEvents() {
    // Service Category Filter Buttons (Synchronize across duplicated motion groups)
    const filterBtns = document.querySelectorAll(".service-filter-btn");
    filterBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const cat = btn.dataset.category || "all";
        filterBtns.forEach(b => {
          if ((b.dataset.category || "all") === cat) {
            b.classList.add("active");
          } else {
            b.classList.remove("active");
          }
        });
        this.selectedCategory = cat;
        this.filterServices(this.selectedCategory);
      });
    });

    // Touch interaction for practice filter moving track (pause on touch, resume smoothly)
    const practiceMotionTrack = document.querySelector(".practice-filter-motion-track");
    if (practiceMotionTrack) {
      practiceMotionTrack.addEventListener("touchstart", () => {
        practiceMotionTrack.classList.add("paused");
      }, { passive: true });
      practiceMotionTrack.addEventListener("touchend", () => {
        // Respect touch end without abrupt timed auto-motion resumption
      }, { passive: true });
    }

    // Meeting Mode Option Buttons
    const modeBtns = document.querySelectorAll(".mode-option-btn");
    modeBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        modeBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.selectedMode = btn.dataset.mode;
      });
    });

    // Request Form Submit
    const form = document.getElementById("consultation-request-form");
    if (form) {
      form.addEventListener("submit", (e) => this.handleFormSubmit(e));
    }
  }

  initSubNavTracking() {
    const subnavLinks = document.querySelectorAll(".subnav-link");
    if (!subnavLinks || subnavLinks.length === 0) return;

    // Smooth scroll on click
    subnavLinks.forEach(link => {
      link.addEventListener("click", (e) => {
        const targetId = link.getAttribute("href");
        if (targetId && targetId.startsWith("#")) {
          const targetEl = document.querySelector(targetId);
          if (targetEl) {
            e.preventDefault();
            const headerOffset = 130;
            const elementPosition = targetEl.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
            window.scrollTo({
              top: offsetPosition,
              behavior: "smooth"
            });
            subnavLinks.forEach(l => {
              if (l.getAttribute("href") === targetId) {
                l.classList.add("active");
              } else {
                l.classList.remove("active");
              }
            });
          }
        }
      });
    });

    // Scroll spy
    window.addEventListener("scroll", () => {
      const scrollPos = window.scrollY + 160;
      subnavLinks.forEach(link => {
        const targetId = link.getAttribute("href");
        if (targetId && targetId.startsWith("#")) {
          const section = document.querySelector(targetId);
          if (section) {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            if (scrollPos >= top && scrollPos < top + height) {
              subnavLinks.forEach(l => {
                if (l.getAttribute("href") === targetId) {
                  l.classList.add("active");
                } else {
                  l.classList.remove("active");
                }
              });
            }
          }
        }
      });
    }, { passive: true });

    // Interactive Controls for Left-to-Right Moving Animation
    const track = document.getElementById("consultancy-motion-track");
    const pauseBtn = document.getElementById("subnav-motion-pause-btn");
    const dirBtn = document.getElementById("subnav-motion-dir-btn");

    if (pauseBtn && track) {
      pauseBtn.addEventListener("click", () => {
        const isPaused = track.classList.toggle("paused");
        pauseBtn.setAttribute("title", isPaused ? "Resume Moving Animation" : "Pause Moving Animation");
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
  }

  initCalculator() {
    const typeSelect = document.getElementById("calc-property-type");
    const valSlider = document.getElementById("calc-property-val");
    const valDisplay = document.getElementById("calc-val-display");
    const feeDisplay = document.getElementById("calc-fee-number");
    const turnDisplay = document.getElementById("calc-turnaround-text");
    const riskMeter = document.getElementById("calc-risk-badge");
    const applyBtn = document.getElementById("calc-apply-btn");

    if (!valSlider || !feeDisplay) return;

    const updateCalculator = () => {
      const rawVal = Number(valSlider.value) || 25000000; // in BDT (2.5 Cr default)
      const propType = typeSelect ? typeSelect.value : "land";

      // Formatted Value Display in Crore / Lakh BDT
      let valText = "";
      if (rawVal >= 10000000) {
        valText = `৳${(rawVal / 10000000).toFixed(2)} Crore BDT`;
      } else {
        valText = `৳${(rawVal / 100000).toFixed(0)} Lakh BDT`;
      }
      if (valDisplay) valDisplay.textContent = valText;

      // Calculate estimated advisory fee and risk factor
      let feeBase = 35000;
      let turnaround = "3 - 5 Business Days";
      let riskLevel = "Moderate Transaction Risk";
      let riskClass = "#f59e0b";

      if (propType === "land") {
        feeBase = Math.round(35000 + (rawVal * 0.0018));
        turnaround = "4 - 6 Business Days (Registry & Archive Search)";
        riskLevel = "High Due Diligence Priority (Mouza & Mutation Risk)";
        riskClass = "#ef4444";
      } else if (propType === "flat") {
        feeBase = Math.round(25000 + (rawVal * 0.0012));
        turnaround = "2 - 4 Business Days (RAJUK FAR & Snagging)";
        riskLevel = "Moderate Plan & Snagging Risk";
        riskClass = "#f59e0b";
      } else if (propType === "house") {
        feeBase = Math.round(40000 + (rawVal * 0.0015));
        turnaround = "3 - 5 Business Days (Structural Ultrasound & Deed)";
        riskLevel = "Comprehensive Structural & Title Audit";
        riskClass = "#b45309";
      } else if (propType === "commercial") {
        feeBase = Math.round(60000 + (rawVal * 0.002));
        turnaround = "5 - 7 Business Days (Commercial NNN & Zoning)";
        riskLevel = "Institutional Fiduciary Due Diligence";
        riskClass = "#8b5cf6";
      }

      // Cap and format fee
      feeBase = Math.min(feeBase, 350000);
      feeDisplay.textContent = `৳${feeBase.toLocaleString()} BDT`;
      if (turnDisplay) turnDisplay.textContent = turnaround;
      if (riskMeter) {
        riskMeter.textContent = riskLevel;
        riskMeter.style.color = riskClass;
      }
    };

    valSlider.addEventListener("input", updateCalculator);
    if (typeSelect) typeSelect.addEventListener("change", updateCalculator);
    updateCalculator();

    if (applyBtn) {
      applyBtn.addEventListener("click", () => {
        const propType = typeSelect ? typeSelect.value : "land";
        let trackCode = "1";
        if (propType === "land") trackCode = "1";
        else if (propType === "flat") trackCode = "3";
        else if (propType === "house") trackCode = "4";
        else if (propType === "commercial") trackCode = "5";

        this.selectServiceAndScroll(trackCode, `${propType.toUpperCase()} Full Scope Advisory`);

        // Set estimated value in form
        const estValField = document.getElementById("consult-est-value");
        if (estValField && valSlider) {
          estValField.value = valSlider.value;
        }
      });
    }
  }

  initFAQ() {
    document.querySelectorAll(".faq-question").forEach(q => {
      q.addEventListener("click", () => {
        const item = q.closest(".faq-item");
        const isActive = item.classList.contains("active");
        document.querySelectorAll(".faq-item").forEach(i => i.classList.remove("active"));
        if (!isActive) {
          item.classList.add("active");
        }
      });
    });
  }

  filterServices(category) {
    const cards = document.querySelectorAll(".service-card");
    cards.forEach(card => {
      const cardCat = card.getAttribute("data-category");
      if (category === "all" || cardCat === category) {
        card.style.display = "flex";
      } else {
        card.style.display = "none";
      }
    });
  }

  fetchLiveServices() {
    const servicesUrl = (window.location.protocol.startsWith('http'))
      ? '/api/consultancy/services/'
      : 'http://127.0.0.1:8000/api/consultancy/services/';

    fetch(servicesUrl)
      .then(res => res.json())
      .then(data => {
        if (data && data.results && data.results.length > 0) {
          console.log("Loaded live consultancy tracks from Django backend:", data.results.length);
        }
      })
      .catch(err => {
        console.log("Consultancy API offline or static fallback in use.");
      });
  }

  selectServiceAndScroll(serviceId, serviceTitle) {
    const select = document.getElementById("consult-service-select");
    if (select) {
      select.value = String(serviceId);
    }
    const formSection = document.getElementById("consultation-form-section") || document.getElementById("request-form");
    if (formSection) {
      const headerOffset = 110;
      const elementPosition = formSection.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
    if (typeof showToast === "function") {
      showToast(`Selected Practice Track: <strong>${serviceTitle}</strong>. Fill out the request form below to schedule your session.`, "info", 4500);
    }
  }

  renderTeamCounselGrid(providedList) {
    const grid = document.getElementById("team-counsel-grid") || document.querySelector(".team-counsel-grid");
    if (!grid) return;

    let list = providedList;
    if (!list && window.PropertyStore && typeof window.PropertyStore.getProfessionals === "function") {
      list = window.PropertyStore.getProfessionals("all");
    }

    if (!list || list.length === 0) {
      const base = (window.PropertyStore && typeof window.PropertyStore.getApiBase === "function")
        ? window.PropertyStore.getApiBase()
        : '';
      fetch(`${base}/api/specialists/`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data) {
            const raw = Array.isArray(data) ? data : (data.results || []);
            const normalized = (window.PropertyStore && typeof window.PropertyStore.normalizeProfessional === "function")
              ? raw.map(p => window.PropertyStore.normalizeProfessional(p)).filter(Boolean)
              : raw;
            this.renderTeamCounselCards(grid, normalized);
            this.populateSpecialistDropdown(normalized);
          }
        })
        .catch(() => {});
      return;
    }

    this.renderTeamCounselCards(grid, list);
    this.populateSpecialistDropdown(list);
  }

  renderTeamCounselCards(grid, list) {
    if (!list || list.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 48px 20px; background: var(--slate-50); border-radius: 16px; border: 1.5px dashed var(--slate-200);">
          <div style="font-size: 2rem; margin-bottom: 8px;">⚖️</div>
          <h4 style="font-size: 1.15rem; font-weight: 700; color: var(--slate-800); margin: 0 0 6px;">Accredited Counsel Panel Initializing</h4>
          <p style="font-size: 0.88rem; color: var(--slate-500); margin: 0;">Specialists added in the admin panel will appear here automatically.</p>
        </div>
      `;
      return;
    }

    const newCounselHtml = list.map(pro => {
      const avatarHtml = pro.avatar
        ? `<img src="${pro.avatar}" alt="${pro.name}" style="width: 104px; height: 104px; border-radius: 50%; object-fit: cover; border: 2.5px solid var(--gold); box-shadow: 0 6px 16px rgba(0,0,0,0.35);" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" /><div style="display:none; width: 104px; height: 104px; border-radius: 50%; background: rgba(217, 119, 6, 0.2); border: 2.5px solid var(--gold); align-items: center; justify-content: center; font-size: 2.2rem; color: var(--gold); font-weight: 800;">${(pro.name || "SP").slice(0, 2).toUpperCase()}</div>`
        : `<div style="width: 104px; height: 104px; border-radius: 50%; background: rgba(217, 119, 6, 0.2); border: 2.5px solid var(--gold); display: flex; align-items: center; justify-content: center; font-size: 2.2rem; color: var(--gold); font-weight: 800;">${(pro.name || "SP").slice(0, 2).toUpperCase()}</div>`;

      const expBadge = `${pro.experienceYears || 5}+ Yrs Exp`;
      const firmText = pro.firm || pro.firm_name || "FoyedProperty Advisory Counsel";
      const ratingStars = '★'.repeat(Math.round(pro.rating || 5));
      const ratingText = `${ratingStars} ${Number(pro.rating || 4.9).toFixed(1)}`;

      const specPills = (pro.specialties && Array.isArray(pro.specialties) && pro.specialties.length > 0)
        ? pro.specialties.slice(0, 3).map(s => `<span class="badge" style="background: rgba(2, 132, 199, 0.08); color: var(--primary); font-size: 0.72rem; padding: 3px 8px; border-radius: 6px; font-weight: 600;">${s}</span>`).join(' ')
        : `<span class="badge" style="background: rgba(217, 119, 6, 0.08); color: var(--gold); font-size: 0.72rem; padding: 3px 8px; border-radius: 6px; font-weight: 600;">Due Diligence & Title Forensics</span>`;

      const safeName = (pro.name || "Specialist").replace(/'/g, "\\'");

      return `
        <div class="team-counsel-card" style="border: 1px solid var(--slate-200); border-radius: 16px; overflow: hidden; background: var(--white); box-shadow: 0 10px 24px rgba(0,0,0,0.04); transition: all 0.25s ease; display: flex; flex-direction: column;">
          <div style="height: 200px; background: linear-gradient(135deg, #0b1329 0%, #1e293b 100%); display: flex; align-items: center; justify-content: center; position: relative;">
            ${avatarHtml}
            <span class="badge" style="position: absolute; bottom: 12px; right: 12px; background: rgba(0,0,0,0.65); color: #fff; font-size: 0.72rem; border: 1px solid rgba(255,255,255,0.15); backdrop-filter: blur(4px);">
              ${expBadge}
            </span>
            ${pro.isVerified ? `<span class="badge" style="position: absolute; top: 12px; right: 12px; background: #059669; color: #fff; font-size: 0.7rem; font-weight: 700; letter-spacing: 0.5px;">✓ VERIFIED</span>` : ''}
          </div>
          <div style="padding: 24px; display: flex; flex-direction: column; flex: 1;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 4px;">
              <h4 style="font-size: 1.2rem; font-weight: 800; color: var(--slate-900); margin: 0;">${pro.name}</h4>
              <span style="font-size: 0.8rem; font-weight: 700; color: #d97706; white-space: nowrap;">${ratingText}</span>
            </div>
            <span style="color: var(--gold); font-weight: 700; font-size: 0.85rem; display: block; margin-bottom: 6px;">
              ${pro.title || pro.professionLabel}
            </span>
            <div style="font-size: 0.78rem; color: var(--slate-500); margin-bottom: 12px;">
              📍 ${pro.location} • 🏢 ${firmText}
            </div>
            <p style="color: var(--slate-600); font-size: 0.88rem; line-height: 1.55; margin-bottom: 14px; flex: 1;">
              ${pro.bio || 'Accredited specialist delivering rigorous property due diligence, chain-of-title vetting, and institutional advisory.'}
            </p>
            <div style="display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 16px;">
              ${specPills}
            </div>
            <div style="border-top: 1px solid var(--slate-100); padding-top: 14px; display: flex; gap: 8px;">
              <button type="button" class="btn btn-gold btn-sm" style="flex: 1; justify-content: center;" onclick="consultancyCtrl.selectSpecialistAndScroll('${pro.id}', '${safeName}')">
                Book Session →
              </button>
              <a href="professional-profile.html?id=${pro.id}" class="btn btn-outline btn-sm" style="justify-content: center; padding: 6px 14px;" title="View Verified Credentials & Retainer">
                Profile
              </a>
            </div>
          </div>
        </div>
      `;
    }).join('');

    if (grid.innerHTML !== newCounselHtml) {
      grid.innerHTML = newCounselHtml;
    }
  }

  populateSpecialistDropdown(list) {
    const select = document.getElementById("consult-specialist-select");
    if (!select || !list) return;
    const currentVal = select.value;
    const options = [
      `<option value="">-- Any Available Senior Counsel (Assigned by Admin) --</option>`
    ];
    list.forEach(p => {
      options.push(`<option value="${p.id}">${p.name} (${p.professionLabel || p.profession}) - ${p.firm || p.location}</option>`);
    });
    select.innerHTML = options.join('');
    if (currentVal) select.value = currentVal;
  }

  selectSpecialistAndScroll(proId, proName) {
    const specSelect = document.getElementById("consult-specialist-select");
    if (specSelect) {
      specSelect.value = String(proId);
    }
    const formSection = document.getElementById("consultation-form-section") || document.getElementById("request-form");
    if (formSection) {
      const headerOffset = 110;
      const elementPosition = formSection.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
    if (typeof showToast === "function") {
      showToast(`Selected Specialist: <strong>${proName}</strong>. Fill out the request form below to schedule your private session.`, "success", 4500);
    }
  }

  openChecklistModal() {
    let modal = document.getElementById("checklist-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "checklist-modal";
      modal.className = "modal-overlay";
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="modal-content checklist-modal-content" style="max-width: 720px; text-align: left; padding: 36px 32px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--slate-200); padding-bottom: 16px; margin-bottom: 20px;">
          <div>
            <h3 style="font-size: 1.35rem; font-weight: 800; color: var(--slate-900); margin: 0;">
              30-Year Real Estate Document Verification Checklist
            </h3>
            <p style="font-size: 0.82rem; color: var(--slate-500); margin: 4px 0 0;">
              Essential documents required for conflict-free property transactions in Bangladesh.
            </p>
          </div>
          <button type="button" onclick="document.getElementById('checklist-modal').classList.remove('active')" style="background:none; border:none; font-size:1.5rem; cursor:pointer; color:var(--slate-400);">✕</button>
        </div>

        <div class="checklist-modal-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; font-size: 0.88rem; max-height: 420px; overflow-y: auto; padding-right: 8px;">
          <div style="background: var(--slate-50); padding: 14px 16px; border-radius: 8px; border: 1px solid var(--slate-200);">
            <strong style="color: var(--gold); display: block; margin-bottom: 6px;">1. Continuous Chain of Deeds (ভায়া দলিল)</strong>
            <p style="color: var(--slate-600); margin: 0; line-height: 1.45;">Registered Baya Dalils spanning 25-30 years linking current vendor back to original recorded title holder.</p>
          </div>

          <div style="background: var(--slate-50); padding: 14px 16px; border-radius: 8px; border: 1px solid var(--slate-200);">
            <strong style="color: var(--gold); display: block; margin-bottom: 6px;">2. All 4 Cadastral Khatians (খতিয়ান)</strong>
            <p style="color: var(--slate-600); margin: 0; line-height: 1.45;">Certified copies of CS, SA, RS, and City Survey / BS records corresponding to the designated Plot & Mouza.</p>
          </div>

          <div style="background: var(--slate-50); padding: 14px 16px; border-radius: 8px; border: 1px solid var(--slate-200);">
            <strong style="color: var(--gold); display: block; margin-bottom: 6px;">3. Mutation Khatian & DCR (নামজারি ও ডিসিআর)</strong>
            <p style="color: var(--slate-600); margin: 0; line-height: 1.45;">Current seller's Mutation Khatian, Duplicate Carbon Receipt (DCR), and Proposal Sheet from AC Land office.</p>
          </div>

          <div style="background: var(--slate-50); padding: 14px 16px; border-radius: 8px; border: 1px solid var(--slate-200);">
            <strong style="color: var(--gold); display: block; margin-bottom: 6px;">4. Up-to-Date Land Tax Receipts (দাখিলা)</strong>
            <p style="color: var(--slate-600); margin: 0; line-height: 1.45;">Current fiscal year Land Development Tax (Khajna) payment token verified through the government e-mutation portal.</p>
          </div>

          <div style="background: var(--slate-50); padding: 14px 16px; border-radius: 8px; border: 1px solid var(--slate-200);">
            <strong style="color: var(--gold); display: block; margin-bottom: 6px;">5. Non-Encumbrance Certificate (NEC - ফর্ম ৫৩)</strong>
            <p style="color: var(--slate-600); margin: 0; line-height: 1.45;">Official Sub-Registry search certifying no existing bank mortgage, attachment, or prior registered agreement (Baina).</p>
          </div>

          <div style="background: var(--slate-50); padding: 14px 16px; border-radius: 8px; border: 1px solid var(--slate-200);">
            <strong style="color: var(--gold); display: block; margin-bottom: 6px;">6. RAJUK / CDA Layout Sanction</strong>
            <p style="color: var(--slate-600); margin: 0; line-height: 1.45;">Approved architectural blueprint, FAR allocation sanction letter, and occupancy certificate from the municipal authority.</p>
          </div>

          <div style="background: var(--slate-50); padding: 14px 16px; border-radius: 8px; border: 1px solid var(--slate-200);">
            <strong style="color: var(--gold); display: block; margin-bottom: 6px;">7. Developer Joint Venture & POA</strong>
            <p style="color: var(--slate-600); margin: 0; line-height: 1.45;">For apartments: Registered JV agreement between landowner and builder, plus Irrevocable Power of Attorney.</p>
          </div>

          <div style="background: var(--slate-50); padding: 14px 16px; border-radius: 8px; border: 1px solid var(--slate-200);">
            <strong style="color: var(--gold); display: block; margin-bottom: 6px;">8. Warisan Sanad & Bonton-nama</strong>
            <p style="color: var(--slate-600); margin: 0; line-height: 1.45;">In inheritance properties: Certified legal heirship certificate and registered partition deed executed by all co-owners.</p>
          </div>
        </div>

        <div class="checklist-modal-footer" style="margin-top: 24px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; border-top: 1px solid var(--slate-200); padding-top: 18px;">
          <span style="font-size: 0.85rem; color: var(--slate-500);">Need our team to pull or audit these records?</span>
          <div class="checklist-modal-actions" style="display: flex; gap: 10px;">
            <button type="button" class="btn btn-gold" onclick="document.getElementById('checklist-modal').classList.remove('active'); consultancyCtrl.selectServiceAndScroll('6', '30-Year Title Deed Vetting');">
              Book Forensic Document Audit →
            </button>
            <button type="button" class="btn btn-outline" onclick="document.getElementById('checklist-modal').classList.remove('active')">
              Close
            </button>
          </div>
        </div>
      </div>
    `;

    modal.classList.add("active");
  }

  handleFormSubmit(e) {
    e.preventDefault();

    const val = (id) => {
      const el = document.getElementById(id);
      return el ? el.value.trim() : "";
    };

    const fullName = val("consult-name");
    const email = val("consult-email");
    const phone = val("consult-phone");
    const serviceId = val("consult-service-select");
    const propAddress = val("consult-address");
    const estValue = Number(val("consult-est-value")) || null;
    const prefDate = val("consult-date");
    const prefTime = val("consult-time");
    const specificNeeds = val("consult-notes");

    if (!fullName || !email || !phone || !serviceId) {
      if (typeof showToast === "function") {
        showToast("Please complete all required fields (Name, Email, Phone, and Service Track).", "warning");
      } else {
        alert("Please complete all required fields.");
      }
      return;
    }

    const selectEl = document.getElementById("consult-service-select");
    const serviceName = selectEl && selectEl.selectedOptions[0] ? selectEl.selectedOptions[0].text : "General Advisory";

    let meetingModeCode = "virtual";
    if (this.selectedMode.includes("Boardroom") || this.selectedMode.includes("In-Person") || this.selectedMode.includes("Office")) {
      meetingModeCode = "office";
    } else if (this.selectedMode.includes("Inspection") || this.selectedMode.includes("On-Site")) {
      meetingModeCode = "onsite";
    }

    const specSelect = document.getElementById("consult-specialist-select");
    const specId = specSelect ? specSelect.value : "";
    const specName = specSelect && specSelect.selectedIndex > 0 ? specSelect.selectedOptions[0].text : "";

    const payload = {
      fullName: fullName,
      client_name: fullName,
      email: email,
      client_email: email,
      phone: phone,
      client_phone: phone,
      service_name: serviceName,
      serviceName: serviceName,
      service_id: serviceId,
      assigned_consultant: specName,
      assigned_specialist_id: specId,
      assigned_specialist_name: specName,
      preferredContact: this.selectedMode,
      meeting_mode: meetingModeCode,
      propertyAddress: propAddress || "General Inquiry",
      property_location: propAddress || "General Inquiry",
      estimatedValue: estValue,
      preferredDate: prefDate || new Date().toISOString().split("T")[0],
      preferred_date: prefDate || new Date().toISOString().split("T")[0],
      preferredTimeSlot: prefTime || "Afternoon (13:00 - 16:00)",
      preferred_time: prefTime || "Afternoon (13:00 - 16:00)",
      specificNeeds: specificNeeds,
      notes: specificNeeds,
      status: "new"
    };

    // 1. Save to Client Store with try/catch
    let newRequest = null;
    if (window.PropertyStore && typeof window.PropertyStore.submitConsultationRequest === "function") {
      try {
        newRequest = window.PropertyStore.submitConsultationRequest(payload);
      } catch (err) {
        console.warn("Storage note:", err);
      }
    }
    if (!newRequest) {
      newRequest = {
        id: "CR-" + Math.floor(100000 + Math.random() * 900000),
        ...payload
      };
    }

    // 2. Dispatch to live Django Backend API (/api/consultancy/requests/)
    const apiUrl = (window.location.protocol.startsWith('http'))
      ? '/api/consultancy/requests/'
      : 'http://127.0.0.1:8000/api/consultancy/requests/';

    fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(r => r.json())
      .then(data => {
        console.log("Successfully recorded consultation in Django Backend & Admin:", data);
      })
      .catch(err => {
        console.warn("Backend consultation sync note:", err);
      });

    // 3. Reset form
    e.target.reset();

    // 4. Show success confirmation modal
    this.openSuccessModal(newRequest);
  }

  openSuccessModal(req) {
    let modal = document.getElementById("consultation-success-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "consultation-success-modal";
      modal.className = "modal-overlay";
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="modal-content" style="max-width: 620px; text-align: center; padding: 40px 32px;">
        <div style="width: 72px; height: 72px; background: rgba(16, 185, 129, 0.12); color: #10b981; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; border: 2px solid rgba(16, 185, 129, 0.3);">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
        <h3 style="font-size: 1.65rem; font-weight: 800; color: var(--slate-900); margin-bottom: 8px;">
          Consultation Request Confirmed!
        </h3>
        <p style="color: var(--slate-600); line-height: 1.6; font-size: 0.95rem; margin-bottom: 24px;">
          Thank you, <strong>${req.fullName || req.client_name}</strong>. Your consultation request for <strong>${req.serviceName || req.service_name}</strong> has been logged in the FoyedProperty Executive Portal. An accredited specialist will review your property references and contact you within 2 business hours.
        </p>

        <div style="background: var(--slate-50); border: 1px solid var(--slate-200); border-radius: 12px; padding: 20px; text-align: left; margin-bottom: 24px; font-size: 0.88rem;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
            <span style="color: var(--slate-500);">Reference Number:</span>
            <strong style="font-family: monospace; color: var(--gold); font-size: 1rem;">${req.id}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
            <span style="color: var(--slate-500);">Requested Mode:</span>
            <strong>${req.preferredContact || req.meeting_mode}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
            <span style="color: var(--slate-500);">Scheduled Slot:</span>
            <strong>${req.preferredDate || req.preferred_date} (${req.preferredTimeSlot || req.preferred_time})</strong>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--slate-500);">Audit Status:</span>
            <span class="badge badge-pending" style="background:#fef3c7; color:#92400e; font-weight:700;">Pending Review</span>
          </div>
        </div>

        <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
          <a href="consultancy-admin.html" class="btn btn-primary" style="padding: 10px 22px;">Open Appointments Portal →</a>
          <button class="btn btn-outline" style="padding: 10px 22px;" onclick="document.getElementById('consultation-success-modal').classList.remove('active')">Close</button>
        </div>
      </div>
    `;

    modal.classList.add("active");
  }
}

// Global controller instance
let consultancyCtrl;
document.addEventListener("DOMContentLoaded", () => {
  consultancyCtrl = new ConsultancyController();
});
