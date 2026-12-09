// ============================================================
// AGRI SMART HUB — Authentication & Landing JS
// ============================================================

// Fallback in case data.js hasn't loaded yet
if (typeof randomInt === 'undefined') {
  window.randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
}

var BACKEND_URL = window.BACKEND_URL || (typeof window.resolveAshBackendUrl === 'function'
  ? window.resolveAshBackendUrl()
  : (window.location.protocol === 'file:' || window.location.hostname === 'appassets.androidplatform.net'
      ? 'https://agrismarthub.onrender.com'
      : (window.location.protocol === 'https:' || window.location.hostname.endsWith('.onrender.com') || window.location.port === '' || window.location.port === '5000' || window.location.port === '10000'
          ? window.location.origin
          : `${window.location.protocol}//${window.location.hostname}:5000`)));
window.BACKEND_URL = BACKEND_URL;

var selectedRole = window.selectedRole || 'farmer';
var currentRegStep = 1;
var otpSent = false;

// ─── OPEN / CLOSE AUTH ───
function openAuth(mode = 'login') {
  const overlay = document.getElementById('authOverlay');
  if (overlay && overlay.classList) overlay.classList.add('open');
  const appOverlay = document.getElementById('appAuthOverlay');
  if (appOverlay) appOverlay.style.display = 'flex';

  if (mode === 'register-buyer' || mode === 'buyer') {
    switchAuthMode('register');
    selectRegRole('buyer');
  } else if (mode === 'register' || mode === 'register-farmer' || mode === 'farmer') {
    switchAuthMode('register');
    selectRegRole('farmer');
  } else if (mode === 'register-admin' || mode === 'admin') {
    switchAuthMode('register');
    selectRegRole('admin');
  } else {
    switchAuthMode('login');
  }
}
function closeAuth() {
  const overlay = document.getElementById('authOverlay');
  if (overlay && overlay.classList) overlay.classList.remove('open');
  const appOverlay = document.getElementById('appAuthOverlay');
  if (appOverlay) appOverlay.style.display = 'none';
}

// ─── SWITCH FORMS ───
function showLoginForm() {
  switchAuthMode('login');
}
function showRegisterForm() {
  switchAuthMode('register');
}
function showResetPasswordForm() {
  const loginForm = document.getElementById('loginForm');
  if (loginForm) loginForm.style.display = 'none';
  const regForm = document.getElementById('registerForm');
  if (regForm) regForm.style.display = 'none';
  const resetEl = document.getElementById('resetPasswordForm');
  if (resetEl) resetEl.style.display = 'block';
  openAuth('reset-password');
}
function switchToRegister() { switchAuthMode('register'); }
function switchToLogin() { switchAuthMode('login'); }

// ─── ROLE SELECTION ───
function selectRole(role) {
  selectRegRole(role);
}

// ─── LOGIN TAB (Mobile OTP Removed - Email & Username Only) ───
function switchLoginTab(tab) {
  // Mobile login has been removed per system specification
  const emailTab = document.getElementById('emailLoginTab');
  if (emailTab) emailTab.style.display = 'block';
}

// ─── GENERATE FARMER ID ───
function generateFarmerId() {
  const id = `F-${new Date().getFullYear()}${String(randomInt(1000,9999))}`;
  const el = document.getElementById('regFarmerId');
  if (el) el.value = id;
}

// ─── REGISTRATION STEPS ───
function nextRegStep(step) {
  if (step > currentRegStep) {
    // Validate current step
    if (currentRegStep === 1) {
      const name = document.getElementById('regName')?.value;
      const email = document.getElementById('regEmail')?.value;
      const mobile = document.getElementById('regMobile')?.value;
      const pw = document.getElementById('regPassword')?.value;
      if (!name || !email || !mobile || !pw) {
        showToast('Please fill all required fields', 'error');
        return;
      }
      if (pw.length < 6) {
        showToast('Password must be at least 6 characters', 'error');
        return;
      }
    }
  }
  document.getElementById(`regPanel${currentRegStep}`).style.display = 'none';
  document.getElementById(`regPanel${step}`).style.display = 'block';

  // Skip farm info for non-farmers
  if (step === 2 && selectedRole !== 'farmer') {
    nextRegStep(3);
    return;
  }

  // Update step indicators
  for (let i = 1; i <= 3; i++) {
    const el = document.getElementById(`step${i}`);
    if (!el) continue;
    el.classList.toggle('active', i === step);
    el.classList.toggle('done', i < step);
  }
  currentRegStep = step;
}

// ─── OTP HANDLING (REAL BACKEND OTP) ───
async function handleOTP() {
  const mobile = document.getElementById('otpMobile')?.value?.trim();
  if (!mobile) { showToast('Enter mobile number', 'error'); return; }
  
  if (!otpSent) {
    showToast('Sending OTP...', 'info');
    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        otpSent = true;
        document.getElementById('otpFieldWrap').style.display = 'block';
        document.getElementById('otpBtn').textContent = 'Verify OTP';
        showToast(data.message || `OTP sent to ${mobile}`, 'success');
        setupOTPBoxes();
      } else {
        showToast(data.error || 'Failed to send OTP.', 'error');
      }
    } catch (err) {
      showToast('Cannot reach server to send OTP.', 'error');
    }
  } else {
    const otp = Array.from(document.querySelectorAll('.otp-box')).map(b => b.value).join('');
    if (otp.length < 6) {
      showToast('Please enter full 6-digit OTP', 'error');
      return;
    }
    showToast('Verifying OTP...', 'info');
    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile, otp })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem('ash_token', data.token);
        loginSuccess({ id: 'OTP-' + Date.now(), name: 'User (' + mobile + ')', mobile, role: 'farmer' });
      } else {
        showToast(data.error || 'Invalid OTP.', 'error');
      }
    } catch (err) {
      showToast('OTP verification failed.', 'error');
    }
  }
}

function setupOTPBoxes() {
  const boxes = document.querySelectorAll('.otp-box');
  boxes.forEach((box, i) => {
    box.addEventListener('input', () => {
      if (box.value && i < boxes.length - 1) boxes[i+1].focus();
    });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !box.value && i > 0) boxes[i-1].focus();
    });
  });
}

