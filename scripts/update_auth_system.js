const fs = require('fs');

let authJs = fs.readFileSync('js/auth.js', 'utf8');

// Add registerAccountUniversal and switchAuthMode to js/auth.js
const authEnhancementCode = `
// ─── AUTH MODE & ROLE SWITCHERS ───
window.currentAuthMode = 'login';
window.currentRegRole = 'farmer';

window.switchAuthMode = function(mode) {
  window.currentAuthMode = mode;
  const isLogin = mode === 'login';

  // Toggle Tab highlights in app overlay
  const tabLogin = document.getElementById('authTabLogin');
  const tabReg = document.getElementById('authTabRegister');
  if (tabLogin && tabReg) {
    if (isLogin) {
      tabLogin.style.background = 'linear-gradient(135deg,#ef4444,#b91c1c)';
      tabLogin.style.color = '#ffffff';
      tabReg.style.background = 'transparent';
      tabReg.style.color = 'rgba(254,202,202,0.7)';
    } else {
      tabReg.style.background = 'linear-gradient(135deg,#ef4444,#b91c1c)';
      tabReg.style.color = '#ffffff';
      tabLogin.style.background = 'transparent';
      tabLogin.style.color = 'rgba(254,202,202,0.7)';
    }
  }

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
};

window.selectRegRole = function(role) {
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

  // Toggle role specific fields
  const farmerFields = document.getElementById('roleFarmerFields');
  const buyerFields = document.getElementById('roleBuyerFields');
  const adminFields = document.getElementById('roleAdminFields');

  if (farmerFields) farmerFields.style.display = role === 'farmer' ? 'block' : 'none';
  if (buyerFields) buyerFields.style.display = role === 'buyer' ? 'block' : 'none';
  if (adminFields) adminFields.style.display = role === 'admin' ? 'block' : 'none';
};

// ─── UNIVERSAL REGISTRATION HANDLER (Farmer, Buyer, Admin) ───
window.handleRegisterAccount = async function() {
  const role = window.currentRegRole || 'farmer';
  const nameInput = document.getElementById('regFullName') || document.getElementById('regName');
  const userInput = document.getElementById('regUsername');
  const emailInput = document.getElementById('regEmail');
  const mobileInput = document.getElementById('regMobile');
  const pwInput = document.getElementById('regPassword');
  const confirmPwInput = document.getElementById('regConfirmPassword');

  const name = nameInput ? nameInput.value.trim() : '';
  const username = userInput ? userInput.value.trim().toLowerCase() : (name.toLowerCase().replace(/\\s+/g, '_') || 'user_' + Date.now().toString(36));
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

  if (typeof showToast === 'function') {
    showToast('Registration Successful! Welcome, ' + name + ' (' + role.toUpperCase() + ') 🌾', 'success', 3000);
  }

  // Complete Login & Boot App
  setTimeout(() => {
    loginSuccess(newUser);
  }, 400);
};
`;

// Insert authEnhancementCode right before window.loginSuccess
if (!authJs.includes('window.handleRegisterAccount')) {
  authJs = authJs.replace('window.loginSuccess = loginSuccess;', authEnhancementCode + '\nwindow.loginSuccess = loginSuccess;');
  console.log('✅ Added handleRegisterAccount & switchAuthMode to js/auth.js!');
}

// Enhance handleLogin in js/auth.js to read from ash_custom_users
const oldCustomSearch = `  // Check demo accounts directly for instantaneous response`;
const newCustomSearch = `  // Check registered custom users from localStorage
  let customUsers = {};
  try { customUsers = JSON.parse(localStorage.getItem('ash_custom_users') || '{}'); } catch(e) {}
  if (customUsers[rawInput.toLowerCase()]) {
    usernameMatchedUser = customUsers[rawInput.toLowerCase()];
  } else {
    for (const ck of Object.keys(customUsers)) {
      const cu = customUsers[ck];
      if ((cu.username && cu.username.toLowerCase() === rawInput.toLowerCase()) || (cu.email && cu.email.toLowerCase() === rawInput.toLowerCase())) {
        usernameMatchedUser = cu;
        break;
      }
    }
  }

  // Check demo accounts directly for instantaneous response`;

if (!authJs.includes('localStorage.getItem(\'ash_custom_users\')')) {
  authJs = authJs.replace(oldCustomSearch, newCustomSearch);
  console.log('✅ Enhanced handleLogin in js/auth.js with ash_custom_users lookup!');
}

fs.writeFileSync('js/auth.js', authJs, 'utf8');
console.log('✅ Successfully updated js/auth.js!');
