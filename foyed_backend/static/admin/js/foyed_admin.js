/**
 * FoyedProperty Luxury Enterprise Admin Controller
 * High-performance dashboard click navigation, tab switcher, live clock, and shortcuts.
 */

document.addEventListener("DOMContentLoaded", function () {
  // 1. Stable Live Clock in Executive Header (exact ISO/UTC format, zero layout shift)
  const clockEl = document.getElementById("fp-live-clock");
  if (clockEl) {
    const pad = (n) => String(n).padStart(2, "0");
    const updateClock = () => {
      const now = new Date();
      const yr = now.getUTCFullYear();
      const mo = pad(now.getUTCMonth() + 1);
      const da = pad(now.getUTCDate());
      const ho = pad(now.getUTCHours());
      const mi = pad(now.getUTCMinutes());
      const se = pad(now.getUTCSeconds());
      clockEl.textContent = `${yr}-${mo}-${da} ${ho}:${mi}:${se} UTC`;
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

  // 2. Clickable Table Rows (Row-Level Navigation for Properties & Inquiries)
  document.addEventListener("click", function (e) {
    const row = e.target.closest("tr.fp-clickable-row");
    if (!row) return;

    // If user clicked directly on an anchor, button, input, or select, let native event happen
    if (e.target.closest("a") || e.target.closest("button") || e.target.closest("input") || e.target.closest("select")) {
      return;
    }

    const href = row.getAttribute("data-href");
    if (href) {
      window.location.href = href;
    }
  });

  // 3. Tab Switching for Properties Panel (Moderation Queue vs All Properties)
  const tabButtons = document.querySelectorAll("[data-fp-tab-target]");
  tabButtons.forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      const targetId = btn.getAttribute("data-fp-tab-target");

      // Deactivate sibling tab buttons
      tabButtons.forEach(function (b) {
        b.classList.remove("active");
        b.style.borderBottom = "none";
        b.style.color = "var(--fp-text-muted)";
      });

      // Activate clicked tab button
      btn.classList.add("active");
      btn.style.borderBottom = "2px solid var(--fp-gold)";
      btn.style.color = "var(--fp-gold)";

      // Switch tab contents
      document.querySelectorAll(".fp-tab-pane").forEach(function (pane) {
        pane.style.display = "none";
      });
      const targetPane = document.getElementById(targetId);
      if (targetPane) {
        targetPane.style.display = "block";
      }
    });
  });

  // 4. Global Hotkey: Press '/' or 'Ctrl+K' to focus global search
  document.addEventListener("keydown", function (e) {
    if (
      (e.ctrlKey && e.key.toLowerCase() === "k") ||
      (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName))
    ) {
      e.preventDefault();
      const searchInput = document.querySelector('form.form-inline input[type="search"]') ||
                          document.querySelector('form input[type="search"]') ||
                          document.querySelector('input#searchbar');
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
    }
  });

  // 5. Confirm prompts for Bulk Approvals or Rejections
  const actionForm = document.querySelector("#changelist-form");
  if (actionForm) {
    actionForm.addEventListener("submit", function (e) {
      const actionSelect = document.querySelector('select[name="action"]');
      if (actionSelect && actionSelect.value) {
        const val = String(actionSelect.value);
        if (val.includes("reject") || val.includes("delete")) {
          if (!confirm("Are you sure you want to execute this administrative action on the selected records?")) {
            e.preventDefault();
          }
        }
      }
    });
  }
});