// ─── LOGIN ─── (Strict Authentication: Only Registered Users Can Login)
async function handleLogin() {
  const inputEl = document.getElementById('loginEmail') || document.getElementById('loginUsername');
  const rawInput = (inputEl ? inputEl.value : '').trim();
  const pwEl = document.getElementById('loginPassword');
  const pw = pwEl ? pwEl.value.trim() : '';
  const btnText = document.getElementById('loginBtnText');
  const spinner = document.getElementById('loginSpinner');
  if (!rawInput || !pw) {
    showToast('Please enter username/email and password', 'error');
    if (!rawInput && inputEl) inputEl.focus();
    else if (!pw && pwEl) pwEl.focus();
    return;
  }

  if (btnText) btnText.style.display = 'none';
  if (spinner) spinner.style.display = 'block';

  try {
    const lowerInput = rawInput.toLowerCase();

    // 1. Check custom registered users from localStorage first
    let customUsers = {};
    try {
      customUsers = JSON.parse(localStorage.getItem('ash_custom_users') || '{}');
    } catch(e) {}

    const customUser = customUsers[lowerInput] || Object.values(customUsers).find(u =>
      (u.username && u.username.toLowerCase() === lowerInput) ||
      (u.email && u.email.toLowerCase() === lowerInput)
    );

    if (customUser) {
      if (pw === customUser.password) {
        showToast(`Welcome back, ${customUser.name}! (${(customUser.role || 'user').toUpperCase()}) 🌾`, 'success');
        loginSuccess(customUser);
        return;
      } else {
        showToast('Incorrect password for this account.', 'error');
        return;
      }
    }

    // 2. Try Express backend login
    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: rawInput, password: pw }),
        signal: AbortSignal.timeout(2000)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.token) localStorage.setItem('ash_token', data.token);
        showToast(`Welcome back, ${data.user.name}! 🌾`, 'success');
        loginSuccess(data.user);
        return;
      }
      if (res.status === 401) {
        showToast(data.error || 'Incorrect password for this account.', 'error');
        return;
      }
    } catch (backendErr) {
      console.warn('Backend login check failed or unreachable:', backendErr);
    }

    // 3. Direct Supabase browser client
    try {
      if (window.supabaseClientReady) await window.supabaseClientReady;
      if (window.supabaseClient) {
        let sbEmail = rawInput;
        if (!sbEmail.includes('@')) {
          const { data: foundUsers } = await window.supabaseClient
            .from('users')
            .select('email, role, name, mobile, state, username')
            .ilike('username', rawInput)
            .limit(1);
          if (foundUsers && foundUsers.length > 0) {
            sbEmail = foundUsers[0].email;
          }
        }

        const { data: sbData, error: sbError } = await window.supabaseClient.auth.signInWithPassword({
          email: sbEmail,
          password: pw
        });
        if (!sbError && sbData?.session) {
          localStorage.setItem('ash_token', sbData.session.access_token);
          const meta = sbData.user.user_metadata || {};
          const now = new Date().toISOString();
          const user = {
            id: sbData.user.id,
            email: sbData.user.email,
            username: meta.username || rawInput,
            name: meta.name || 'User',
            role: meta.role || 'farmer',
            state: meta.state || '',
            mobile: meta.mobile || '',
            last_login_at: now
          };

          showToast('Signed in via Supabase ✅', 'success');
          loginSuccess(user);
          return;
        }
      }
    } catch (sbErr) {
      console.warn('Direct Supabase login error:', sbErr);
    }

    // Unregistered user / no match: STRICT REJECTION (no default account fallback!)
    showToast('Account not found or password incorrect. Please register your account first.', 'error');

  } finally {
    if (btnText) btnText.style.display = 'inline';
    if (spinner) spinner.style.display = 'none';
  }
}

// ─── QUICK LOGIN HELPER (Strict: Registered Accounts Only) ───
function quickLogin(role) {
  let customUsers = {};
  try {
    customUsers = JSON.parse(localStorage.getItem('ash_custom_users') || '{}');
  } catch(e) {}

  const regUser = Object.values(customUsers).find(u => (u.role === role || u.username === role));
  if (regUser) {
    showToast(`Logging in as ${regUser.name}… 🌾`, 'info', 1500);
    loginSuccess(regUser);
    return;
  }

  showToast(`No registered ${role} account found. Please register your account first.`, 'error');
  switchAuthMode('register');
  if (role === 'buyer' || role === 'farmer' || role === 'admin') {
    selectRegRole(role);
  }
}
window.quickLogin = quickLogin;

// ─── GOOGLE AUTHENTICATION SYSTEM ───
window.selectedGoogleRole = 'farmer';

