/**
 * FoyedProperty International - Luxury WhatsApp Cloud Concierge Widget
 * Connects website visitors to the automated WhatsApp AI Assistant & Live Advisory Desk.
 */

(function() {
  let businessPhone = "8801401813864";
  let defaultWelcome = "Hello FoyedProperty! I would like to inquire about real estate properties and advisory services.";
  let isOpen = false;

  // 1. Resolve backend endpoint base URL
  function getBackendBase() {
    if (typeof window !== "undefined" && window.location) {
      const port = window.location.port;
      const host = window.location.hostname;
      if (port === "8000" || host === "foyedproperty.com" || (!port && window.location.protocol.startsWith('http') && host !== "127.0.0.1" && host !== "localhost")) {
        return "";
      }
    }
    return "http://127.0.0.1:8000";
  }

  // 2. Fetch live configuration from Django Backend
  async function loadConfig() {
    try {
      const base = getBackendBase();
      const res = await fetch(`${base}/api/whatsapp/config/`).catch(() => null);
      if (res && res.ok) {
        const data = await res.json();
        if (data.business_phone_clean) businessPhone = data.business_phone_clean;
        if (data.default_welcome_text) defaultWelcome = data.default_welcome_text;
      }
    } catch (e) {
      // Fallback to defaults
    }
  }

  function getWhatsAppURL(customText) {
    const text = customText || defaultWelcome;
    return `https://wa.me/${businessPhone}?text=${encodeURIComponent(text)}`;
  }

  function openWhatsApp(customText) {
    const url = getWhatsAppURL(customText);
    window.open(url, "_blank", "noopener,noreferrer");
    closeCard();
  }

  function toggleCard() {
    const card = document.getElementById("foyed-wa-card");
    if (!card) return;
    isOpen = !isOpen;
    card.classList.toggle("open", isOpen);
  }

  function closeCard() {
    const card = document.getElementById("foyed-wa-card");
    if (card) {
      isOpen = false;
      card.classList.remove("open");
    }
  }

  // 3. Mount UI into document
  function mountWidget() {
    if (document.getElementById("foyed-whatsapp-widget")) return;

    const container = document.createElement("div");
    container.id = "foyed-whatsapp-widget";
    container.className = "foyed-wa-widget-container";

    container.innerHTML = `
      <!-- Expandable Concierge Quick Card -->
      <div class="foyed-wa-card" id="foyed-wa-card" role="dialog" aria-label="FoyedProperty WhatsApp Concierge">
        <div class="foyed-wa-card-header">
          <div class="foyed-wa-card-brand">
            <div class="foyed-wa-card-avatar">
              <svg viewBox="0 0 24 24"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zM12.04 20.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a7.93 7.93 0 0 1-1.22-4.38c0-4.41 3.59-8 8-8 2.14 0 4.15.83 5.66 2.34a7.99 7.99 0 0 1 2.35 5.66c0 4.41-3.59 8-8.02 8zm4.39-5.99c-.24-.12-1.42-.7-1.65-.78-.22-.08-.38-.12-.55.12-.16.24-.63.78-.77.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.95-1.2-.72-.64-1.21-1.43-1.35-1.67-.14-.24-.01-.37.11-.49.11-.11.24-.28.37-.43.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.32-.75-1.81-.2-.48-.4-.41-.55-.42-.14-.01-.3-.01-.47-.01-.16 0-.43.06-.66.3-.23.24-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.12.16 1.77 2.7 4.29 3.79.6.26 1.07.41 1.44.53.6.19 1.15.16 1.58.1.48-.07 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28z"/></svg>
              <div class="live-dot"></div>
            </div>
            <div>
              <div class="foyed-wa-card-title">FoyedProperty Concierge</div>
              <div class="foyed-wa-card-subtitle">
                <span>Verified Business Account</span> • <span>Online</span>
              </div>
            </div>
          </div>
          <button class="foyed-wa-card-close" id="btn-wa-card-close" aria-label="Close Chat Window">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div class="foyed-wa-card-body">
          <div class="foyed-wa-bubble">
            Welcome to <strong>FoyedProperty International</strong> 🏛️<br><br>
            Connect with our automated WhatsApp AI Concierge for certified valuations, title deed vetting, or private showings.
            <div class="foyed-wa-bubble-time">AI Concierge • Just now</div>
          </div>

          <div class="foyed-wa-quick-actions">
            <button class="foyed-wa-quick-pill" data-msg="Hello! I would like to explore your Specialized Consultancy Services.">
              <span>📑 Explore Advisory Services</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
            <button class="foyed-wa-quick-pill" data-msg="Hello! Can you show me featured prime properties and villas for sale?">
              <span>🏛️ Browse Prime Properties</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
            <button class="foyed-wa-quick-pill" data-msg="Hello! I want to schedule an advisory consultation session.">
              <span>📅 Book a Consultation</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
            <button class="foyed-wa-quick-pill" data-msg="Hello! I would like to speak directly with an accredited human specialist.">
              <span>👨‍💼 Speak with Human Agent</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
          </div>
        </div>

        <div class="foyed-wa-card-footer">
          <button class="foyed-wa-start-btn" id="btn-wa-direct-start">
            <svg viewBox="0 0 24 24"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zM12.04 20.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a7.93 7.93 0 0 1-1.22-4.38c0-4.41 3.59-8 8-8 2.14 0 4.15.83 5.66 2.34a7.99 7.99 0 0 1 2.35 5.66c0 4.41-3.59 8-8.02 8zm4.39-5.99c-.24-.12-1.42-.7-1.65-.78-.22-.08-.38-.12-.55.12-.16.24-.63.78-.77.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.95-1.2-.72-.64-1.21-1.43-1.35-1.67-.14-.24-.01-.37.11-.49.11-.11.24-.28.37-.43.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.32-.75-1.81-.2-.48-.4-.41-.55-.42-.14-.01-.3-.01-.47-.01-.16 0-.43.06-.66.3-.23.24-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.12.16 1.77 2.7 4.29 3.79.6.26 1.07.41 1.44.53.6.19 1.15.16 1.58.1.48-.07 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28z"/></svg>
            <span>Start WhatsApp Chat</span>
          </button>
        </div>
      </div>

      <!-- Main WhatsApp Round Floating Button -->
      <button class="foyed-wa-floating-btn" id="foyed-wa-main-btn" aria-label="Open WhatsApp Chat">
        <div class="foyed-wa-pulse"></div>
        <div class="foyed-wa-online-dot"></div>
        <span class="foyed-wa-tooltip">Chat with us on WhatsApp</span>
        <svg viewBox="0 0 24 24"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zM12.04 20.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a7.93 7.93 0 0 1-1.22-4.38c0-4.41 3.59-8 8-8 2.14 0 4.15.83 5.66 2.34a7.99 7.99 0 0 1 2.35 5.66c0 4.41-3.59 8-8.02 8zm4.39-5.99c-.24-.12-1.42-.7-1.65-.78-.22-.08-.38-.12-.55.12-.16.24-.63.78-.77.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.95-1.2-.72-.64-1.21-1.43-1.35-1.67-.14-.24-.01-.37.11-.49.11-.11.24-.28.37-.43.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.32-.75-1.81-.2-.48-.4-.41-.55-.42-.14-.01-.3-.01-.47-.01-.16 0-.43.06-.66.3-.23.24-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.12.16 1.77 2.7 4.29 3.79.6.26 1.07.41 1.44.53.6.19 1.15.16 1.58.1.48-.07 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28z"/></svg>
      </button>
    `;

    document.body.appendChild(container);

    // Event Listeners
    document.getElementById("foyed-wa-main-btn").addEventListener("click", toggleCard);
    document.getElementById("btn-wa-card-close").addEventListener("click", closeCard);
    document.getElementById("btn-wa-direct-start").addEventListener("click", () => openWhatsApp());

    // Quick Action Pills
    container.querySelectorAll(".foyed-wa-quick-pill").forEach(pill => {
      pill.addEventListener("click", (e) => {
        const msg = pill.dataset.msg;
        openWhatsApp(msg);
      });
    });

    // Close when clicking outside
    document.addEventListener("click", (e) => {
      if (isOpen && !container.contains(e.target)) {
        closeCard();
      }
    });

    // Close on Escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen) {
        closeCard();
      }
    });
  }

  // Initialize
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      loadConfig().then(mountWidget);
    });
  } else {
    loadConfig().then(mountWidget);
  }

  // Global API
  window.FoyedWhatsApp = {
    openChat: openWhatsApp,
    toggleCard: toggleCard,
    closeCard: closeCard
  };
})();
