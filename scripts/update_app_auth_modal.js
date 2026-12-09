const fs = require('fs');

let appHtml = fs.readFileSync('app.html', 'utf8');

// Update the inline quickLogin and handleLogin script in app.html
const oldInlineScript = `    window.quickLogin = function(role) {
      try {
        var ashData = (typeof ASH !== 'undefined' ? ASH : window.ASH) || {};
        var users = ashData.users || {};
        var user = users[role];
        if (!user && (role === 'sanjay' || role === 'naidu')) {
          user = users.sanjay || users.naidu;
        }
        if (!user && role === 'farmer') user = users.farmer;
        if (!user) {
          user = {
            id: 'F-20240002',
            username: 'sanjay',
            name: 'NAIDU SANJAY KSHATRIYA',
            role: 'farmer',
            email: 'pesikamkalyan44@gmail.com',
            state: 'Andhra Pradesh',
            district: 'Tirupati',
            farmName: 'Kshatriya Precision Organic Estate',
            certCount: 22,
            totalSales: 540000,
            rating: 4.95
          };
        }

        try { localStorage.setItem('ash_user', JSON.stringify(user)); } catch(_) {}
        try { if (typeof Session !== 'undefined') Session.set('user', user); } catch(_) {}
        window.currentUser = user;
        if (typeof currentUser !== 'undefined') currentUser = user;

        var overlay = document.getElementById('appAuthOverlay');
        if (overlay) overlay.style.display = 'none';
        var loading = document.getElementById('appLoading');
        if (loading) loading.style.display = 'none';
        var shell = document.getElementById('appShell');
        if (shell) shell.style.display = 'flex';

        if (typeof showToast === 'function') {
          showToast('Welcome, ' + user.name + '! 🌾', 'success', 2000);
        }

        if (typeof bootApp === 'function') {
          bootApp();
        } else {
          if (typeof renderSidebar === 'function') renderSidebar();
          if (typeof renderTopbar === 'function') renderTopbar();
          if (typeof navigateTo === 'function') navigateTo('dashboard');
        }
      } catch (err) {
        console.error('Instant quickLogin error:', err);
        var ov = document.getElementById('appAuthOverlay');
        if (ov) ov.style.display = 'none';
        var sh = document.getElementById('appShell');
        if (sh) sh.style.display = 'flex';
      }
    };

    window.handleLogin = function() {
      var inputEl = document.getElementById('loginEmail') || document.getElementById('loginUsername');
      var rawInput = (inputEl ? inputEl.value : '').trim().toLowerCase();
      var ashData = (typeof ASH !== 'undefined' ? ASH : window.ASH) || {};
      var users = ashData.users || {};
      var user = null;

      if (rawInput) {
        for (var k of Object.keys(users)) {
          var u = users[k];
          if (k === rawInput || (u.username && u.username.toLowerCase() === rawInput) || (u.email && u.email.toLowerCase() === rawInput)) {
            user = u;
            break;
          }
        }
      }
      if (!user) user = users.sanjay || users.farmer;
      window.quickLogin(user ? user.username : 'sanjay');
    };`;