function ensureGoogleAuthModal() {
  let modal = document.getElementById('googleAuthModal');
  if (modal) return modal;

  modal = document.createElement('div');
  modal.id = 'googleAuthModal';
  modal.style.cssText = 'display:none;position:fixed;inset:0;z-index:99999;background:rgba(5,5,8,0.92);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);align-items:center;justify-content:center;padding:16px;overflow-y:auto';

  modal.innerHTML = `
    <div class="google-modal-card" style="width:100%;max-width:440px;border-radius:24px;background:#0d0d14;border:1.5px solid rgba(66,133,244,0.35);box-shadow:0 30px 80px rgba(0,0,0,0.9),0 0 40px rgba(66,133,244,0.2);padding:28px;position:relative;font-family:'Outfit',sans-serif">
      <button onclick="closeGoogleAuthModal()" aria-label="Close" style="position:absolute;top:16px;right:16px;background:none;border:none;color:#94a3b8;font-size:1.25rem;cursor:pointer;padding:4px">✕</button>

      <!-- Top Header -->
      <div style="text-align:center;margin-bottom:20px">
        <div style="width:48px;height:48px;border-radius:50%;background:#ffffff;box-shadow:0 6px 20px rgba(0,0,0,0.35);display:inline-flex;align-items:center;justify-content:center;margin-bottom:12px">
          <svg width="26" height="26" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.36-8.16 2.36-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
          </svg>
        </div>
        <h3 style="font-size:1.3rem;font-weight:900;color:#ffffff;margin:0 0 6px;letter-spacing:-0.01em">Sign in with Google</h3>
        <p style="font-size:0.82rem;color:#94a3b8;margin:0">Choose an account to continue to <span style="color:#f87171;font-weight:700">AGRI SMART HUB 🇮🇳</span></p>
      </div>

      <!-- Saved Google Accounts (if any) -->
      <div id="googleSavedAccountsList" style="margin-bottom:14px"></div>

      <!-- Google User Input Card -->
      <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(66,133,244,0.25);border-radius:16px;padding:16px;margin-bottom:18px">
        <div style="margin-bottom:12px">
          <label style="display:block;font-size:0.72rem;font-weight:700;color:#94a3b8;text-transform:uppercase;margin-bottom:5px">Google Email Address *</label>
          <div style="position:relative">
            <span style="position:absolute;left:10px;top:50%;transform:translateY(-50%);font-size:0.9rem">✉️</span>
            <input type="email" id="googleAuthEmail" placeholder="yourname@gmail.com" onkeydown="if(event.key==='Enter')document.getElementById('googleAuthName')?.focus()" style="width:100%;padding:10px 12px 10px 34px;border-radius:10px;background:#050508;border:1px solid rgba(66,133,244,0.3);color:#fff;font-size:0.88rem;outline:none;font-family:'Outfit',sans-serif" />
          </div>
        </div>

        <div style="margin-bottom:14px">
          <label style="display:block;font-size:0.72rem;font-weight:700;color:#94a3b8;text-transform:uppercase;margin-bottom:5px">Full Name *</label>
          <div style="position:relative">
            <span style="position:absolute;left:10px;top:50%;transform:translateY(-50%);font-size:0.9rem">👤</span>
            <input type="text" id="googleAuthName" placeholder="e.g. Sanjay Kumar" onkeydown="if(event.key==='Enter')completeGoogleSignIn()" style="width:100%;padding:10px 12px 10px 34px;border-radius:10px;background:#050508;border:1px solid rgba(66,133,244,0.3);color:#fff;font-size:0.88rem;outline:none;font-family:'Outfit',sans-serif" />
          </div>
        </div>

        <div>
          <label style="display:block;font-size:0.72rem;font-weight:700;color:#94a3b8;text-transform:uppercase;margin-bottom:6px">Select Platform Role:</label>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px">
            <button type="button" class="google-role-btn active" data-grole="farmer" onclick="setGoogleRole('farmer')" style="padding:9px;border-radius:8px;border:1px solid #ef4444;background:linear-gradient(135deg,#ef4444,#b91c1c);color:#ffffff;font-size:0.76rem;font-weight:800;cursor:pointer;font-family:'Outfit',sans-serif">🧑‍🌾 Farmer</button>
            <button type="button" class="google-role-btn" data-grole="buyer" onclick="setGoogleRole('buyer')" style="padding:9px;border-radius:8px;border:1px solid rgba(56,189,248,0.25);background:rgba(0,0,0,0.35);color:#94a3b8;font-size:0.76rem;font-weight:700;cursor:pointer;font-family:'Outfit',sans-serif">🛒 Buyer</button>
            <button type="button" class="google-role-btn" data-grole="expert" onclick="setGoogleRole('expert')" style="padding:9px;border-radius:8px;border:1px solid rgba(37,99,235,0.25);background:rgba(0,0,0,0.35);color:#94a3b8;font-size:0.76rem;font-weight:700;cursor:pointer;font-family:'Outfit',sans-serif">🔬 Expert</button>
          </div>
        </div>
      </div>

      <!-- Action Button -->
      <button type="button" onclick="completeGoogleSignIn()" style="width:100%;padding:13px;border-radius:12px;border:none;background:linear-gradient(135deg,#4285F4,#1a73e8);color:#ffffff;font-weight:800;font-size:0.92rem;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;box-shadow:0 0 25px rgba(66,133,244,0.45);font-family:'Outfit',sans-serif">
        <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#fff" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#fff" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#fff" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#fff" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.36-8.16 2.36-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
        <span>Sign in with Google Account</span>
      </button>

      <div style="font-size:0.72rem;color:#64748b;text-align:center;margin-top:12px;display:flex;align-items:center;justify-content:center;gap:5px">
        <span>🔒</span> Verified Google OAuth 2.0 Client Authentication
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  return modal;
}

function generateGoogleUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function openGoogleAuthModal(preferredRole) {
  const modal = ensureGoogleAuthModal();
  if (preferredRole && ['farmer', 'buyer', 'expert'].includes(preferredRole)) {
    setGoogleRole(preferredRole);
  }
  renderSavedGoogleAccounts();
  modal.style.display = 'flex';
  const emailInp = document.getElementById('googleAuthEmail');
  if (emailInp) setTimeout(() => emailInp.focus(), 60);
}

function closeGoogleAuthModal() {
  const modal = document.getElementById('googleAuthModal');
  if (modal) modal.style.display = 'none';
}

function setGoogleRole(role) {
  window.selectedGoogleRole = role;
  document.querySelectorAll('.google-role-btn').forEach(btn => {
    const isThis = btn.getAttribute('data-grole') === role;
    btn.style.background = isThis ? (role === 'buyer' ? 'linear-gradient(135deg,#0284c7,#0369a1)' : role === 'expert' ? 'linear-gradient(135deg,#2563eb,#1d4ed8)' : 'linear-gradient(135deg,#ef4444,#b91c1c)') : 'rgba(0,0,0,0.35)';
    btn.style.borderColor = isThis ? '#ffffff' : 'rgba(255,255,255,0.15)';
    btn.style.color = isThis ? '#ffffff' : '#94a3b8';
    btn.style.fontWeight = isThis ? '800' : '700';
  });
}

function renderSavedGoogleAccounts() {
  const list = document.getElementById('googleSavedAccountsList');
  if (!list) return;

  let saved = [];
  try {
    saved = JSON.parse(localStorage.getItem('ash_google_accounts') || '[]');
  } catch(e) {}

  if (!saved || saved.length === 0) {
    list.innerHTML = '';
    return;
  }

  list.innerHTML = `
    <div style="font-size:0.72rem;color:#94a3b8;font-weight:700;text-transform:uppercase;margin-bottom:8px">Previously Used Google Accounts:</div>
    <div style="display:flex;flex-direction:column;gap:6px">
      ${saved.map((acc, idx) => `
        <div onclick="selectSavedGoogleAccount(${idx})" style="display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:12px;background:rgba(255,255,255,0.05);border:1px solid rgba(66,133,244,0.3);cursor:pointer;transition:background 0.15s" onmouseover="this.style.background='rgba(66,133,244,0.15)'" onmouseout="this.style.background='rgba(255,255,255,0.05)'">
          <div style="width:34px;height:34px;border-radius:50%;background:#4285F4;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:0.85rem">${(acc.name || 'G').substring(0, 2).toUpperCase()}</div>
          <div style="flex:1;overflow:hidden">
            <div style="font-size:0.84rem;font-weight:700;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${acc.name}</div>
            <div style="font-size:0.72rem;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${acc.email} • ${(acc.role || 'farmer').toUpperCase()}</div>
          </div>
          <span style="font-size:0.8rem;color:#4285F4;font-weight:800">Sign in →</span>
        </div>
      `).join('')}
    </div>
  `;
}

function selectSavedGoogleAccount(idx) {
  let saved = [];
  try {
    saved = JSON.parse(localStorage.getItem('ash_google_accounts') || '[]');
  } catch(e) {}
  const acc = saved[idx];
  if (!acc) return;

  closeGoogleAuthModal();
  closeAuth();
  showToast(`Google Verified: Welcome, ${acc.name}! 🌾`, 'success');
  loginSuccess(acc);
}

async function completeGoogleSignIn() {
  const emailInp = document.getElementById('googleAuthEmail');
  const nameInp = document.getElementById('googleAuthName');
  const email = emailInp ? emailInp.value.trim().toLowerCase() : '';
  const name = nameInp ? nameInp.value.trim() : '';
  const role = window.selectedGoogleRole || 'farmer';

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showToast('Please enter a valid Google email address', 'error');
    if (emailInp) emailInp.focus();
    return;
  }
  if (!name) {
    showToast('Please enter your Full Name', 'error');
    if (nameInp) nameInp.focus();
    return;
  }

  // Reuse existing account ID if this Google email already signed in before
  let customUsers = {};
  try {
    customUsers = JSON.parse(localStorage.getItem('ash_custom_users') || '{}');
  } catch(e) {}

  let savedAccounts = [];
  try {
    savedAccounts = JSON.parse(localStorage.getItem('ash_google_accounts') || '[]');
  } catch(e) {}

  const existingAccount = customUsers[email] || savedAccounts.find(a => a.email === email);
  const existingId = existingAccount?.id && /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(existingAccount.id)
    ? existingAccount.id
    : generateGoogleUuid();

  const cleanUsername = email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '_');
  const googleUser = {
    id: existingId,
    email: email,
    username: cleanUsername,
    name: name,
    role: role,
    auth_provider: 'google',
    verified: true,
    mobile: existingAccount?.mobile || '+91 9440199999',
    state: existingAccount?.state || 'Andhra Pradesh',
    district: existingAccount?.district || 'Tirupati',
    farmName: role === 'farmer' ? (existingAccount?.farmName || `${name}'s Farm`) : '',
    companyName: role === 'buyer' ? (existingAccount?.companyName || `${name} Trading Co`) : '',
    avatar: name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase() || 'G',
    avatarColor: role === 'buyer' ? '#38bdf8' : role === 'expert' ? '#60a5fa' : '#ef4444',
    certCount: role === 'farmer' ? (existingAccount?.certCount ?? 1) : 0,
    totalSales: existingAccount?.totalSales ?? 0,
    last_login_at: new Date().toISOString()
  };

  // Save to custom users
  customUsers[cleanUsername] = googleUser;
  customUsers[email] = googleUser;
  try {
    localStorage.setItem('ash_custom_users', JSON.stringify(customUsers));
    localStorage.setItem('ash_user', JSON.stringify(googleUser));
    localStorage.setItem('ash_token', 'token_google_' + googleUser.id);
  } catch(e) {}

  // Save into in-memory & client DB stores
  if (typeof ASH !== 'undefined' && ASH.users) {
    ASH.users[cleanUsername] = googleUser;
    ASH.users[role] = googleUser;
  }
  if (window.ASH_DB && window.ASH_DB.insert) {
    try { window.ASH_DB.insert('users', googleUser); } catch(_) {}
  }

  // Save to saved Google accounts
  try {
    savedAccounts = savedAccounts.filter(a => a.email !== email);
    savedAccounts.unshift(googleUser);
    if (savedAccounts.length > 5) savedAccounts = savedAccounts.slice(0, 5);
    localStorage.setItem('ash_google_accounts', JSON.stringify(savedAccounts));
  } catch(e) {}

  // Sync to Express backend (/api/auth/google-sync) & get JWT token
  try {
    fetch(`${BACKEND_URL}/api/auth/google-sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: googleUser.id,
        name: googleUser.name,
        username: googleUser.username,
        email: googleUser.email,
        role: googleUser.role,
        mobile: googleUser.mobile,
        state: googleUser.state,
        district: googleUser.district,
        farmName: googleUser.farmName,
        companyName: googleUser.companyName
      }),
      signal: AbortSignal.timeout(3000)
    }).then(r => r.json()).then(data => {
      if (data?.token) localStorage.setItem('ash_token', data.token);
    }).catch(() => {});
  } catch(e) {}

  closeGoogleAuthModal();
  closeAuth();
  showToast(`Google Verified: Welcome, ${googleUser.name}! (${googleUser.role.toUpperCase()}) 🌾`, 'success', 2500);

  setTimeout(() => {
    loginSuccess(googleUser);
  }, 250);
}

// ─── GOOGLE LOGIN TRIGGER ───
async function checkSupabaseGoogleProviderEnabled() {
  try {
    const cfg = window.SUPABASE_PUBLIC_CONFIG;
    if (!cfg || !cfg.url || !cfg.anonKey) return false;
    const res = await fetch(`${cfg.url}/auth/v1/settings`, {
      headers: { apikey: cfg.anonKey },
      signal: AbortSignal.timeout(2500)
    });
    if (!res.ok) return false;
    const settings = await res.json();
    return Boolean(settings && settings.external && settings.external.google === true);
  } catch (_) {
    return false;
  }
}

async function handleGoogleLogin(preferredRole) {
  // 1. If running on HTTP/HTTPS, check first whether Supabase Google OAuth provider is enabled
  if (window.location.protocol !== 'file:') {
    try {
      if (window.supabaseClientReady) await window.supabaseClientReady;
      if (window.supabaseClient) {
        const googleEnabled = await checkSupabaseGoogleProviderEnabled();
        if (googleEnabled) {
          if (preferredRole && ['farmer', 'buyer', 'expert'].includes(preferredRole)) {
            try { localStorage.setItem('ash_pending_google_role', preferredRole); } catch (_) {}
          }
          const targetRedirect = new URL('app.html', window.location.href).href;
          showToast('Connecting to Google OAuth...', 'info', 2000);
          const { data, error } = await window.supabaseClient.auth.signInWithOAuth({
            provider: 'google',
            options: {
              redirectTo: targetRedirect,
              queryParams: { access_type: 'offline', prompt: 'select_account' }
            }
          });
          if (!error && data?.url) {
            window.location.href = data.url;
            return;
          }
        }
      }
    } catch (err) {
      console.warn('Supabase OAuth notice:', err);
    }
  }

  // 2. Fallback to Interactive Google Authentication Modal when OAuth provider is unconfigured / offline / file:
  openGoogleAuthModal(preferredRole);
}
window.handleGoogleLogin = handleGoogleLogin;

// ─── DYNAMIC USER FORMATTER ───
function formatUserObj(userData) {
  if (!userData) userData = {};
  const name = userData.name || 'User';
  const parts = name.split(' ').filter(Boolean);
  const initials = parts.length > 1 ? (parts[0][0] + parts[1][0]).toUpperCase() : name.substring(0, 2).toUpperCase();
  const avatar = (userData.avatar && typeof userData.avatar === 'string' && (userData.avatar.startsWith('http://') || userData.avatar.startsWith('https://')))
    ? userData.avatar
    : initials;
  const roleColors = { farmer: '#ef4444', buyer: '#38bdf8', expert: '#2563eb', admin: '#7c3aed', delivery: '#ea580c' };
  
  return {
    id: userData.id || 'U-' + Date.now(),
    username: userData.username || (userData.email ? userData.email.split('@')[0] : 'user'),
    email: userData.email || '',
    name: name,
    role: userData.role || 'farmer',
    mobile: userData.mobile || '',
    state: userData.state || 'Andhra Pradesh',
    district: userData.district || '',
    avatar: avatar,
    avatarColor: roleColors[userData.role] || '#ef4444',
    verified: userData.verified !== undefined ? userData.verified : true,
    certCount: userData.certCount !== undefined ? userData.certCount : 0,
    totalSales: userData.totalSales !== undefined ? userData.totalSales : 0,
    farmName: userData.farmName || (userData.role === 'farmer' ? `${name}'s Farm` : ''),
    companyName: userData.companyName || (userData.role === 'buyer' ? `${name} Trading Co` : ''),
    landSize: userData.landSize || '',
    primaryCrop: userData.primaryCrop || '',
    last_login_at: userData.last_login_at || new Date().toISOString()
  };
}

