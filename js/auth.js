/**
 * FoyedProperty - Enterprise Gmail OTP & JWT Authentication Engine
 * Implements strict Gmail ownership verification via 6-digit OTP, strong password rules,
 * JWT Access/Refresh token session management, and responsive modals/pages.
 */

const FoyedAuth = (function() {
  const BACKEND_BASE = (function() {
    if (typeof window !== "undefined" && window.location) {
      const port = window.location.port;
      const host = window.location.hostname;
      if (port === "8000" || host === "foyedproperty.com" || (!port && window.location.protocol.startsWith('http') && host !== "127.0.0.1" && host !== "localhost")) {
        return "";
      }
    }
    return "http://127.0.0.1:8000";
  })();

  const STORAGE_KEY = "fp_auth_user";
  const JWT_ACCESS_KEY = "fp_jwt_access";
  const JWT_REFRESH_KEY = "fp_jwt_refresh";
  const PENDING_EMAIL_KEY = "fp_pending_otp_email";

  let currentUser = null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) currentUser = JSON.parse(raw);
  } catch (e) {
    currentUser = null;
  }

  // Timer reference holders
  let otpExpiryInterval = null;
  let otpCooldownInterval = null;

  function getAccessToken() {
    return localStorage.getItem(JWT_ACCESS_KEY) || "";
  }

  function getRefreshToken() {
    return localStorage.getItem(JWT_REFRESH_KEY) || "";
  }

  function getAuthHeaders() {
    const headers = { "Content-Type": "application/json" };
    const token = getAccessToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    return headers;
  }

  function getCurrentUser() {
    return currentUser;
  }

  function setCurrentUser(user) {
    currentUser = user;
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(JWT_ACCESS_KEY);
      localStorage.removeItem(JWT_REFRESH_KEY);
      localStorage.removeItem(PENDING_EMAIL_KEY);
    }
    renderHeaderWidget();
    renderMobileDrawerWidget();
  }

  // Check live session with JWT Bearer header
  async function checkServerSession() {
    try {
      const token = getAccessToken();
      const headers = token ? { "Authorization": `Bearer ${token}` } : {};
      const res = await fetch(`${BACKEND_BASE}/api/auth/me/`, {
        headers,
        credentials: "include"
      }).catch(() => null);

      if (res && res.status === 200) {
        const data = await res.json();
        if (data.authenticated && data.user) {
          setCurrentUser(data.user);
        }
      } else if (res && res.status === 401 && getRefreshToken()) {
        // Attempt silent refresh
        await refreshAccessToken();
      }
    } catch (e) {
      // Retain offline cached user
    }
  }

  async function refreshAccessToken() {
    const refreshToken = getRefreshToken();
    if (!refreshToken) return false;
    try {
      const res = await fetch(`${BACKEND_BASE}/api/auth/refresh/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.access_token) {
          localStorage.setItem(JWT_ACCESS_KEY, data.access_token);
          return true;
        }
      }
    } catch (e) {}
    return false;
  }

  // ===========================================================================
  // API Calls
  // ===========================================================================

  async function registerUser(formData) {
    const res = await fetch(`${BACKEND_BASE}/api/auth/register/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(formData)
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Registration failed. Please check your inputs.");
    }
    localStorage.setItem(PENDING_EMAIL_KEY, formData.email);
    return data;
  }

  async function verifyEmailOTP({ email, otp }) {
    const res = await fetch(`${BACKEND_BASE}/api/auth/verify-email/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, otp })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Verification failed. Please check your 6-digit code.");
    }

    if (data.access_token) {
      localStorage.setItem(JWT_ACCESS_KEY, data.access_token);
    }
    if (data.refresh_token) {
      localStorage.setItem(JWT_REFRESH_KEY, data.refresh_token);
    }
    if (data.user) {
      setCurrentUser(data.user);
    }
    localStorage.removeItem(PENDING_EMAIL_KEY);
    return data;
  }

  async function resendOTP({ email }) {
    const res = await fetch(`${BACKEND_BASE}/api/auth/resend-otp/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || "Could not resend verification code.");
      err.cooldown_seconds = data.cooldown_seconds;
      throw err;
    }
    return data;
  }

  async function loginUser(credentials) {
    const res = await fetch(`${BACKEND_BASE}/api/auth/login/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(credentials)
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || "Invalid Gmail address or password.");
      err.requires_verification = data.requires_verification;
      err.email = data.email || credentials.email || credentials.username;
      throw err;
    }

    if (data.access_token) {
      localStorage.setItem(JWT_ACCESS_KEY, data.access_token);
    }
    if (data.refresh_token) {
      localStorage.setItem(JWT_REFRESH_KEY, data.refresh_token);
    }
    if (data.user) {
      setCurrentUser(data.user);
    }
    return data;
  }

  async function forgotPassword({ email }) {
    const res = await fetch(`${BACKEND_BASE}/api/auth/forgot-password/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Failed to process forgot password request.");
    }
    return data;
  }

  async function resetPassword({ token, new_password, confirm_password }) {
    const res = await fetch(`${BACKEND_BASE}/api/auth/reset-password/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, new_password, confirm_password })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Failed to reset password.");
    }
    return data;
  }

  async function logoutUser() {
    try {
      await fetch(`${BACKEND_BASE}/api/auth/logout/`, {
        method: "POST",
        headers: getAuthHeaders(),
        credentials: "include"
      });
    } catch (e) {}
    setCurrentUser(null);
    if (typeof showToast === "function") {
      showToast("Signed out safely. Have a wonderful day!", "info", 3000);
    }
    // Reload if on private / admin pages
    const path = window.location.pathname;
    if (path.includes("moderation") || path.includes("consultancy-admin") || path.includes("submit-property")) {
      setTimeout(() => window.location.href = "index.html", 500);
    }
  }

  // ===========================================================================
  // Header Widgets & Auth Status
  // ===========================================================================

  function renderHeaderWidget() {
    const headerActions = document.querySelector(".header-actions");
    if (!headerActions) return;

    const mobileBtn = headerActions.querySelector(".mobile-toggle-btn") || 
                      headerActions.querySelector(".mobile-menu-toggle") || 
                      headerActions.querySelector("#mobile-toggle");

    let container = document.getElementById("header-auth-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "header-auth-container";
      container.className = "header-auth-container";
      if (mobileBtn) {
        headerActions.insertBefore(container, mobileBtn);
      } else {
        headerActions.appendChild(container);
      }
    } else {
      if (mobileBtn && container.nextElementSibling !== mobileBtn) {
        headerActions.insertBefore(container, mobileBtn);
      }
    }

    if (!currentUser) {
      container.innerHTML = `
        <button class="header-auth-btn" onclick="FoyedAuth.openModal('login')" title="Sign In or Create an Account">
          <svg class="ti ti-user-circle" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="9"></circle>
            <circle cx="12" cy="10" r="3"></circle>
            <path d="M6.168 18.849a4 4 0 0 1 3.832 -2.849h4a4 4 0 0 1 3.834 2.855"></path>
          </svg>
          <span>Sign In / Join</span>
        </button>
      `;
    } else {
      const displayName = currentUser.username || "User";
      const initial = (displayName.charAt(0) || "U").toUpperCase();
      const role = currentUser.role || "buyer";
      const roleDisplay = currentUser.role_display || (role.toUpperCase());

      container.innerHTML = `
        <div class="user-dropdown-wrapper">
          <button class="header-user-profile-btn" onclick="FoyedAuth.toggleDropdown(event)" aria-expanded="false" title="Account Menu: ${displayName}">
            <div class="header-user-avatar">${initial}</div>
            <span class="header-user-name">${displayName}</span>
            <svg class="ti ti-chevron-down nav-arrow" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>

          <div class="user-dropdown-menu" id="header-user-dropdown">
            <div class="user-dropdown-header">
              <div class="user-dropdown-avatar-badge-row">
                <div class="user-dropdown-avatar">${initial}</div>
                <div class="user-dropdown-user-details">
                  <div class="user-dropdown-name">${currentUser.full_name || currentUser.username}</div>
                  <div class="user-dropdown-email">${currentUser.email}</div>
                </div>
              </div>
              <div class="user-dropdown-meta-row">
                <span class="header-user-role-badge ${role}">${roleDisplay}</span>
                ${currentUser.is_email_verified ? '<span class="user-dropdown-verified-chip">✓ Verified</span>' : ''}
              </div>
            </div>

            <a href="saved-items.html" class="user-dropdown-item">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
              <span>Saved Searches & Items</span>
            </a>

            ${(currentUser.role === 'admin' || currentUser.is_staff) ? `
              <a href="moderation.html" class="user-dropdown-item">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12l2 2l4 -4"></path><path d="M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3"></path></svg>
                <span>Listing Moderation</span>
              </a>
              <a href="consultancy-admin.html" class="user-dropdown-item">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="5" width="16" height="16" rx="2"></rect><line x1="16" y1="3" x2="16" y2="7"></line><line x1="8" y1="3" x2="8" y2="7"></line><line x1="4" y1="11" x2="20" y2="11"></line><path d="M9 16l2 2l4 -4"></path></svg>
                <span>Consultancy Scheduling</span>
              </a>
              <a href="/admin/" target="_blank" class="user-dropdown-item">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                <span>Django Admin ↗</span>
              </a>
            ` : ''}

            <button class="user-dropdown-item logout" onclick="FoyedAuth.logoutUser()">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      `;
    }
  }

  function renderMobileDrawerWidget() {
    const drawer = document.querySelector(".mobile-drawer");
    if (!drawer) return;

    let row = drawer.querySelector(".mobile-drawer-auth-row");
    if (!row) {
      row = document.createElement("div");
      row.className = "mobile-drawer-auth-row";
      const header = drawer.querySelector(".mobile-drawer-header");
      if (header && header.nextElementSibling) {
        drawer.insertBefore(row, header.nextElementSibling);
      } else {
        drawer.appendChild(row);
      }
    }

    if (!currentUser) {
      row.innerHTML = `
        <div style="display: flex; gap: 8px; width: 100%; margin-bottom: 12px;">
          <button class="btn btn-outline" style="flex: 1; justify-content: center;" onclick="FoyedAuth.openModal('login'); document.querySelector('.mobile-drawer').classList.remove('open');">
            Sign In
          </button>
          <button class="btn btn-gold" style="flex: 1; justify-content: center;" onclick="FoyedAuth.openModal('register'); document.querySelector('.mobile-drawer').classList.remove('open');">
            Register
          </button>
        </div>
      `;
    } else {
      row.innerHTML = `
        <div style="background: rgba(15,23,42,0.04); border-radius: 12px; padding: 12px; margin-bottom: 14px; border: 1px solid var(--slate-200);">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong>${currentUser.username}</strong>
            <span class="badge badge-sale">${currentUser.role_display || currentUser.role}</span>
          </div>
          <div style="font-size:0.75rem; color:#64748b; margin-top:2px;">${currentUser.email}</div>
          <button style="margin-top:8px; width:100%; border:none; background:none; color:var(--rose); font-size:0.8rem; font-weight:700; cursor:pointer; text-align:left; padding:0;" onclick="FoyedAuth.logoutUser()">
            ← Sign Out Safely
          </button>
        </div>
      `;
    }
  }

  function toggleDropdown(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const dropdown = document.getElementById("header-user-dropdown");
    const btn = document.querySelector(".header-user-profile-btn");
    if (!dropdown) return;
    const isNowActive = dropdown.classList.toggle("active");
    if (btn) btn.setAttribute("aria-expanded", isNowActive ? "true" : "false");
  }

  document.addEventListener("click", (e) => {
    const dropdown = document.getElementById("header-user-dropdown");
    const btn = document.querySelector(".header-user-profile-btn");
    if (dropdown && dropdown.classList.contains("active")) {
      if (!dropdown.contains(e.target) && !e.target.closest(".header-user-profile-btn")) {
        dropdown.classList.remove("active");
        if (btn) btn.setAttribute("aria-expanded", "false");
      }
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const dropdown = document.getElementById("header-user-dropdown");
      const btn = document.querySelector(".header-user-profile-btn");
      if (dropdown && dropdown.classList.contains("active")) {
        dropdown.classList.remove("active");
        if (btn) btn.setAttribute("aria-expanded", "false");
      }
    }
  });

  // ===========================================================================
  // Modal Management & Tab View Switcher
  // ===========================================================================

  function openModal(initialTab = "login", extraData = {}) {
    let modal = document.getElementById("foyed-auth-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "foyed-auth-modal";
      modal.className = "modal-overlay";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      document.body.appendChild(modal);
    }
    renderModalContent(initialTab, extraData);
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    const modal = document.getElementById("foyed-auth-modal");
    if (modal) {
      modal.classList.remove("active");
    }
    document.body.style.overflow = "";
    clearInterval(otpExpiryInterval);
    clearInterval(otpCooldownInterval);
  }

  // Password Strength Real-Time Validation
  function evaluatePasswordStrength(password) {
    return {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>\-_+=\[\]\\;`~]/.test(password)
    };
  }

  function renderModalContent(activeTab = "login", extraData = {}) {
    const modal = document.getElementById("foyed-auth-modal");
    if (!modal) return;

    modal.innerHTML = `
      <div class="modal-content auth-modal-card">
        <div class="auth-modal-header">
          <button class="auth-modal-close" onclick="FoyedAuth.closeModal()" title="Close dialog">✕</button>
          <div class="auth-modal-brand-row">
            <div class="auth-modal-logo">FP</div>
            <div class="auth-modal-title">Foyed<span>Property</span> Authentication</div>
          </div>
          <p class="auth-modal-subtitle">
            Secure client access with Gmail 2-Step verification & fiduciary title deed encryption.
          </p>
        </div>

        <div class="auth-modal-body">
          <!-- Alert Box -->
          <div id="auth-alert-box" style="display: none; padding: 12px; border-radius: 8px; font-size: 0.85rem; margin-bottom: 16px;"></div>

          <!-- TAB 1: LOGIN -->
          <div id="tab-auth-login" style="${activeTab === 'login' ? 'display: block;' : 'display: none;'}">
            <div class="auth-tab-bar">
              <button type="button" class="auth-tab-btn active" onclick="FoyedAuth.switchTab('login')">Sign In</button>
              <button type="button" class="auth-tab-btn" onclick="FoyedAuth.switchTab('register')">Create Account</button>
            </div>

            <form id="auth-login-form" onsubmit="FoyedAuth.handleLoginSubmit(event)">
              <div class="auth-form-group">
                <label for="login-email" class="auth-form-label">Gmail Address or Username <span class="req">*</span></label>
                <input type="text" id="login-email" class="auth-form-input inquiry-input" placeholder="e.g. name@gmail.com or username" required autocomplete="username" />
              </div>

              <div class="auth-form-group" style="margin-bottom: 14px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                  <label for="login-password" class="auth-form-label" style="margin-bottom:0;">Password <span class="req">*</span></label>
                  <a href="javascript:void(0)" onclick="FoyedAuth.switchTab('forgot_password')" style="font-size:0.75rem; color:#d97706; font-weight:700; text-decoration:underline;">Forgot Password?</a>
                </div>
                <div class="auth-password-wrapper">
                  <input type="password" id="login-password" class="auth-form-input inquiry-input" placeholder="••••••••" required autocomplete="current-password" />
                  <button type="button" class="auth-pwd-toggle-btn" onclick="FoyedAuth.togglePasswordVisibility('login-password', this)">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                  </button>
                </div>
              </div>

              <button type="submit" id="btn-submit-login" class="auth-submit-btn">
                <span>Sign In to Account</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
              </button>

              <div style="text-align: center; margin-top: 14px; font-size: 0.85rem; color: #64748b;">
                Don't have an account yet? 
                <a href="javascript:void(0)" onclick="FoyedAuth.switchTab('register')" style="color: #d97706; font-weight: 700; text-decoration: underline;">Register with Gmail</a>
              </div>
            </form>
          </div>

          <!-- TAB 2: REGISTER -->
          <div id="tab-auth-register" style="${activeTab === 'register' ? 'display: block;' : 'display: none;'}">
            <div class="auth-tab-bar">
              <button type="button" class="auth-tab-btn" onclick="FoyedAuth.switchTab('login')">Sign In</button>
              <button type="button" class="auth-tab-btn active" onclick="FoyedAuth.switchTab('register')">Create Account</button>
            </div>

            <form id="auth-register-form" onsubmit="FoyedAuth.handleRegisterSubmit(event)">
              <div class="auth-form-row-2col">
                <div class="auth-form-group">
                  <label for="reg-fullname" class="auth-form-label">Full Name <span class="req">*</span></label>
                  <input type="text" id="reg-fullname" class="auth-form-input inquiry-input" placeholder="Jonathan Drake" required autocomplete="name" />
                </div>
                <div class="auth-form-group">
                  <label for="reg-username" class="auth-form-label">Username <span class="req">*</span></label>
                  <input type="text" id="reg-username" class="auth-form-input inquiry-input" placeholder="jonathan_drake" required autocomplete="username" />
                </div>
              </div>

              <div class="auth-form-group">
                <label for="reg-email" class="auth-form-label">Gmail Address <span class="req">* (Must be @gmail.com)</span></label>
                <input type="email" id="reg-email" class="auth-form-input inquiry-input" placeholder="your.name@gmail.com" required autocomplete="email" pattern="^[a-zA-Z0-9._%+-]+@gmail\\.com$" title="Only Gmail addresses (@gmail.com) are accepted." />
                <div style="font-size:0.72rem; color:#64748b; margin-top:3px;">A 6-digit OTP code will be sent to verify ownership.</div>
              </div>

              <!-- Password + Confirm Password -->
              <div class="auth-form-row-2col">
                <div class="auth-form-group">
                  <label for="reg-password" class="auth-form-label">Password <span class="req">*</span></label>
                  <div class="auth-password-wrapper">
                    <input type="password" id="reg-password" class="auth-form-input inquiry-input" placeholder="••••••••" required autocomplete="new-password" oninput="FoyedAuth.onPasswordInput(this.value)" />
                    <button type="button" class="auth-pwd-toggle-btn" onclick="FoyedAuth.togglePasswordVisibility('reg-password', this)">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    </button>
                  </div>
                </div>

                <div class="auth-form-group">
                  <label for="reg-confirm-password" class="auth-form-label">Confirm Password <span class="req">*</span></label>
                  <div class="auth-password-wrapper">
                    <input type="password" id="reg-confirm-password" class="auth-form-input inquiry-input" placeholder="••••••••" required autocomplete="new-password" oninput="FoyedAuth.onConfirmPasswordInput(this.value)" />
                    <button type="button" class="auth-pwd-toggle-btn" onclick="FoyedAuth.togglePasswordVisibility('reg-confirm-password', this)">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Real-time Password Rules Checklist -->
              <div class="pwd-meter-wrap">
                <div class="pwd-meter-bar">
                  <div id="pwd-meter-fill" class="pwd-meter-fill"></div>
                </div>
                <div class="pwd-rules-grid">
                  <div id="rule-len" class="pwd-rule">8+ Characters</div>
                  <div id="rule-upper" class="pwd-rule">Uppercase (A-Z)</div>
                  <div id="rule-lower" class="pwd-rule">Lowercase (a-z)</div>
                  <div id="rule-num" class="pwd-rule">Number (0-9)</div>
                  <div id="rule-special" class="pwd-rule">Special (!@#$)</div>
                  <div id="rule-match" class="pwd-rule">Passwords Match</div>
                </div>
              </div>

              <button type="submit" id="btn-submit-reg" class="auth-submit-btn">
                <span>Verify Gmail & Register</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
              </button>

              <div style="text-align: center; margin-top: 14px; font-size: 0.85rem; color: #64748b;">
                Already have a verified account? 
                <a href="javascript:void(0)" onclick="FoyedAuth.switchTab('login')" style="color: #d97706; font-weight: 700; text-decoration: underline;">Sign In Here</a>
              </div>
            </form>
          </div>

          <!-- TAB 3: OTP VERIFICATION -->
          <div id="tab-auth-otp" style="${activeTab === 'verify_otp' ? 'display: block;' : 'display: none;'}">
            <div style="text-align:center; margin-bottom:20px;">
              <div style="width:54px; height:54px; line-height:50px; border-radius:50%; background:rgba(217,119,6,0.12); color:#d97706; display:inline-flex; align-items:center; justify-content:center; margin-bottom:10px;">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
              </div>
              <h3 style="margin:0 0 6px; font-size:1.3rem; color:var(--slate-900); font-weight:800;">Verify Your Gmail Address</h3>
              <p style="margin:0; font-size:0.88rem; color:#64748b;">
                We've sent a 6-digit verification code to<br>
                <strong id="otp-target-email" style="color:var(--slate-900); font-size:0.95rem;">${extraData.email || localStorage.getItem(PENDING_EMAIL_KEY) || ''}</strong>
              </p>
            </div>

            <form id="auth-otp-form" onsubmit="FoyedAuth.handleOTPSubmit(event)">
              <div class="otp-inputs-row">
                <input type="text" maxlength="1" class="otp-digit-input" data-index="0" autofocus inputmode="numeric" pattern="[0-9]*" />
                <input type="text" maxlength="1" class="otp-digit-input" data-index="1" inputmode="numeric" pattern="[0-9]*" />
                <input type="text" maxlength="1" class="otp-digit-input" data-index="2" inputmode="numeric" pattern="[0-9]*" />
                <input type="text" maxlength="1" class="otp-digit-input" data-index="3" inputmode="numeric" pattern="[0-9]*" />
                <input type="text" maxlength="1" class="otp-digit-input" data-index="4" inputmode="numeric" pattern="[0-9]*" />
                <input type="text" maxlength="1" class="otp-digit-input" data-index="5" inputmode="numeric" pattern="[0-9]*" />
              </div>

              <!-- Hidden input to hold the combined 6-digit OTP -->
              <input type="hidden" id="otp-full-code" />

              <div class="otp-meta-row">
                <div class="otp-timer-box">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                  <span>Code expires in: <strong id="otp-timer-text">05:00</strong></span>
                </div>

                <button type="button" id="btn-resend-otp" class="btn-resend-otp" onclick="FoyedAuth.handleResendOTP()" disabled>
                  Resend Code (<span id="resend-cooldown-text">60s</span>)
                </button>
              </div>

              <button type="submit" id="btn-submit-otp" class="auth-submit-btn">
                <span>Verify & Activate Account</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              </button>

              <div style="text-align: center; margin-top: 14px; font-size: 0.82rem; color: #64748b;">
                Entered the wrong email? 
                <a href="javascript:void(0)" onclick="FoyedAuth.switchTab('register')" style="color: #0284c7; font-weight: 700; text-decoration: underline;">Change Gmail Address</a>
              </div>
            </form>
          </div>

          <!-- TAB 4: FORGOT PASSWORD -->
          <div id="tab-auth-forgot" style="${activeTab === 'forgot_password' ? 'display: block;' : 'display: none;'}">
            <div style="text-align:center; margin-bottom:18px;">
              <h3 style="margin:0 0 6px; font-size:1.25rem; color:var(--slate-900); font-weight:800;">Reset Your Password</h3>
              <p style="margin:0; font-size:0.86rem; color:#64748b;">
                Enter your registered Gmail address. We will send a secure single-use link to reset your credentials.
              </p>
            </div>

            <form id="auth-forgot-form" onsubmit="FoyedAuth.handleForgotSubmit(event)">
              <div class="auth-form-group">
                <label for="forgot-email" class="auth-form-label">Gmail Address <span class="req">*</span></label>
                <input type="email" id="forgot-email" class="auth-form-input inquiry-input" placeholder="e.g. name@gmail.com" required autocomplete="email" />
              </div>

              <button type="submit" id="btn-submit-forgot" class="auth-submit-btn">
                <span>Send Password Reset Link</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
              </button>

              <div style="text-align: center; margin-top: 14px; font-size: 0.85rem; color: #64748b;">
                Remembered your password? 
                <a href="javascript:void(0)" onclick="FoyedAuth.switchTab('login')" style="color: #d97706; font-weight: 700; text-decoration: underline;">Back to Sign In</a>
              </div>
            </form>
          </div>

          <!-- TAB 5: RESET PASSWORD WITH TOKEN -->
          <div id="tab-auth-reset" style="${activeTab === 'reset_password' ? 'display: block;' : 'display: none;'}">
            <div style="text-align:center; margin-bottom:18px;">
              <h3 style="margin:0 0 6px; font-size:1.25rem; color:var(--slate-900); font-weight:800;">Choose New Password</h3>
              <p style="margin:0; font-size:0.86rem; color:#64748b;">
                Enter your reset token and your new strong password.
              </p>
            </div>

            <form id="auth-reset-form" onsubmit="FoyedAuth.handleResetSubmit(event)">
              <div class="auth-form-group">
                <label for="reset-token" class="auth-form-label">Reset Token <span class="req">*</span></label>
                <input type="text" id="reset-token" class="auth-form-input inquiry-input" placeholder="Paste token received in Gmail" value="${extraData.token || ''}" required />
              </div>

              <div class="auth-form-row-2col">
                <div class="auth-form-group">
                  <label for="reset-new-password" class="auth-form-label">New Password <span class="req">*</span></label>
                  <input type="password" id="reset-new-password" class="auth-form-input inquiry-input" placeholder="••••••••" required oninput="FoyedAuth.onResetPasswordInput(this.value)" />
                </div>
                <div class="auth-form-group">
                  <label for="reset-confirm-password" class="auth-form-label">Confirm Password <span class="req">*</span></label>
                  <input type="password" id="reset-confirm-password" class="auth-form-input inquiry-input" placeholder="••••••••" required oninput="FoyedAuth.onResetConfirmInput(this.value)" />
                </div>
              </div>

              <div class="pwd-meter-wrap">
                <div class="pwd-meter-bar">
                  <div id="reset-pwd-meter-fill" class="pwd-meter-fill"></div>
                </div>
              </div>

              <button type="submit" id="btn-submit-reset" class="auth-submit-btn">
                <span>Update Password</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              </button>

              <div style="text-align: center; margin-top: 14px; font-size: 0.85rem; color: #64748b;">
                <a href="javascript:void(0)" onclick="FoyedAuth.switchTab('login')" style="color: #d97706; font-weight: 700; text-decoration: underline;">Back to Sign In</a>
              </div>
            </form>
          </div>

        </div>
      </div>
    `;

    setupOTPDigitInputs();
    if (activeTab === "verify_otp") {
      startOTPTimers(300, 60);
    }
  }

  function switchTab(tab, extraData = {}) {
    const alertBox = document.getElementById("auth-alert-box");
    if (alertBox) alertBox.style.display = "none";

    const tabs = ["tab-auth-login", "tab-auth-register", "tab-auth-otp", "tab-auth-forgot", "tab-auth-reset"];
    tabs.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = "none";
    });

    const targetMap = {
      login: "tab-auth-login",
      register: "tab-auth-register",
      verify_otp: "tab-auth-otp",
      forgot_password: "tab-auth-forgot",
      reset_password: "tab-auth-reset"
    };

    const target = document.getElementById(targetMap[tab]);
    if (target) {
      target.style.display = "block";
    }

    if (tab === "verify_otp") {
      const email = extraData.email || localStorage.getItem(PENDING_EMAIL_KEY) || "";
      const emailDisplay = document.getElementById("otp-target-email");
      if (emailDisplay) emailDisplay.textContent = email;
      setupOTPDigitInputs();
      startOTPTimers(extraData.expires_in_seconds || 300, extraData.cooldown_seconds || 60);
    }
  }

  // ===========================================================================
  // OTP 6-Digit Keyboard & Paste Controls
  // ===========================================================================

  function setupOTPDigitInputs() {
    const inputs = document.querySelectorAll(".otp-digit-input");
    if (!inputs || inputs.length === 0) return;

    inputs.forEach((input, idx) => {
      input.value = "";
      input.classList.remove("filled");

      input.oninput = (e) => {
        const val = input.value.replace(/[^0-9]/g, "");
        input.value = val ? val[0] : "";
        if (input.value) {
          input.classList.add("filled");
          if (idx < inputs.length - 1) {
            inputs[idx + 1].focus();
          }
        } else {
          input.classList.remove("filled");
        }
        collectOTP();
      };

      input.onkeydown = (e) => {
        if (e.key === "Backspace" && !input.value && idx > 0) {
          inputs[idx - 1].focus();
        }
      };

      input.onpaste = (e) => {
        e.preventDefault();
        const pasteData = (e.clipboardData || window.clipboardData).getData("text").trim();
        const digits = pasteData.replace(/[^0-9]/g, "").slice(0, 6);
        digits.split("").forEach((d, i) => {
          if (inputs[i]) {
            inputs[i].value = d;
            inputs[i].classList.add("filled");
          }
        });
        if (digits.length < 6 && inputs[digits.length]) {
          inputs[digits.length].focus();
        } else if (inputs[5]) {
          inputs[5].focus();
        }
        collectOTP();
      };
    });

    setTimeout(() => {
      if (inputs[0]) inputs[0].focus();
    }, 100);
  }

  function collectOTP() {
    const inputs = document.querySelectorAll(".otp-digit-input");
    let full = "";
    inputs.forEach(i => full += i.value);
    const hidden = document.getElementById("otp-full-code");
    if (hidden) hidden.value = full;
    return full;
  }

  // OTP Countdown & Cooldown Timers
  function startOTPTimers(expirySeconds = 300, cooldownSeconds = 60) {
    clearInterval(otpExpiryInterval);
    clearInterval(otpCooldownInterval);

    // 1. Expiry Countdown (5 mins)
    let expLeft = expirySeconds;
    const timerText = document.getElementById("otp-timer-text");

    const updateExpDisplay = () => {
      const mins = Math.floor(expLeft / 60);
      const secs = expLeft % 60;
      if (timerText) {
        timerText.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      }
    };
    updateExpDisplay();

    otpExpiryInterval = setInterval(() => {
      expLeft--;
      if (expLeft <= 0) {
        clearInterval(otpExpiryInterval);
        if (timerText) timerText.textContent = "EXPIRED";
        showAlert("Your verification code has expired. Please request a new OTP.", true);
      } else {
        updateExpDisplay();
      }
    }, 1000);

    // 2. Cooldown Timer (60s)
    let cdLeft = cooldownSeconds;
    const resendBtn = document.getElementById("btn-resend-otp");
    const cdText = document.getElementById("resend-cooldown-text");

    if (resendBtn && cdText) {
      resendBtn.disabled = true;
      cdText.textContent = `${cdLeft}s`;

      otpCooldownInterval = setInterval(() => {
        cdLeft--;
        if (cdLeft <= 0) {
          clearInterval(otpCooldownInterval);
          resendBtn.disabled = false;
          resendBtn.textContent = "Resend Code";
        } else {
          cdText.textContent = `${cdLeft}s`;
        }
      }, 1000);
    }
  }

  // Real-Time Password Strength UI Callbacks
  function onPasswordInput(val) {
    const rules = evaluatePasswordStrength(val);
    const setRule = (id, valid) => {
      const el = document.getElementById(id);
      if (el) {
        if (valid) el.classList.add("valid");
        else el.classList.remove("valid");
      }
    };

    setRule("rule-len", rules.length);
    setRule("rule-upper", rules.uppercase);
    setRule("rule-lower", rules.lowercase);
    setRule("rule-num", rules.number);
    setRule("rule-special", rules.special);

    const confirmVal = document.getElementById("reg-confirm-password")?.value || "";
    setRule("rule-match", val && confirmVal && val === confirmVal);

    const score = Object.values(rules).filter(Boolean).length;
    const fill = document.getElementById("pwd-meter-fill");
    if (fill) {
      fill.style.width = `${(score / 5) * 100}%`;
      if (score <= 2) fill.style.backgroundColor = "#ef4444";
      else if (score <= 4) fill.style.backgroundColor = "#f59e0b";
      else fill.style.backgroundColor = "#10b981";
    }
  }

  function onConfirmPasswordInput(confirmVal) {
    const pwd = document.getElementById("reg-password")?.value || "";
    const el = document.getElementById("rule-match");
    if (el) {
      if (pwd && confirmVal && pwd === confirmVal) el.classList.add("valid");
      else el.classList.remove("valid");
    }
  }

  function onResetPasswordInput(val) {
    const rules = evaluatePasswordStrength(val);
    const score = Object.values(rules).filter(Boolean).length;
    const fill = document.getElementById("reset-pwd-meter-fill");
    if (fill) {
      fill.style.width = `${(score / 5) * 100}%`;
      fill.style.backgroundColor = score >= 5 ? "#10b981" : (score >= 3 ? "#f59e0b" : "#ef4444");
    }
  }

  function onResetConfirmInput(confirmVal) {
    // optional reset confirm visual
  }

  function togglePasswordVisibility(fieldId, btn) {
    const input = document.getElementById(fieldId);
    if (!input) return;
    if (input.type === "password") {
      input.type = "text";
      btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;
    } else {
      input.type = "password";
      btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
    }
  }

  function showAlert(msg, isError = true) {
    const alertBox = document.getElementById("auth-alert-box");
    if (!alertBox) return;
    if (msg === "Failed to fetch" || (typeof msg === "string" && msg.includes("Failed to fetch"))) {
      msg = "Cannot connect to the backend server. Please verify that the Django server is running on http://127.0.0.1:8000.";
    }
    alertBox.style.display = "block";
    alertBox.style.background = isError ? "#fef2f2" : "#f0fdf4";
    alertBox.style.color = isError ? "#991b1b" : "#166534";
    alertBox.style.border = `1px solid ${isError ? "#fecaca" : "#bbf7d0"}`;
    alertBox.innerHTML = `<strong>${isError ? 'Notice:' : 'Success:'}</strong> ${msg}`;
    alertBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // ===========================================================================
  // Form Submission Handlers
  // ===========================================================================

  async function handleRegisterSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById("btn-submit-reg");
    const originalText = btn ? btn.innerHTML : "";

    const fullName = document.getElementById("reg-fullname")?.value.trim() || "";
    const username = document.getElementById("reg-username")?.value.trim() || "";
    const email = document.getElementById("reg-email")?.value.trim().toLowerCase() || "";
    const password = document.getElementById("reg-password")?.value || "";
    const confirmPassword = document.getElementById("reg-confirm-password")?.value || "";

    // Client-side quick checks
    if (!email.endsWith("@gmail.com")) {
      showAlert("Only personal Gmail addresses (@gmail.com) are accepted for registration.");
      return;
    }

    if (password !== confirmPassword) {
      showAlert("Password and Confirm Password do not match.");
      return;
    }

    const rules = evaluatePasswordStrength(password);
    if (!Object.values(rules).every(Boolean)) {
      showAlert("Password must meet all 5 requirements (8+ chars, uppercase, lowercase, number, special char).");
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span>Sending Verification Code...</span>`;
    }

    try {
      const res = await registerUser({
        full_name: fullName,
        username,
        email,
        password,
        confirm_password: confirmPassword,
        role: "buyer"
      });

      showAlert(`A 6-digit verification code has been sent to ${email}.`, false);
      switchTab("verify_otp", { email, expires_in_seconds: res.expires_in_seconds || 300, cooldown_seconds: 60 });
    } catch (err) {
      showAlert(err.message || "Registration failed. Please check your details.");
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
    }
  }

  async function handleOTPSubmit(e) {
    e.preventDefault();
    const otp = collectOTP();
    const email = document.getElementById("otp-target-email")?.textContent.trim() || localStorage.getItem(PENDING_EMAIL_KEY);

    if (!otp || otp.length !== 6) {
      showAlert("Please enter the complete 6-digit verification code.");
      return;
    }

    const btn = document.getElementById("btn-submit-otp");
    const originalText = btn ? btn.innerHTML : "";
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span>Verifying Code...</span>`;
    }

    try {
      const res = await verifyEmailOTP({ email, otp });
      closeModal();
      if (typeof showToast === "function") {
        showToast(res.message || "Your email has been successfully verified. Your account is now active.", "success", 6000);
      }
    } catch (err) {
      showAlert(err.message || "Invalid or expired verification code.");
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
    }
  }

  async function handleResendOTP() {
    const email = document.getElementById("otp-target-email")?.textContent.trim() || localStorage.getItem(PENDING_EMAIL_KEY);
    if (!email) {
      showAlert("Gmail address is missing. Please re-register.");
      return;
    }

    const btn = document.getElementById("btn-resend-otp");
    if (btn) btn.disabled = true;

    try {
      const res = await resendOTP({ email });
      showAlert(res.message || "New 6-digit code sent to your Gmail.", false);
      setupOTPDigitInputs();
      startOTPTimers(res.expires_in_seconds || 300, res.cooldown_seconds || 60);
    } catch (err) {
      showAlert(err.message || "Could not resend OTP. Please wait before retrying.");
      if (err.cooldown_seconds) {
        startOTPTimers(300, err.cooldown_seconds);
      }
    }
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById("btn-submit-login");
    const originalText = btn ? btn.innerHTML : "";

    const email = document.getElementById("login-email")?.value.trim() || "";
    const password = document.getElementById("login-password")?.value || "";

    if (!email || !password) {
      showAlert("Please enter your Gmail address/username and password.");
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span>Signing In...</span>`;
    }

    try {
      const res = await loginUser({ email, password });
      closeModal();
      const displayName = res.user?.full_name || res.user?.username || "Client";
      if (typeof showToast === "function") {
        showToast(`Welcome back, <strong>${displayName}</strong>! Signed in successfully.`, "success", 4000);
      }
    } catch (err) {
      if (err.requires_verification) {
        showAlert(err.message || "Please verify your email address to activate your account.");
        switchTab("verify_otp", { email: err.email || email, expires_in_seconds: 300, cooldown_seconds: 60 });
      } else {
        showAlert(err.message || "Invalid Gmail address or password.");
      }
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
    }
  }

  async function handleForgotSubmit(e) {
    e.preventDefault();
    const email = document.getElementById("forgot-email")?.value.trim().toLowerCase() || "";
    if (!email) {
      showAlert("Please enter your Gmail address.");
      return;
    }

    const btn = document.getElementById("btn-submit-forgot");
    const originalText = btn ? btn.innerHTML : "";
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span>Sending Reset Link...</span>`;
    }

    try {
      const res = await forgotPassword({ email });
      showAlert(res.message, false);
      const form = document.getElementById("auth-forgot-form");
      if (form) form.reset();
    } catch (err) {
      showAlert(err.message || "Failed to process request.");
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
    }
  }

  async function handleResetSubmit(e) {
    e.preventDefault();
    const token = document.getElementById("reset-token")?.value.trim() || "";
    const new_password = document.getElementById("reset-new-password")?.value || "";
    const confirm_password = document.getElementById("reset-confirm-password")?.value || "";

    if (!token || !new_password) {
      showAlert("Please enter the reset token and your new password.");
      return;
    }

    const btn = document.getElementById("btn-submit-reset");
    const originalText = btn ? btn.innerHTML : "";
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span>Updating Password...</span>`;
    }

    try {
      const res = await resetPassword({ token, new_password, confirm_password });
      showAlert(res.message, false);
      setTimeout(() => {
        switchTab("login");
      }, 1500);
    } catch (err) {
      showAlert(err.message || "Failed to reset password.");
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
    }
  }

  // Initialize on DOM Ready
  document.addEventListener("DOMContentLoaded", () => {
    renderHeaderWidget();
    renderMobileDrawerWidget();
    checkServerSession();

    // Check if URL has token query param for password reset
    if (typeof window !== "undefined" && window.location) {
      const params = new URLSearchParams(window.location.search);
      const resetToken = params.get("token");
      if (resetToken && window.location.pathname.includes("reset-password")) {
        // Will be picked up by standalone reset page or modal
      }
    }
  });

  return {
    getCurrentUser,
    setCurrentUser,
    getAccessToken,
    getAuthHeaders,
    registerUser,
    verifyEmailOTP,
    resendOTP,
    loginUser,
    forgotPassword,
    resetPassword,
    logoutUser,
    openModal,
    closeModal,
    switchTab,
    togglePasswordVisibility,
    toggleDropdown,
    onPasswordInput,
    onConfirmPasswordInput,
    onResetPasswordInput,
    onResetConfirmInput,
    handleRegisterSubmit,
    handleOTPSubmit,
    handleResendOTP,
    handleLoginSubmit,
    handleForgotSubmit,
    handleResetSubmit
  };
})();

window.FoyedAuth = FoyedAuth;