const newInlineScript = `    window.quickLogin = function(roleOrUser) {
      try {
        var ashData = (typeof ASH !== 'undefined' ? ASH : window.ASH) || {};
        var users = Object.assign({}, ashData.users || {});
        
        // Merge registered custom users from localStorage
        try {
          var customUsers = JSON.parse(localStorage.getItem('ash_custom_users') || '{}');
          Object.assign(users, customUsers);
        } catch(e) {}

        var user = null;
        if (typeof roleOrUser === 'object' && roleOrUser !== null) {
          user = roleOrUser;
        } else if (typeof roleOrUser === 'string') {
          var roleKey = roleOrUser.toLowerCase().trim();
          user = users[roleKey];
          if (!user && (roleKey === 'sanjay' || roleKey === 'naidu')) user = users.sanjay || users.naidu;
          if (!user && roleKey === 'farmer') user = users.farmer;
          if (!user) {
            for (var k of Object.keys(users)) {
              var u = users[k];
              if ((u.username && u.username.toLowerCase() === roleKey) || (u.email && u.email.toLowerCase() === roleKey)) {
                user = u;
                break;
              }
            }
          }
        }

        if (!user) {
          user = users.sanjay || {
            id: 'F-20240002',
            username: 'sanjay',
            name: 'NAIDU SANJAY KSHATRIYA',
            role: 'farmer',
            email: 'pesikamkalyan44@gmail.com',
            state: 'Andhra Pradesh',
            district: 'Tirupati',
            farmName: 'Kshatriya Precision Organic Estate',
            certCount: 22,
            totalSales: 540000,
            rating: 4.95
          };
        }

        try { localStorage.setItem('ash_user', JSON.stringify(user)); } catch(_) {}
        try { if (typeof Session !== 'undefined') Session.set('user', user); } catch(_) {}
        window.currentUser = user;
        if (typeof currentUser !== 'undefined') currentUser = user;

        var overlay = document.getElementById('appAuthOverlay');
        if (overlay) overlay.style.display = 'none';
        var loading = document.getElementById('appLoading');
        if (loading) loading.style.display = 'none';
        var shell = document.getElementById('appShell');
        if (shell) shell.style.display = 'flex';

        if (typeof showToast === 'function') {
          showToast('Welcome, ' + user.name + '! (' + (user.role || 'farmer').toUpperCase() + ') 🌾', 'success', 2500);
        }

        if (typeof bootApp === 'function') {
          bootApp();
        } else {
          if (typeof renderSidebar === 'function') renderSidebar();
          if (typeof renderTopbar === 'function') renderTopbar();
          var dest = (user.role === 'buyer') ? 'marketplace' : (user.role === 'admin' ? 'analytics' : 'dashboard');
          if (typeof navigateTo === 'function') navigateTo(dest);
        }
      } catch (err) {
        console.error('Instant quickLogin error:', err);
        var ov = document.getElementById('appAuthOverlay');
        if (ov) ov.style.display = 'none';
        var sh = document.getElementById('appShell');
        if (sh) sh.style.display = 'flex';
      }
    };

    window.handleLogin = function() {
      var inputEl = document.getElementById('loginEmail') || document.getElementById('loginUsername');
      var rawInput = (inputEl ? inputEl.value : '').trim().toLowerCase();
      var passEl = document.getElementById('loginPassword');
      var rawPass = (passEl ? passEl.value : '').trim();
      var ashData = (typeof ASH !== 'undefined' ? ASH : window.ASH) || {};
      var users = Object.assign({}, ashData.users || {});

      try {
        var customUsers = JSON.parse(localStorage.getItem('ash_custom_users') || '{}');
        Object.assign(users, customUsers);
      } catch(e) {}

      var user = null;
      if (rawInput) {
        for (var k of Object.keys(users)) {
          var u = users[k];
          if (k === rawInput || (u.username && u.username.toLowerCase() === rawInput) || (u.email && u.email.toLowerCase() === rawInput)) {
            user = u;
            break;
          }
        }
      }
      if (!user) user = users.sanjay || users.farmer;
      window.quickLogin(user);
    };`;

if (appHtml.includes(oldInlineScript)) {
  appHtml = appHtml.replace(oldInlineScript, newInlineScript);
  console.log('✅ Updated inline auth scripts in app.html!');
}

// Now replace the whole appAuthOverlay block with Login + Register tabs & role forms
const overlayStartStr = '<!-- ░░ APP USERNAME / LOGIN INTERFACE ░░ -->';
const overlayEndStr = '<!-- ░░ APP SHELL ░░ -->';

const startPos = appHtml.indexOf(overlayStartStr);
const endPos = appHtml.indexOf(overlayEndStr, startPos);