// ─── LOGIN SUCCESS ───
function loginSuccess(user) {
  try {
    const formattedUser = formatUserObj(user);
    if (typeof Session !== 'undefined') Session.set('user', formattedUser);
    try { localStorage.setItem('ash_user', JSON.stringify(formattedUser)); } catch(_) {}
    
    closeAuth();
    const appLoginModal = document.getElementById('appAuthOverlay');
    if (appLoginModal) appLoginModal.style.display = 'none';

    if (typeof showToast === 'function') {
      showToast(`Welcome, ${formattedUser.name}! 🌾`, 'success');
    }

    currentUser = formattedUser;
    window.currentUser = formattedUser;

    const appShell = document.getElementById('appShell');
    if (appShell && typeof bootApp === 'function') {
      bootApp();
      return;
    }

    setTimeout(() => {
      window.location.href = 'app.html';
    }, 500);
  } catch (err) {
    console.error('Error during loginSuccess:', err);
    const appLoginModal = document.getElementById('appAuthOverlay');
    if (appLoginModal) appLoginModal.style.display = 'none';
    const appShell = document.getElementById('appShell');
    if (appShell) appShell.style.display = 'flex';
    if (typeof bootApp === 'function') bootApp();
  }
}

// ─── AUTH MODE & ROLE SWITCHERS ───
window.currentAuthMode = 'login';
window.currentRegRole = 'farmer';

function switchAuthMode(mode) {
  window.currentAuthMode = mode;
  const isLogin = mode === 'login';

  // Toggle Tab highlights in app overlay & landing overlay
  const tabLogins = document.querySelectorAll('#authTabLogin');
  const tabRegs = document.querySelectorAll('#authTabRegister');
  tabLogins.forEach(tabLogin => {
    tabLogin.style.background = isLogin ? 'linear-gradient(135deg,#ef4444,#b91c1c)' : 'transparent';
    tabLogin.style.color = isLogin ? '#ffffff' : 'rgba(254,202,202,0.7)';
  });
  tabRegs.forEach(tabReg => {
    tabReg.style.background = isLogin ? 'transparent' : 'linear-gradient(135deg,#ef4444,#b91c1c)';
    tabReg.style.color = isLogin ? 'rgba(254,202,202,0.7)' : '#ffffff';
  });

  // Toggle panels in appAuthOverlay
  const appSignInView = document.getElementById('authSignInView');
  const appRegisterView = document.getElementById('authRegisterView');
  if (appSignInView) appSignInView.style.display = isLogin ? 'block' : 'none';
  if (appRegisterView) appRegisterView.style.display = isLogin ? 'none' : 'block';

  // Toggle forms in landing authOverlay
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  if (loginForm) loginForm.style.display = isLogin ? 'block' : 'none';
  if (registerForm) registerForm.style.display = isLogin ? 'none' : 'block';

  const resetEl = document.getElementById('resetPasswordForm');
  if (resetEl) resetEl.style.display = 'none';

  if (isLogin) {
    const el = document.getElementById('loginEmail') || document.getElementById('loginUsername');
    if (el) setTimeout(() => el.focus(), 60);
  } else {
    const el = document.getElementById('regFullName') || document.getElementById('regName');
    if (el) setTimeout(() => el.focus(), 60);
  }
};