const newOverlayHtml = `<!-- ░░ APP USERNAME / LOGIN & REGISTER INTERFACE ░░ -->
  <div id="appAuthOverlay" style="display:none;position:fixed;inset:0;z-index:9998;background:rgba(5, 5, 8, 0.96);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);align-items:center;justify-content:center;padding:16px;overflow-y:auto">
    <div class="auth-panel" style="width:100%;max-width:480px;border-radius:24px;background:rgba(12, 12, 18, 0.98);border:1.5px solid rgba(239, 68, 68, 0.3);box-shadow:0 30px 80px rgba(0,0,0,0.85),0 0 30px rgba(239,68,68,0.15);padding:28px;position:relative">
      
      <!-- Top Bar: Logo & Language -->
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px">
        <div class="auth-logo" style="display:flex;align-items:center;gap:10px">
          <div style="width:34px;height:34px;display:flex;align-items:center;justify-content:center">
            <img src="img/agri-logo.svg" alt="AGRI SMART HUB" style="width:32px;height:32px;filter:drop-shadow(0 0 8px rgba(239,68,68,0.7))" />
          </div>
          <span class="auth-logo-text" style="font-size:1.05rem;font-weight:900;letter-spacing:-0.01em;background:linear-gradient(135deg,#ffffff,#fecaca,#ef4444);-webkit-background-clip:text;-webkit-text-fill-color:transparent">AGRI SMART HUB 🇮🇳</span>
        </div>
        <select id="appLoginLangSelect" onchange="changeLanguage(this.value)" style="padding:5px 10px;border-radius:8px;background:#050508;border:1px solid rgba(239,68,68,0.3);color:rgba(254, 202, 202,0.9);font-size:0.72rem;cursor:pointer;font-family:'Outfit',sans-serif">
          <option value="en">🌐 English</option>
          <option value="hi">हिन्दी (Hindi)</option>
          <option value="te">తెలుగు (Telugu)</option>
          <option value="ta">தமிழ் (Tamil)</option>
          <option value="mr">मराठी (Marathi)</option>
          <option value="kn">ಕನ್ನಡ (Kannada)</option>
        </select>
      </div>

      <!-- Auth Switcher Tabs (Sign In vs Register) -->
      <div class="auth-mode-tabs" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;background:rgba(0,0,0,0.5);padding:4px;border-radius:12px;margin-bottom:20px;border:1px solid rgba(239,68,68,0.2)">
        <button id="authTabLogin" onclick="switchAuthMode('login')" style="padding:10px;border-radius:8px;border:none;background:linear-gradient(135deg,#ef4444,#b91c1c);color:#ffffff;font-weight:800;font-size:0.85rem;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;font-family:'Outfit',sans-serif;transition:all .15s">
          <span>🔑</span> Sign In
        </button>
        <button id="authTabRegister" onclick="switchAuthMode('register')" style="padding:10px;border-radius:8px;border:none;background:transparent;color:rgba(254,202,202,0.7);font-weight:700;font-size:0.85rem;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;font-family:'Outfit',sans-serif;transition:all .15s">
          <span>📝</span> Register Account
        </button>
      </div>

      <!-- ══════════════════════════════════════════════════════
           PANEL 1: SIGN IN VIEW
      ══════════════════════════════════════════════════════ -->
      <div id="authSignInView">
        <h2 class="auth-title" style="font-size:1.35rem;font-weight:900;text-align:center;margin-bottom:4px;color:#ffffff">Welcome Back</h2>
        <p class="auth-sub" style="font-size:0.8rem;color:rgba(254, 202, 202,0.65);text-align:center;margin-bottom:20px">Sign in with your username or registered email</p>

        <!-- Username or Email Field -->
        <div class="form-group" style="margin-bottom:14px">
          <label class="form-label" for="loginEmail" style="display:block;font-size:0.75rem;font-weight:700;color:rgba(254, 202, 202,0.8);margin-bottom:6px">Username or Email Address</label>
          <div class="form-input-wrap" style="position:relative">
            <span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:0.95rem">👤</span>
            <input class="form-input" type="text" id="loginEmail" placeholder="Username or email (e.g. sanjay, ramu, admin)" autocomplete="username email" style="width:100%;padding:11px 14px 11px 38px;border-radius:10px;background:#050508;border:1px solid rgba(239,68,68,0.3);color:#ffffff;font-size:0.88rem;outline:none;font-family:'Outfit',sans-serif" />
          </div>
        </div>

        <!-- Password Field -->
        <div class="form-group" style="margin-bottom:14px">
          <label class="form-label" for="loginPassword" style="display:block;font-size:0.75rem;font-weight:700;color:rgba(254, 202, 202,0.8);margin-bottom:6px">Password</label>
          <div class="form-input-wrap" style="position:relative">
            <span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:0.95rem">🔒</span>
            <input class="form-input" type="password" id="loginPassword" placeholder="••••••••" autocomplete="current-password" onkeydown="if(event.key==='Enter')handleLogin()" style="width:100%;padding:11px 38px 11px 38px;border-radius:10px;background:#050508;border:1px solid rgba(239,68,68,0.3);color:#ffffff;font-size:0.88rem;outline:none;font-family:'Outfit',sans-serif" />
            <button class="pw-toggle" onclick="togglePw('loginPassword')" type="button" aria-label="Toggle password" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);background:none;border:none;color:rgba(254, 202, 202,0.6);cursor:pointer">👁</button>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;font-size:0.78rem">
          <label style="display:flex;align-items:center;gap:6px;color:rgba(254, 202, 202,0.7);cursor:pointer">
            <input type="checkbox" style="accent-color:#ef4444" id="rememberMe" checked /> <span>Remember Me</span>
          </label>
          <a href="#" onclick="showForgot()" style="color:#f87171;text-decoration:none">Forgot password?</a>
        </div>

        <!-- Sign In Button -->
        <button class="btn-auth-submit" onclick="handleLogin()" id="loginSubmitBtn" style="width:100%;padding:12px;border:none;border-radius:10px;background:linear-gradient(135deg,#ef4444,#b91c1c);color:#fff;font-weight:800;font-size:.9rem;cursor:pointer;box-shadow:0 0 20px rgba(239,68,68,0.4);font-family:'Outfit',sans-serif">
          <span id="loginBtnText">Sign In 🔑</span>
          <span id="loginSpinner" class="spinner" style="display:none"></span>
        </button>

        <!-- Google Sign In -->
        <div class="auth-divider" style="display:flex;align-items:center;margin:16px 0;gap:8px">
          <div style="flex:1;height:1px;background:rgba(239,68,68,0.15)"></div>
          <span style="font-size:0.75rem;color:rgba(254, 202, 202,0.5)">or sign in with Google</span>
          <div style="flex:1;height:1px;background:rgba(239,68,68,0.15)"></div>
        </div>

        <button class="social-btn" onclick="handleGoogleLogin()" style="width:100%;padding:10px;border-radius:10px;border:1px solid rgba(239,68,68,0.25);background:rgba(239,68,68,0.08);color:#ffffff;display:flex;align-items:center;justify-content:center;gap:8px;font-weight:700;font-size:.82rem;cursor:pointer;font-family:'Outfit',sans-serif">
          <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.36-8.16 2.36-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
          <span>Continue with Google</span>
        </button>

        <!-- 1-Click Role Accounts -->
        <div class="auth-divider" style="display:flex;align-items:center;margin:16px 0 10px;gap:8px">
          <div style="flex:1;height:1px;background:rgba(239,68,68,0.15)"></div>
          <span style="font-size:0.75rem;color:rgba(254, 202, 202,0.5)">or 1-click test roles</span>
          <div style="flex:1;height:1px;background:rgba(239,68,68,0.15)"></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <button type="button" onclick="quickLogin('farmer')" style="padding:8px;background:rgba(239, 68, 68,0.12);border:1px solid rgba(239,68,68,0.3);color:#f87171;font-weight:700;border-radius:8px;cursor:pointer;font-size:0.74rem">
            🧑‍🌾 Ramu (Farmer)
          </button>
          <button type="button" onclick="quickLogin('sanjay')" style="padding:8px;background:rgba(239, 68, 68,0.22);border:1px solid rgba(239,68,68,0.45);color:#fca5a5;font-weight:800;border-radius:8px;cursor:pointer;font-size:0.74rem">
            🌾 Sanjay (Farmer)
          </button>
          <button type="button" onclick="quickLogin('buyer')" style="padding:8px;background:rgba(239, 68, 68,0.12);border:1px solid rgba(239,68,68,0.3);color:#f87171;font-weight:700;border-radius:8px;cursor:pointer;font-size:0.74rem">
            🛒 Priya (Buyer)
          </button>
          <button type="button" onclick="quickLogin('expert')" style="padding:8px;background:rgba(37,99,235,0.15);border:1px solid rgba(37,99,235,0.35);color:#60a5fa;font-weight:700;border-radius:8px;cursor:pointer;font-size:0.74rem">
            🔬 Dr. Patel (Expert)
          </button>
          <button type="button" onclick="quickLogin('admin')" style="grid-column:1 / -1;padding:8px;background:rgba(124,58,237,0.15);border:1px solid rgba(124,58,237,0.35);color:#c4b5fd;font-weight:700;border-radius:8px;cursor:pointer;font-size:0.74rem">
            🧑‍💼 Admin User (Full Access)
          </button>
        </div>

        <!-- Switch to Register Link -->
        <p style="text-align:center;font-size:0.8rem;color:rgba(254, 202, 202,0.65);margin-top:16px;margin-bottom:0">
          New to AGRI SMART HUB? <a href="#" onclick="switchAuthMode('register')" style="color:#f87171;font-weight:700;text-decoration:none">Register as Farmer, Buyer or Admin →</a>
        </p>
      </div>

      <!-- ══════════════════════════════════════════════════════
           PANEL 2: REGISTER VIEW (Farmer, Buyer, Admin)
      ══════════════════════════════════════════════════════ -->
      <div id="authRegisterView" style="display:none">
        <h2 style="font-size:1.3rem;font-weight:900;text-align:center;margin-bottom:4px;color:#ffffff">Create Account</h2>
        <p style="font-size:0.78rem;color:rgba(254, 202, 202,0.65);text-align:center;margin-bottom:16px">Choose your role and register your details</p>

        <!-- Role Selector Chips -->
        <div style="margin-bottom:16px">
          <label style="display:block;font-size:0.72rem;font-weight:700;color:rgba(254,202,202,0.7);text-transform:uppercase;margin-bottom:6px">Select Account Type:</label>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px">
            <button type="button" class="reg-role-btn active" data-role="farmer" onclick="selectRegRole('farmer')" style="padding:8px;border-radius:8px;border:1px solid #ef4444;background:linear-gradient(135deg,#ef4444,#b91c1c);color:#ffffff;font-size:0.75rem;font-weight:800;cursor:pointer;font-family:'Outfit',sans-serif">
              🧑‍🌾 Farmer
            </button>
            <button type="button" class="reg-role-btn" data-role="buyer" onclick="selectRegRole('buyer')" style="padding:8px;border-radius:8px;border:1px solid rgba(239,68,68,0.2);background:rgba(0,0,0,0.35);color:rgba(254,202,202,0.7);font-size:0.75rem;font-weight:700;cursor:pointer;font-family:'Outfit',sans-serif">
              🛒 Buyer
            </button>
            <button type="button" class="reg-role-btn" data-role="admin" onclick="selectRegRole('admin')" style="padding:8px;border-radius:8px;border:1px solid rgba(239,68,68,0.2);background:rgba(0,0,0,0.35);color:rgba(254,202,202,0.7);font-size:0.75rem;font-weight:700;cursor:pointer;font-family:'Outfit',sans-serif">
              🧑‍💼 Admin
            </button>
          </div>
        </div>

        <!-- Universal Fields -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">
          <div>
            <label style="display:block;font-size:0.72rem;font-weight:700;color:rgba(254,202,202,0.7);margin-bottom:4px">Full Name *</label>
            <input type="text" id="regFullName" placeholder="e.g. Sanjay Naidu" style="width:100%;padding:9px 12px;border-radius:8px;background:#050508;border:1px solid rgba(239,68,68,0.25);color:#fff;font-size:0.82rem;outline:none;font-family:'Outfit',sans-serif" />
          </div>
          <div>
            <label style="display:block;font-size:0.72rem;font-weight:700;color:rgba(254,202,202,0.7);margin-bottom:4px">Choose Username *</label>
            <input type="text" id="regUsername" placeholder="e.g. sanjay, naidu_07" style="width:100%;padding:9px 12px;border-radius:8px;background:#050508;border:1px solid rgba(239,68,68,0.25);color:#fff;font-size:0.82rem;outline:none;font-family:'Outfit',sans-serif" />
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">
          <div>
            <label style="display:block;font-size:0.72rem;font-weight:700;color:rgba(254,202,202,0.7);margin-bottom:4px">Email Address *</label>
            <input type="email" id="regEmail" placeholder="sanjay@farmer.com" style="width:100%;padding:9px 12px;border-radius:8px;background:#050508;border:1px solid rgba(239,68,68,0.25);color:#fff;font-size:0.82rem;outline:none;font-family:'Outfit',sans-serif" />
          </div>
          <div>
            <label style="display:block;font-size:0.72rem;font-weight:700;color:rgba(254,202,202,0.7);margin-bottom:4px">Mobile Number *</label>
            <input type="tel" id="regMobile" placeholder="94401 12233" style="width:100%;padding:9px 12px;border-radius:8px;background:#050508;border:1px solid rgba(239,68,68,0.25);color:#fff;font-size:0.82rem;outline:none;font-family:'Outfit',sans-serif" />
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">
          <div>
            <label style="display:block;font-size:0.72rem;font-weight:700;color:rgba(254,202,202,0.7);margin-bottom:4px">Password *</label>
            <input type="password" id="regPassword" placeholder="••••••••" style="width:100%;padding:9px 12px;border-radius:8px;background:#050508;border:1px solid rgba(239,68,68,0.25);color:#fff;font-size:0.82rem;outline:none;font-family:'Outfit',sans-serif" />
          </div>
          <div>
            <label style="display:block;font-size:0.72rem;font-weight:700;color:rgba(254,202,202,0.7);margin-bottom:4px">Confirm Password *</label>
            <input type="password" id="regConfirmPassword" placeholder="••••••••" style="width:100%;padding:9px 12px;border-radius:8px;background:#050508;border:1px solid rgba(239,68,68,0.25);color:#fff;font-size:0.82rem;outline:none;font-family:'Outfit',sans-serif" />
          </div>
        </div>

        <!-- ── Dynamic Role-Specific Fields ── -->
        <!-- Farmer Fields -->
        <div id="roleFarmerFields" style="background:rgba(0,0,0,0.3);padding:10px;border-radius:10px;border:1px solid rgba(239,68,68,0.18);margin-bottom:12px">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
            <div>
              <label style="display:block;font-size:0.68rem;color:#9ca3af;font-weight:700;margin-bottom:3px">Farm / Estate Name</label>
              <input type="text" id="regFarmName" placeholder="Kshatriya Organic Farm" style="width:100%;padding:7px 10px;border-radius:6px;background:#050508;border:1px solid rgba(239,68,68,0.2);color:#fff;font-size:0.78rem;outline:none" />
            </div>
            <div>
              <label style="display:block;font-size:0.68rem;color:#9ca3af;font-weight:700;margin-bottom:3px">Land Size</label>
              <input type="text" id="regLandSize" placeholder="15.0 Acres" style="width:100%;padding:7px 10px;border-radius:6px;background:#050508;border:1px solid rgba(239,68,68,0.2);color:#fff;font-size:0.78rem;outline:none" />
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <div>
              <label style="display:block;font-size:0.68rem;color:#9ca3af;font-weight:700;margin-bottom:3px">State & District</label>
              <input type="text" id="regState" placeholder="Andhra Pradesh, Tirupati" style="width:100%;padding:7px 10px;border-radius:6px;background:#050508;border:1px solid rgba(239,68,68,0.2);color:#fff;font-size:0.78rem;outline:none" />
            </div>
            <div>
              <label style="display:block;font-size:0.68rem;color:#9ca3af;font-weight:700;margin-bottom:3px">Primary Crop</label>
              <input type="text" id="regPrimaryCrop" placeholder="Turmeric / Basmati Paddy" style="width:100%;padding:7px 10px;border-radius:6px;background:#050508;border:1px solid rgba(239,68,68,0.2);color:#fff;font-size:0.78rem;outline:none" />
            </div>
          </div>
        </div>

        <!-- Buyer Fields -->
        <div id="roleBuyerFields" style="display:none;background:rgba(0,0,0,0.3);padding:10px;border-radius:10px;border:1px solid rgba(56,189,248,0.25);margin-bottom:12px">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
            <div>
              <label style="display:block;font-size:0.68rem;color:#9ca3af;font-weight:700;margin-bottom:3px">Company / Trading Firm</label>
              <input type="text" id="regBuyerCompany" placeholder="Vashi APMC Wholesale Corp" style="width:100%;padding:7px 10px;border-radius:6px;background:#050508;border:1px solid rgba(56,189,248,0.3);color:#fff;font-size:0.78rem;outline:none" />
            </div>
            <div>
              <label style="display:block;font-size:0.68rem;color:#9ca3af;font-weight:700;margin-bottom:3px">State & City</label>
              <input type="text" id="regBuyerState" placeholder="Maharashtra, Mumbai" style="width:100%;padding:7px 10px;border-radius:6px;background:#050508;border:1px solid rgba(56,189,248,0.3);color:#fff;font-size:0.78rem;outline:none" />
            </div>
          </div>
          <div>
            <label style="display:block;font-size:0.68rem;color:#9ca3af;font-weight:700;margin-bottom:3px">Procurement Target (Crops)</label>
            <input type="text" id="regBuyerCity" placeholder="Organic Spices, Basmati Grains, Red Onions" style="width:100%;padding:7px 10px;border-radius:6px;background:#050508;border:1px solid rgba(56,189,248,0.3);color:#fff;font-size:0.78rem;outline:none" />
          </div>
        </div>

        <!-- Admin Fields -->
        <div id="roleAdminFields" style="display:none;background:rgba(0,0,0,0.3);padding:10px;border-radius:10px;border:1px solid rgba(168,85,247,0.25);margin-bottom:12px">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <div>
              <label style="display:block;font-size:0.68rem;color:#9ca3af;font-weight:700;margin-bottom:3px">Department / Bureau</label>
              <input type="text" id="regAdminDept" placeholder="APMC Mandi Operations & Audit" style="width:100%;padding:7px 10px;border-radius:6px;background:#050508;border:1px solid rgba(168,85,247,0.3);color:#fff;font-size:0.78rem;outline:none" />
            </div>
            <div>
              <label style="display:block;font-size:0.68rem;color:#9ca3af;font-weight:700;margin-bottom:3px">Admin Security Passkey</label>
              <input type="password" id="regAdminPasskey" placeholder="AGRI-ADMIN-2025" value="AGRI-ADMIN-2025" style="width:100%;padding:7px 10px;border-radius:6px;background:#050508;border:1px solid rgba(168,85,247,0.3);color:#fff;font-size:0.78rem;outline:none" />
            </div>
          </div>
        </div>

        <button onclick="handleRegisterAccount()" style="width:100%;padding:12px;border:none;border-radius:10px;background:linear-gradient(135deg,#ef4444,#b91c1c);color:#fff;font-weight:800;font-size:.9rem;cursor:pointer;box-shadow:0 0 20px rgba(239,68,68,0.4);font-family:'Outfit',sans-serif">
          Register Account & Sign In 🚀
        </button>

        <p style="text-align:center;font-size:0.8rem;color:rgba(254, 202, 202,0.65);margin-top:14px;margin-bottom:0">
          Already registered? <a href="#" onclick="switchAuthMode('login')" style="color:#f87171;font-weight:700;text-decoration:none">Sign In to your account →</a>
        </p>
      </div>

    </div>
  </div>

  `;

if (startPos !== -1 && endPos !== -1) {
  appHtml = appHtml.substring(0, startPos) + newOverlayHtml + appHtml.substring(endPos);
  fs.writeFileSync('app.html', appHtml, 'utf8');
  console.log('✅ Successfully replaced appAuthOverlay in app.html with unified Login & Register UI!');
} else {
  console.error('Failed to locate appAuthOverlay boundaries in app.html');
}