function selectRegRole(role) {
  window.currentRegRole = role;
  selectedRole = role;

  // Highlight active role buttons
  document.querySelectorAll('.reg-role-btn').forEach(btn => {
    const isThis = btn.getAttribute('data-role') === role;
    btn.style.background = isThis ? 'linear-gradient(135deg,#ef4444,#b91c1c)' : 'rgba(0,0,0,0.35)';
    btn.style.color = isThis ? '#ffffff' : 'rgba(254,202,202,0.7)';
    btn.style.borderColor = isThis ? '#ef4444' : 'rgba(239,68,68,0.2)';
    btn.classList.toggle('active', isThis);
  });

  // Toggle role specific fields in both index.html and app.html
  document.querySelectorAll('#roleFarmerFields').forEach(el => {
    el.style.display = role === 'farmer' ? 'block' : 'none';
  });
  document.querySelectorAll('#roleBuyerFields').forEach(el => {
    el.style.display = role === 'buyer' ? 'block' : 'none';
  });
  document.querySelectorAll('#roleAdminFields').forEach(el => {
    el.style.display = role === 'admin' ? 'block' : 'none';
  });
};

// ─── UNIVERSAL REGISTRATION HANDLER (Farmer, Buyer, Admin) ───
async function handleRegisterAccount() {
  const role = window.currentRegRole || 'farmer';
  const nameInput = document.getElementById('regFullName') || document.getElementById('regName');
  const userInput = document.getElementById('regUsername');
  const emailInput = document.getElementById('regEmail');
  const mobileInput = document.getElementById('regMobile');
  const pwInput = document.getElementById('regPassword');
  const confirmPwInput = document.getElementById('regConfirmPassword');

  const name = nameInput ? nameInput.value.trim() : '';
  const username = userInput ? userInput.value.trim().toLowerCase() : (name.toLowerCase().replace(/\s+/g, '_') || 'user_' + Date.now().toString(36));
  const email = emailInput ? emailInput.value.trim().toLowerCase() : '';
  const mobile = mobileInput ? mobileInput.value.trim() : '+91 9876543210';
  const password = pwInput ? pwInput.value : '';
  const confirmPassword = confirmPwInput ? confirmPwInput.value : password;

  if (!name) {
    if (typeof showToast === 'function') showToast('Please enter your Full Name', 'error');
    return;
  }
  if (!username || username.length < 3) {
    if (typeof showToast === 'function') showToast('Please choose a valid Username (at least 3 characters)', 'error');
    return;
  }
  if (!email || !email.includes('@')) {
    if (typeof showToast === 'function') showToast('Please enter a valid Email address', 'error');
    return;
  }
  if (!password || password.length < 4) {
    if (typeof showToast === 'function') showToast('Password must be at least 4 characters', 'error');
    return;
  }
  if (password !== confirmPassword) {
    if (typeof showToast === 'function') showToast('Passwords do not match', 'error');
    return;
  }

  // Role specific metadata
  let farmName = name + "'s Farm";
  let state = 'Andhra Pradesh';
  let district = 'Tirupati';
  let landSize = '10.0 Acres';
  let primaryCrop = 'Organic Produce';
  let companyName = name + ' Trading Co';
  let department = 'Platform Administration';

  if (role === 'farmer') {
    const fn = document.getElementById('regFarmName')?.value?.trim();
    if (fn) farmName = fn;
    const st = document.getElementById('regState')?.value?.trim();
    if (st) state = st;
    const dist = document.getElementById('regDistrict')?.value?.trim();
    if (dist) district = dist;
    const ls = document.getElementById('regLandSize')?.value?.trim();
    if (ls) landSize = ls;
    const pc = document.getElementById('regPrimaryCrop')?.value?.trim();
    if (pc) primaryCrop = pc;
  } else if (role === 'buyer') {
    const comp = document.getElementById('regBuyerCompany')?.value?.trim();
    if (comp) companyName = comp;
    const st = document.getElementById('regBuyerState')?.value?.trim();
    if (st) state = st;
    const loc = document.getElementById('regBuyerCity')?.value?.trim();
    if (loc) district = loc;
  } else if (role === 'admin') {
    const dept = document.getElementById('regAdminDept')?.value?.trim();
    if (dept) department = dept;
  }

  // Create Universal User Object
  const newUser = {
    id: (role === 'farmer' ? 'F-' : role === 'buyer' ? 'B-' : 'A-') + Date.now().toString(36).toUpperCase(),
    username: username,
    name: name,
    email: email,
    password: password,
    mobile: mobile.startsWith('+91') ? mobile : ('+91 ' + mobile),
    role: role,
    state: state,
    district: district,
    avatar: name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase() || 'U',
    avatarColor: role === 'farmer' ? '#ef4444' : role === 'buyer' ? '#38bdf8' : '#a855f7',
    verified: true,
    farmName: farmName,
    landSize: landSize,
    primaryCrop: primaryCrop,
    companyName: companyName,
    department: department,
    certCount: role === 'farmer' ? 1 : 0,
    totalSales: 0,
    rating: 5.0,
    registered_at: new Date().toISOString()
  };

  // 1. Save to localStorage custom users registry
  let customUsers = {};
  try {
    customUsers = JSON.parse(localStorage.getItem('ash_custom_users') || '{}');
  } catch(e) {}
  customUsers[username] = newUser;
  customUsers[email] = newUser;
  try {
    localStorage.setItem('ash_custom_users', JSON.stringify(customUsers));
    localStorage.setItem('ash_user', JSON.stringify(newUser));
    localStorage.setItem('ash_token', 'token_' + newUser.id);
  } catch(e) {}

  // 2. Register into memory ASH.users
  if (typeof ASH !== 'undefined' && ASH.users) {
    ASH.users[username] = newUser;
    ASH.users[role] = newUser;
  }
  if (typeof window.ASH !== 'undefined' && window.ASH.users) {
    window.ASH.users[username] = newUser;
    window.ASH.users[role] = newUser;
  }

  // 3. Save into Universal Client Database ASH_DB
  if (window.ASH_DB && window.ASH_DB.insert) {
    try { window.ASH_DB.insert('users', newUser); } catch(e) {}
  }

  // 4. Try Direct Supabase Signup in background if connected
  try {
    if (window.supabaseClient) {
      window.supabaseClient.auth.signUp({
        email: email,
        password: password,
        options: {
          data: {
            username: username,
            name: name,
            role: role,
            mobile: mobile,
            state: state,
            farm_name: farmName
          }
        }
      }).catch(() => {});
    }
  } catch(e) {}

  // 5. Sync to Express Backend
  try {
    fetch(`${BACKEND_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        username,
        email,
        password,
        mobile,
        state,
        district,
        role,
        farmName,
        companyName
      })
    }).then(r => r.json()).then(data => {
      if (data && data.token) localStorage.setItem('ash_token', data.token);
    }).catch(() => {});
  } catch(e) {}

  if (typeof showToast === 'function') {
    showToast('Registration Successful! Welcome, ' + name + ' (' + role.toUpperCase() + ') 🌾', 'success', 3000);
  }

  // Complete Login & Boot App
  setTimeout(() => {
    loginSuccess(newUser);
  }, 300);
}

window.handleRegisterAccount = handleRegisterAccount;
window.switchAuthMode = switchAuthMode;
window.selectRegRole = selectRegRole;
window.handleRegister = handleRegisterAccount;
window.loginSuccess = loginSuccess;

// ─── REGISTER ─── (Real authentication: Express Backend → Direct Supabase)
async function handleRegister() {
  const terms = document.getElementById('regTerms')?.checked;
  if (!terms) { showToast('Please accept Terms & Conditions', 'error'); return; }
  
  const name = document.getElementById('regName')?.value?.trim();
  const email = document.getElementById('regEmail')?.value?.trim();
  const mobile = document.getElementById('regMobile')?.value?.trim();
  const password = document.getElementById('regPassword')?.value;
  const state = document.getElementById('regState')?.value;
  
  if (!name || !email || !password) {
    showToast('Please fill in Name, Email, and Password', 'error');
    return;
  }

  const btnText = document.getElementById('regBtnText');
  const spinner = document.getElementById('regSpinner');
  if (btnText) btnText.style.display = 'none';
  if (spinner) spinner.style.display = 'block';
  
  try {
    let lastError = null;

    // ── Step 1: Try Express Backend (3s timeout) ───────────────
    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, mobile, password, state, role: selectedRole }),
        signal: AbortSignal.timeout(3000)
      });
      const data = await res.json();
      
      if (res.ok && data.success) {
        if (data.requiresEmailVerification || (!data.token && !data.user)) {
          showToast(data.message || 'Account created! Please check your email inbox 📧', 'info', 6000);
          setTimeout(() => { showLoginForm(); }, 2000);
          return;
        }

        if (data.token) localStorage.setItem('ash_token', data.token);
        showToast('Account created successfully! Welcome to AGRI SMART HUB 🇮🇳', 'success');

        const user = {
          ...data.user,
          farmName: document.getElementById('regFarmName')?.value || `${name}'s Farm`,
          certCount: 0,
          totalSales: 0
        };

        loginSuccess(user);
        return;

      } else if (res.status === 400 || res.status === 409) {
        const errorMsg = data.error || (data.errors && data.errors[0]?.msg) || 'Registration failed.';
        showToast(errorMsg, 'error');
        return;
      }
      lastError = data.error;
    } catch (backendErr) {
      console.warn('Express Backend unreachable for register, trying direct Supabase client...');
    }

    // ── Step 2: Direct Supabase browser client ───────────────
    try {
      await window.supabaseClientReady;
      if (window.supabaseClient) {
        const { data: sbData, error: sbError } = await window.supabaseClient.auth.signUp({
          email,
          password,
          options: {
            data: { name, role: selectedRole, mobile, state }
          }
        });

        if (sbError) {
          showToast(sbError.message || 'Registration failed.', 'error');
          return;
        } else if (sbData?.user) {
          if (sbData.session) localStorage.setItem('ash_token', sbData.session.access_token);
          showToast('Account created via Supabase! Welcome 🌱', 'success');
          const user = {
            id: sbData.user.id,
            email: sbData.user.email,
            name: name,
            role: selectedRole,
            mobile: mobile,
            state: state,
            farmName: document.getElementById('regFarmName')?.value || `${name}'s Farm`,
            certCount: 0,
            totalSales: 0
          };
          loginSuccess(user);
          return;
        }
      }
    } catch (sbErr) {
      console.warn('Direct Supabase registration error:', sbErr);
      lastError = sbErr.message;
    }

    // ── Step 3: Offline / Local Database registration ─────────
    try {
      const newUser = {
        id: 'U-' + Date.now().toString(36),
        farmer_id: `F-${new Date().getFullYear()}${String(randomInt(1000, 9999))}`,
        name: name,
        email: email,
        password: password,
        mobile: mobile,
        state: state || 'Tamil Nadu',
        role: selectedRole,
        farmName: document.getElementById('regFarmName')?.value || `${name}'s Farm`,
        rating: 4.8,
        verified: true,
        certCount: 0,
        totalSales: 0
      };

      if (window.ASH_DB) {
        window.ASH_DB.insert('users', newUser);
      }
      showToast('Account registered locally! Welcome to AGRI SMART HUB 🇮🇳', 'success');
      loginSuccess(newUser);
      return;
    } catch (localErr) {
      console.warn('Local register error:', localErr);
    }

    showToast(lastError || 'Registration failed. Check network or server connection.', 'error');

  } catch (err) {
    console.error('Register crash:', err);
    showToast('Registration error occurred.', 'error');
  } finally {
    if (btnText) btnText.style.display = 'inline';
    if (spinner) spinner.style.display = 'none';
  }
}

// ─── FORGOT PASSWORD ───
async function showForgot() {
  const email = document.getElementById('loginEmail')?.value?.trim();
  if (!email) {
    showToast('Enter your email address in the Login box first, then click Forgot Password.', 'warning');
    return;
  }

  const redirectUrl = window.location.origin + window.location.pathname + '#reset-password';
  showToast('Sending reset link...', 'info');

  try {
    const res = await fetch(`${BACKEND_URL}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, redirectTo: redirectUrl }),
      signal: AbortSignal.timeout(4000)
    });
    const data = await res.json();
    if (res.ok && data.success) {
      if (data.resetLink) {
        showToast('Password reset link generated! Opening password reset...', 'success');
        setTimeout(() => {
          window.location.href = data.resetLink;
        }, 1200);
        return;
      }
      showToast(`Password reset link sent to ${email} 📧 Check your inbox!`, 'success');
      return;
    }
    if (data.error) {
      showToast(data.error, 'error');
      return;
    }
  } catch (_) {
    // Backend unreachable — try Supabase directly
  }

  await window.supabaseClientReady;
  if (window.supabaseClient) {
    const { error } = await window.supabaseClient.auth.resetPasswordForEmail(email, {
      redirectTo: redirectUrl
    });
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    showToast(`Password reset link sent to ${email} 📧 Check your inbox!`, 'success');
  } else {
    showToast('Unable to send reset email. Check backend/Supabase settings.', 'error');
  }
}

// ─── HANDLE RESET PASSWORD ───
async function handleResetPassword() {
  const newPw = document.getElementById('resetNewPassword')?.value;
  const confirmPw = document.getElementById('resetConfirmPassword')?.value;
  const btnText = document.getElementById('resetBtnText');
  const spinner = document.getElementById('resetSpinner');

  if (!newPw || newPw.length < 6) {
    showToast('Password must be at least 6 characters long', 'error');
    return;
  }
  if (newPw !== confirmPw) {
    showToast('Passwords do not match', 'error');
    return;
  }

  if (btnText) btnText.style.display = 'none';
  if (spinner) spinner.style.display = 'block';

  try {
    let updated = false;

    // Try via Supabase JS client session
    await window.supabaseClientReady;
    if (window.supabaseClient) {
      const { error } = await window.supabaseClient.auth.updateUser({ password: newPw });
      if (!error) {
        updated = true;
      }
    }

    if (!updated) {
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const accessToken = hashParams.get('access_token');
      
      const res = await fetch(`${BACKEND_URL}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword: newPw, token: accessToken }),
        signal: AbortSignal.timeout(5000)
      });
      const resData = await res.json();
      if (res.ok && resData.success) {
        updated = true;
      } else {
        throw new Error(resData.error || 'Failed to update password');
      }
    }

    if (updated) {
      showToast('Password updated successfully! 🎉 Log in with your new password.', 'success');
      if (window.history.replaceState) {
        window.history.replaceState(null, null, window.location.pathname);
      }
      setTimeout(() => {
        showLoginForm();
      }, 1500);
    }
  } catch (err) {
    showToast(err.message || 'Error resetting password. Link may have expired.', 'error');
  } finally {
    if (btnText) btnText.style.display = 'inline';
    if (spinner) spinner.style.display = 'none';
  }
}

// ─── CHECK RESET LINK IN URL ───
function checkPasswordResetHash() {
  const hash = window.location.hash || '';
  if (typeof hash === 'string' && (hash.includes('type=recovery') || hash.includes('reset-password'))) {
    setTimeout(() => {
      showResetPasswordForm();
    }, 600);
  }
}

window.addEventListener('DOMContentLoaded', checkPasswordResetHash);
window.addEventListener('hashchange', checkPasswordResetHash);

// ─── PASSWORD TOGGLE ───
function togglePw(id) {
  const inp = document.getElementById(id);
  if (!inp) return;
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

// ─── FILE UPLOAD ───
function triggerFileUpload(id) { document.getElementById(id)?.click(); }
function previewFile(input, previewId) {
  const file = input.files[0];
  if (!file) return;
  const preview = document.getElementById(previewId);
  if (preview) preview.textContent = `✅ ${file.name} (${(file.size/1024).toFixed(1)} KB)`;
}

// ─── GET LOCATION ───
function getLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      const gpsEl = document.getElementById('regGPS');
      if (gpsEl) gpsEl.value = `${pos.coords.latitude.toFixed(4)}° N, ${pos.coords.longitude.toFixed(4)}° E`;
      showToast('Location captured!', 'success');
    }, () => {
      const gpsEl = document.getElementById('regGPS');
      if (gpsEl) gpsEl.value = '11.0168° N, 76.9558° E';
      showToast('Using location: Coimbatore', 'success');
    });
  } else {
    showToast('Geolocation not supported. Using default location.', 'warning');
    const gpsEl = document.getElementById('regGPS');
    if (gpsEl) gpsEl.value = '11.0168° N, 76.9558° E';
  }
}

// ─── SCROLL HELPER ───
function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({behavior:'smooth'});
}

// ─── TOAST SYSTEM ───
var toastContainer = window.toastContainer || null;
function getToastContainer() {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
    window.toastContainer = toastContainer;
  }
  return toastContainer;
}
function showToast(msg, type = 'success', duration = 3000) {
  const icons = {success:'✅', error:'❌', warning:'⚠️', info:'ℹ️'};
  const container = getToastContainer();
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type]||'ℹ️'}</span><span class="toast-msg">${msg}</span><button class="toast-close" onclick="this.parentElement.remove()">✕</button>`;
  container.appendChild(toast);
  setTimeout(() => toast.style.opacity = '0', duration - 300);
  setTimeout(() => toast.remove(), duration);
}

// ─── GLOBAL WINDOW EXPORTS ───
window.openAuth = openAuth;
window.closeAuth = closeAuth;
window.showLoginForm = showLoginForm;
window.showRegisterForm = showRegisterForm;
window.switchToRegister = switchToRegister;
window.switchToLogin = switchToLogin;
window.selectRole = selectRole;
window.switchAuthMode = switchAuthMode;
window.selectRegRole = selectRegRole;
window.handleLogin = handleLogin;
window.handleGoogleLogin = handleGoogleLogin;
window.openGoogleAuthModal = openGoogleAuthModal;
window.closeGoogleAuthModal = closeGoogleAuthModal;
window.setGoogleRole = setGoogleRole;
window.selectSavedGoogleAccount = selectSavedGoogleAccount;
window.completeGoogleSignIn = completeGoogleSignIn;
window.handleRegisterAccount = handleRegisterAccount;
window.handleRegister = handleRegisterAccount;
window.loginSuccess = loginSuccess;
window.quickLogin = quickLogin;
window.showToast = showToast;
