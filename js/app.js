// ============================================================
// AGRI SMART HUB — Main App Router & Dashboard Renderer
// ============================================================

let currentUser = null;
let currentPage = 'dashboard';
let sidebarCollapsed = false;

// ─── BOOT ───
window.addEventListener('DOMContentLoaded', () => {
  initAppSession();
});

async function initAppSession() {
  const hash = window.location.hash || '';
  const search = window.location.search || '';
  const oauthErrorMatch = (hash + '&' + search).match(/error_description=([^&]+)/);
  if (oauthErrorMatch && typeof showToast === 'function') {
    const errMsg = decodeURIComponent(oauthErrorMatch[1].replace(/\+/g, ' '));
    showToast(`Google Sign-In error: ${errMsg}`, 'error', 4000);
    try { window.history.replaceState(null, document.title, window.location.pathname); } catch (_) {}
  }

  const isOAuthRedirect = hash.includes('access_token=') || hash.includes('id_token=') || search.includes('code=');

  if (isOAuthRedirect) {
    const loading = document.getElementById('appLoading');
    if (loading) {
      loading.style.display = 'flex';
      const loadTxt = document.getElementById('loadingText') || loading.querySelector('p');
      if (loadTxt) loadTxt.textContent = 'Verifying Google authentication...';
    }

    try {
      if (window.supabaseClientReady) await window.supabaseClientReady;
      if (window.supabaseClient) {
        const { data: { session } } = await window.supabaseClient.auth.getSession();
        if (session?.user) {
          const u = session.user;
          const meta = u.user_metadata || {};
          const name = meta.full_name || meta.name || (u.email ? u.email.split('@')[0] : 'Google User');
          let pendingRole = '';
          try {
            pendingRole = localStorage.getItem('ash_pending_google_role') || '';
            if (pendingRole) localStorage.removeItem('ash_pending_google_role');
          } catch (_) {}
          const role = meta.role || pendingRole || 'farmer';
          const cleanUsername = (u.email ? u.email.split('@')[0] : 'user').toLowerCase().replace(/[^a-z0-9_]/g, '_');
          const formattedUser = {
            id: u.id,
            email: u.email || '',
            username: cleanUsername,
            name: name,
            role: role,
            auth_provider: 'google',
            mobile: meta.mobile || '+91 9440199999',
            state: meta.state || 'Andhra Pradesh',
            district: meta.district || '',
            farmName: role === 'farmer' ? `${name}'s Farm` : '',
            companyName: role === 'buyer' ? `${name} Trading Co` : '',
            avatar: meta.avatar_url || name.substring(0, 2).toUpperCase(),
            avatarColor: role === 'buyer' ? '#38bdf8' : role === 'expert' ? '#60a5fa' : '#ef4444',
            certCount: role === 'farmer' ? 1 : 0,
            totalSales: 0,
            verified: true,
            last_login_at: new Date().toISOString()
          };

          if (typeof Session !== 'undefined') Session.set('user', formattedUser);
          localStorage.setItem('ash_user', JSON.stringify(formattedUser));
          localStorage.setItem('ash_token', session.access_token);
          currentUser = formattedUser;
          window.currentUser = formattedUser;

          try {
            let saved = JSON.parse(localStorage.getItem('ash_google_accounts') || '[]');
            saved = saved.filter(a => a.email !== formattedUser.email);
            saved.unshift(formattedUser);
            if (saved.length > 5) saved = saved.slice(0, 5);
            localStorage.setItem('ash_google_accounts', JSON.stringify(saved));
          } catch (_) {}

          try {
            window.history.replaceState(null, document.title, window.location.pathname);
          } catch (_) {}

          if (typeof showToast === 'function') {
            showToast(`Google Sign-In successful! Welcome, ${name}! 🌾`, 'success');
          }
        }
      }
    } catch (oauthErr) {
      console.warn('OAuth redirect check notice:', oauthErr);
    }
  }

  currentUser = (typeof Session !== 'undefined') ? Session.get('user') : null;
  if (!currentUser) {
    const saved = localStorage.getItem('ash_user');
    if (saved) {
      try { currentUser = JSON.parse(saved); } catch (_) {}
    }
  }

  const loading = document.getElementById('appLoading');
  const shell = document.getElementById('appShell');
  const loginOverlay = document.getElementById('appAuthOverlay');

  if (!currentUser) {
    if (loading) loading.style.display = 'none';
    if (shell) shell.style.display = 'none';
    if (loginOverlay) {
      loginOverlay.style.display = 'flex';
      if (typeof switchAuthMode === 'function') switchAuthMode('login');
      const userInp = document.getElementById('loginEmail');
      if (userInp) userInp.focus();
    } else {
      showToast('Please sign in to access your account', 'error');
      setTimeout(() => { window.location.href = 'index.html'; }, 1000);
    }
    return;
  }

  if (loginOverlay) loginOverlay.style.display = 'none';
  bootApp();
}

function bootApp() {
  if (!currentUser) {
    currentUser = (typeof Session !== 'undefined') ? Session.get('user') : null;
    if (!currentUser) {
      try { currentUser = JSON.parse(localStorage.getItem('ash_user')); } catch (_) {}
    }
    if (!currentUser && window.currentUser) currentUser = window.currentUser;
  }
  if (!currentUser) {
    const loading = document.getElementById('appLoading');
    const shell = document.getElementById('appShell');
    const loginOverlay = document.getElementById('appAuthOverlay');
    if (loading) loading.style.display = 'none';
    if (shell) shell.style.display = 'none';
    if (loginOverlay) {
      loginOverlay.style.display = 'flex';
      if (typeof switchAuthMode === 'function') switchAuthMode('login');
    }
    return;
  }

  const loading = document.getElementById('appLoading');
  const shell = document.getElementById('appShell');
  const loginOverlay = document.getElementById('appAuthOverlay');
  if (loginOverlay) loginOverlay.style.display = 'none';
  if (loading) loading.style.display = 'none';
  if (shell) shell.style.display = 'flex';

  try { renderSidebar(); } catch(e) { console.warn('renderSidebar warning:', e); }
  try { renderTopbar(); } catch(e) { console.warn('renderTopbar warning:', e); }
  const dest = (currentUser.role === 'buyer') ? 'marketplace' : (currentUser.role === 'admin' ? 'analytics' : 'dashboard');
  try { navigateTo(dest); } catch(e) { console.warn('navigateTo warning:', e); }
  try { initSidebarToggle(); } catch(e) { console.warn('initSidebarToggle warning:', e); }
  try { if (typeof window._afterBoot === 'function') window._afterBoot(); } catch(e) {}
}

// ─── AVATAR HELPER ───
function getAvatarHtml(userObj) {
  if (!userObj) return 'U';
  const name = userObj.name || 'User';
  let avatar = userObj.avatar;
  
  if (avatar && typeof avatar === 'string' && (avatar.startsWith('http://') || avatar.startsWith('https://'))) {
    return `<img src="${avatar}" alt="${name}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block" onerror="this.onerror=null;this.parentElement.textContent='${name.substring(0,2).toUpperCase()}';" />`;
  }
  if (avatar && typeof avatar === 'string' && avatar.includes('<img')) {
    return avatar;
  }
  
  const parts = name.split(' ').filter(Boolean);
  return parts.length > 1 ? (parts[0][0] + parts[1][0]).toUpperCase() : name.substring(0, 2).toUpperCase();
}

// ─── SIDEBAR ───
function renderSidebar() {
  if (!currentUser) {
    try { currentUser = JSON.parse(localStorage.getItem('ash_user')); } catch(_) {}
    if (!currentUser && window.currentUser) currentUser = window.currentUser;
  }
  if (!currentUser) return;
  const role = currentUser.role || 'farmer';
  const ashData = (typeof ASH !== 'undefined' ? ASH : window.ASH) || {};
  const navConfig = ashData.navConfig || {};
  const nav = navConfig[role] || navConfig.farmer || [];
  const t = (k, fb) => (typeof INDIAN_I18N !== 'undefined' ? INDIAN_I18N.t(k, fb) : fb);

  // User Info
  const userEl = document.getElementById('sidebarUser');
  if (userEl) {
    userEl.innerHTML = `
      <div class="user-avatar-sm" style="background:${currentUser.avatarColor||'#ef4444'};overflow:hidden;display:flex;align-items:center;justify-content:center">${getAvatarHtml(currentUser)}</div>
      <div class="user-info-sm">
        <div class="user-name-sm">${currentUser.name}</div>
        <span class="user-role-sm">${capitalize(currentUser.role)}</span>
      </div>
    `;
  }

  // Navigation
  const navEl = document.getElementById('sidebarNav');
  if (!navEl) return;
  let html = '';
  nav.forEach(section => {
    const secTitle = t(section.section.toLowerCase(), section.section);
    html += `<div class="nav-section"><div class="nav-section-title">${secTitle}</div>`;
    section.items.forEach(item => {
      const badge = item.badge ? `<span class="nav-badge">${item.badge}</span>` : '';
      const translatedLabel = t(item.id, item.label);
      html += `
        <button class="nav-link-item ${item.id === currentPage ? 'active' : ''}" id="nav-${item.id}" onclick="navigateTo('${item.id}')">
          <span class="nav-icon">${item.icon}</span>
          <span class="nav-text">${translatedLabel}</span>
          ${badge}
        </button>`;
    });
    html += `</div>`;
  });
  navEl.innerHTML = html;
}

function initSidebarToggle() {
  const btn = document.getElementById('sidebarToggle');
  const sidebar = document.getElementById('sidebar');
  if (!btn || !sidebar) return;
  btn.addEventListener('click', () => {
    sidebarCollapsed = !sidebarCollapsed;
    sidebar.classList.toggle('collapsed', sidebarCollapsed);
    btn.textContent = sidebarCollapsed ? '▶' : '◀';
    document.querySelectorAll('.nav-text, .sidebar-version, .user-info-sm, .nav-section-title').forEach(el => {
      el.style.display = sidebarCollapsed ? 'none' : '';
    });
  });
}

function toggleMobileSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  const open = sidebar.classList.contains('mobile-open');
  sidebar.classList.toggle('mobile-open', !open);
  if (overlay) overlay.style.display = open ? 'none' : 'block';
}

// ─── TOPBAR ───
function renderTopbar() {
  if (!currentUser) {
    try { currentUser = JSON.parse(localStorage.getItem('ash_user')); } catch(_) {}
    if (!currentUser && window.currentUser) currentUser = window.currentUser;
  }
  if (!currentUser) return;
  const avatar = document.getElementById('topbarAvatar');
  if (avatar) {
    avatar.style.overflow = 'hidden';
    const isImg = currentUser.avatar && (currentUser.avatar.startsWith('http') || currentUser.avatar.includes('<img'));
    if (isImg) {
      avatar.innerHTML = getAvatarHtml(currentUser);
      avatar.style.background = 'transparent';
    } else {
      avatar.textContent = getAvatarHtml(currentUser);
      avatar.style.background = `linear-gradient(135deg, ${currentUser.avatarColor||'#ef4444'}, #b91c1c)`;
    }
  }
}

function updateTopbar(title, sub = '') {
  const t = document.getElementById('topbarTitle');
  const s = document.getElementById('topbarSub');
  const localizedTitle = (typeof INDIAN_I18N !== 'undefined') ? INDIAN_I18N.t(currentPage, title) : title;
  if (t) t.textContent = localizedTitle;
  if (s) s.textContent = sub ? `· ${sub}` : '';
}

// ─── ROUTER ───
function navigateTo(page) {
  currentPage = page;

  // Update active nav
  document.querySelectorAll('.nav-link-item').forEach(el => {
    el.classList.toggle('active', el.id === `nav-${page}`);
  });

  // Close mobile sidebar
  document.getElementById('sidebar')?.classList.remove('mobile-open');
  const ov = document.getElementById('sidebarOverlay');
  if (ov) ov.style.display = 'none';

  // Render page
  const content = document.getElementById('pageContent');
  if (!content) return;
  content.innerHTML = '';

  switch(page) {
    case 'dashboard': renderDashboard(content); break;
    case 'ai-detection': renderAIDetection(content); break;
    case 'iot-monitor': renderIoTMonitor(content); break;
    case 'advisor': renderAdvisor(content); break;
    case 'my-products': renderMyProducts(content); break;
    case 'marketplace': renderMarketplace(content); break;
    case 'certificates': renderCertificates(content); break;
    case 'orders': renderOrders(content); break;
    case 'revenue': renderRevenue(content); break;
    case 'market-prices': renderMarketPrices(content); break;
    case 'supply-chain': renderSupplyChain(content); break;
    case 'google-search': if(window.openGoogleSearchModal) window.openGoogleSearchModal(); break;
    case 'community': renderCommunity(content); break;
    case 'notifications': renderNotifications(content); break;
    case 'analytics': renderAnalytics(content); break;
    case 'manage-farmers': renderManageFarmers(content); break;
    case 'manage-buyers': renderManageBuyers(content); break;
    case 'approve-certs': renderApproveCerts(content); break;
    case 'manage-orders': renderOrders(content); break;
    case 'profile': renderProfile(content); break;
    case 'verify-cert': renderVerifyCert(content); break;
    case 'consultations': renderConsultations(content); break;
    case 'reports': renderReports(content); break;
    case 'database': renderDatabaseStudio(content); break;
    default: renderDashboard(content);
  }
}

// ─── DASHBOARD (Farmer) ───
function renderDashboard(container) {
  if (!currentUser) {
    try { currentUser = JSON.parse(localStorage.getItem('ash_user')); } catch(_) {}
    if (!currentUser && window.currentUser) currentUser = window.currentUser;
  }
  if (!currentUser) {
    initAppSession();
    return;
  }
  const role = currentUser.role || 'farmer';
  updateTopbar('Dashboard', `Good ${getGreeting()}, ${(currentUser.name || 'Farmer').split(' ')[0]}!`);

  if (role === 'admin') { renderAdminDashboard(container); return; }
  if (role === 'buyer') { renderBuyerDashboard(container); return; }
  if (role === 'expert') { renderExpertDashboard(container); return; }

  // Farmer Dashboard
  container.innerHTML = `
    <!-- Weather + Quick Actions -->
    <div class="weather-widget glass-card" style="margin-bottom:24px" id="weatherWidget">
      <div class="weather-big-icon" id="weatherIcon">⛅</div>
      <div class="weather-main">
        <div class="weather-big-temp" id="weatherTemp">--°C</div>
        <div class="weather-condition" id="weatherCond">Loading…</div>
        <div class="weather-location">📍 ${currentUser.district || 'Coimbatore'}, ${currentUser.state}</div>
      </div>
      <div class="weather-details-grid">
        <div class="weather-detail-item"><div class="weather-detail-label">Humidity</div><div class="weather-detail-value" id="wHumidity">--</div></div>
        <div class="weather-detail-item"><div class="weather-detail-label">Wind</div><div class="weather-detail-value" id="wWind">--</div></div>
        <div class="weather-detail-item"><div class="weather-detail-label">Rainfall</div><div class="weather-detail-value" id="wRain">--</div></div>
        <div class="weather-detail-item"><div class="weather-detail-label">UV Index</div><div class="weather-detail-value" id="wUV">--</div></div>
      </div>
    </div>

    <!-- Metrics -->
    <div class="dashboard-grid" id="metricsGrid"></div>

    <!-- Quick Actions -->
    <div class="glass-card" style="margin-bottom:24px;padding:20px">
      <h3 style="font-size:.875rem;font-weight:700;margin-bottom:16px;color:var(--text-muted);text-transform:uppercase;letter-spacing:.08em">Quick Actions</h3>
      <div style="display:flex;gap:12px;flex-wrap:wrap">
        ${[
          {icon:'🔬',label:'Scan Crop',page:'ai-detection'},
          {icon:'📡',label:'IoT Monitor',page:'iot-monitor'},
          {icon:'🏅',label:'New Certificate',page:'certificates'},
          {icon:'🛒',label:'List Product',page:'my-products'},
          {icon:'📈',label:'Market Prices',page:'market-prices'},
          {icon:'🤖',label:'AI Advisor',page:'advisor'}
        ].map(a => `
          <button onclick="navigateTo('${a.page}')" style="display:flex;align-items:center;gap:8px;padding:10px 16px;background:rgba(239,68,68,0.1);border:1px solid var(--border);border-radius:var(--radius-full);color:#f87171;font-family:Outfit,sans-serif;font-size:.8rem;font-weight:600;cursor:pointer;transition:var(--transition)" onmouseover="this.style.background='rgba(239,68,68,0.2)'" onmouseout="this.style.background='rgba(239,68,68,0.1)'">
            <span>${a.icon}</span><span>${a.label}</span>
          </button>
        `).join('')}
      </div>
    </div>

    <!-- Charts Row -->
    <div class="chart-grid" style="margin-bottom:24px">
      <div class="chart-card">
        <div class="chart-card-title">Revenue (Last 7 Days) <span style="font-size:.7rem;font-weight:500;color:var(--text-muted)">₹</span></div>
        <div class="chart-canvas-wrap" style="position:relative;height:200px"><canvas id="revenueChart" class="chart-canvas" height="200"></canvas></div>
      </div>
      <div class="chart-card">
        <div class="chart-card-title">Crop Health Trend</div>
        <div class="chart-canvas-wrap" style="position:relative;height:200px"><canvas id="healthChart" class="chart-canvas" height="200"></canvas></div>
      </div>
    </div>

    <!-- Recent Notifications -->
    <div class="glass-card" style="margin-bottom:24px;padding:20px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <h3 style="font-size:.9rem;font-weight:700">Recent Notifications</h3>
        <button onclick="navigateTo('notifications')" style="font-size:.75rem;color:#f87171;background:none;border:none;cursor:pointer;font-family:Outfit,sans-serif">View All →</button>
      </div>
      <div id="dashNotifs"></div>
    </div>

    <!-- Market Prices Preview -->
    <div class="glass-card" style="padding:20px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <h3 style="font-size:.9rem;font-weight:700">📈 Today's Market Prices</h3>
        <button onclick="navigateTo('market-prices')" style="font-size:.75rem;color:#f87171;background:none;border:none;cursor:pointer;font-family:Outfit,sans-serif">View All →</button>
      </div>
      <table class="price-table">
        <thead><tr><th>Crop</th><th>Price</th><th>Change</th><th>Market</th></tr></thead>
        <tbody>
          ${ASH.marketPrices.slice(0,5).map(p => `
            <tr>
              <td>${p.emoji} ${p.crop}</td>
              <td style="font-weight:700">₹${p.price.toLocaleString()}</td>
              <td class="${p.change>=0?'price-up-td':'price-down-td'}">${p.change>=0?'▲':'▼'} ${Math.abs(p.change)}%</td>
              <td style="color:var(--text-muted);font-size:.75rem">${p.market}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;

  // Simulate weather
  if (typeof simulateWeather === 'function') simulateWeather();
  if (typeof renderDashboardMetrics === 'function') renderDashboardMetrics();
  if (typeof renderDashNotifs === 'function') renderDashNotifs();
  if (typeof renderRevenueChart === 'function') {
    try { renderRevenueChart(); } catch (e) { console.warn('Revenue chart warning:', e); }
  }
  if (typeof renderHealthTrendChart === 'function') {
    try { renderHealthTrendChart(); } catch (e) { console.warn('Health chart warning:', e); }
  }
}

function renderDashboardMetrics() {
  const grid = document.getElementById('metricsGrid');
  if (!grid) return;
  const isNaidu = currentUser.username === 'naidu' || currentUser.username === 'sanjay';
  const totalRev = isNaidu ? 540000 : (currentUser.totalSales || 284500);

  const metrics = [
    { icon: '💰', label: 'Total Revenue', value: fmtCurrency(totalRev), change: '+24.5%', changeType: 'up', color: '#ef4444', sub: 'APMC & Export Realized' },
    { icon: '📦', label: 'Orders Received', value: '23', change: '5 in transit', changeType: 'up', color: '#f87171', sub: 'ITC & FreshMart Dispatches' },
    { icon: '🏅', label: 'Quality Certificates', value: String(currentUser.certCount || (isNaidu ? 22 : 18)), change: 'APEDA Verified', changeType: 'neu', color: '#f59e0b', sub: 'NPOP & Jaivik Bharat (FSSAI)' },
    { icon: '🌾', label: 'Active Crops', value: isNaidu ? 'Turmeric & Rice' : 'Tomato & Maize', change: 'Grade A+', changeType: 'up', color: '#ef4444', sub: isNaidu ? '25 Acres Cultivated' : '12.5 Acres Cultivated' },
    { icon: '⭐', label: 'Farmer Rating', value: String(currentUser.rating || 4.95) + ' / 5', change: 'Top 1% Farmer', changeType: 'up', color: '#f59e0b', sub: '47 Verified Buyer Reviews' },
    { icon: '🌡️', label: 'IoT Soil & Vitality', value: '88%', change: '+4.2%', changeType: 'up', color: '#ef4444', sub: 'NPK & Moisture Calibrated' }
  ];

  grid.innerHTML = metrics.map(m => `
    <div class="metric-card" style="background:rgba(14,14,22,0.9);border:1.5px solid rgba(239,68,68,0.22);box-shadow:0 8px 24px rgba(0,0,0,0.6);position:relative;overflow:hidden">
      <div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:linear-gradient(90deg,#ef4444,#ff3366)"></div>
      <div class="metric-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <span class="metric-icon" style="font-size:1.4rem">${m.icon}</span>
        <span class="metric-change" style="background:rgba(239,68,68,0.15);color:#f87171;border:1px solid rgba(239,68,68,0.3);font-size:0.7rem;font-weight:700;padding:2px 8px;border-radius:99px">${m.change}</span>
      </div>
      <div class="metric-value" style="font-size:1.65rem;font-weight:900;color:#ffffff;letter-spacing:-0.02em;margin-bottom:4px">${m.value}</div>
      <div class="metric-label" style="font-size:0.75rem;color:#fecaca;font-weight:600">${m.label}</div>
      <div class="metric-sub" style="font-size:0.68rem;color:#9ca3af;margin-top:2px">${m.sub}</div>
    </div>
  `).join('');
}

function renderDashNotifs() {
  const el = document.getElementById('dashNotifs');
  if (!el) return;
  el.innerHTML = ASH.notifications.slice(0,3).map(n => `
    <div class="notif-item ${n.unread ? 'unread' : ''}" style="margin-bottom:8px">
      <div class="notif-icon">${n.icon}</div>
      <div class="notif-body">
        <div class="notif-title">${n.title}</div>
        <div class="notif-desc">${n.desc}</div>
        <div class="notif-time">${n.time}</div>
      </div>
      ${n.unread ? '<div class="notif-dot"></div>' : ''}
    </div>
  `).join('');
}

// ─── ADMIN DASHBOARD ───
function renderAdminDashboard(container) {
  updateTopbar('Admin Dashboard', 'System Overview');
  const farmers = ASH.allFarmers;
  container.innerHTML = `
    <div class="dashboard-grid" style="margin-bottom:24px">
      ${[
        {icon:'🧑‍🌾',label:'Total Farmers',value:'50,248',change:'+124 today',color:'#ef4444'},
        {icon:'🛒',label:'Total Buyers',value:'1,284',change:'+18 today',color:'#b91c1c'},
        {icon:'📦',label:'Active Orders',value:'3,847',change:'↑ 12%',color:'#f59e0b'},
        {icon:'🏅',label:'Certs Issued',value:'18,492',change:'7 pending',color:'#7c3aed'},
        {icon:'💰',label:'Platform Revenue',value:'₹4.2Cr',change:'+22% MoM',color:'#06b6d4'},
        {icon:'🔬',label:'AI Scans Today',value:'2,847',change:'98.4% accuracy',color:'#ef4444'}
      ].map(m => `
        <div class="metric-card" style="--card-color:${m.color}">
          <div class="metric-header"><span class="metric-icon">${m.icon}</span><span class="metric-change change-up">${m.change}</span></div>
          <div class="metric-value">${m.value}</div>
          <div class="metric-label">${m.label}</div>
        </div>
      `).join('')}
    </div>

    <div class="chart-grid" style="margin-bottom:24px">
      <div class="chart-card">
        <div class="chart-card-title">Platform Growth</div>
        <div class="chart-canvas-wrap" style="position:relative;height:200px"><canvas id="adminGrowthChart" height="200"></canvas></div>
      </div>
      <div class="chart-card">
        <div class="chart-card-title">Revenue Distribution</div>
        <div class="chart-canvas-wrap" style="position:relative;height:200px"><canvas id="adminRevChart" height="200"></canvas></div>
      </div>
    </div>

    <div class="glass-card" style="padding:20px;margin-bottom:24px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <h3 style="font-size:.9rem;font-weight:700">🧑‍🌾 Recent Farmers</h3>
        <button onclick="navigateTo('manage-farmers')" style="font-size:.75rem;color:#f87171;background:none;border:none;cursor:pointer;font-family:Outfit,sans-serif">Manage All →</button>
      </div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>ID</th><th>Name</th><th>State</th><th>Crop</th><th>Certs</th><th>Revenue</th><th>Status</th></tr></thead>
          <tbody>
            ${farmers.map(f => `
              <tr>
                <td><span style="font-family:'JetBrains Mono',monospace;font-size:.7rem;color:var(--text-muted)">${f.id}</span></td>
                <td style="font-weight:600">${f.name}</td>
                <td>${f.state}</td>
                <td>🌾 ${f.crop}</td>
                <td>🏅 ${f.certs}</td>
                <td style="font-weight:700;color:#f87171">${f.revenue}</td>
                <td><span class="status-badge status-${f.status}">${f.status === 'active' ? '✅ Active' : '⏳ Pending'}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="glass-card" style="padding:20px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <h3 style="font-size:.9rem;font-weight:700">🏅 Pending Certificate Approvals (${ASH.pendingCerts.length})</h3>
        <button onclick="navigateTo('approve-certs')" style="font-size:.75rem;color:#f87171;background:none;border:none;cursor:pointer;font-family:Outfit,sans-serif">View All →</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px">
        ${ASH.pendingCerts.map(c => `
          <div style="display:flex;align-items:center;gap:16px;padding:12px;background:rgba(239,68,68,0.04);border:1px solid var(--border);border-radius:var(--radius-sm)">
            <span style="font-family:'JetBrains Mono',monospace;font-size:.7rem;color:var(--text-muted)">${c.id}</span>
            <span style="font-weight:600;flex:1">${c.farmer}</span>
            <span>🌾 ${c.crop}</span>
            <span class="cert-grade-badge" style="font-size:.7rem;padding:2px 8px;background:rgba(239,68,68,0.15);color:#f87171;border-radius:var(--radius-full)">Grade ${c.grade}</span>
            <span style="font-size:.8rem;font-weight:700;color:#f87171">${c.score}%</span>
            <button class="btn-xs" onclick="approveCert('${c.id}',this)">✅ Approve</button>
            <button class="btn-xs danger" onclick="rejectCert('${c.id}',this)">❌ Reject</button>
          </div>
        `).join('')}
      </div>
    </div>
  `;
  setTimeout(() => {
    if (typeof renderAdminCharts === 'function') {
      try { renderAdminCharts(); } catch(e) { console.warn('Admin charts warning:', e); }
    }
  }, 100);
}

// ─── BUYER DASHBOARD ───
function renderBuyerDashboard(container) {
  updateTopbar('Buyer Dashboard', `Welcome, ${currentUser.name.split(' ')[0]}!`);
  container.innerHTML = `
    <div class="dashboard-grid" style="margin-bottom:24px">
      ${[
        {icon:'📦',label:'Active Orders',value:'4',change:'2 in transit',color:'#ef4444'},
        {icon:'✅',label:'Completed Orders',value:'28',change:'This month',color:'#b91c1c'},
        {icon:'💰',label:'Total Spent',value:'₹1.84L',change:'+₹12,400 this week',color:'#f59e0b'},
        {icon:'⭐',label:'Avg Quality Score',value:'94%',change:'Excellent',color:'#7c3aed'}
      ].map(m => `
        <div class="metric-card" style="--card-color:${m.color}">
          <div class="metric-header"><span class="metric-icon">${m.icon}</span><span class="metric-change change-up">${m.change}</span></div>
          <div class="metric-value">${m.value}</div>
          <div class="metric-label">${m.label}</div>
        </div>
      `).join('')}
    </div>
    <div class="glass-card" style="padding:20px;margin-bottom:24px">
      <h3 style="font-size:.9rem;font-weight:700;margin-bottom:16px">🛒 Featured Products</h3>
      <div class="products-grid" id="buyerProducts"></div>
    </div>
  `;
  renderBuyerProducts();
}

function renderBuyerProducts() {
  const grid = document.getElementById('buyerProducts');
  if (!grid) return;
  grid.innerHTML = ASH.products.slice(0,6).map(p => buildProductCard(p)).join('');
}

// ─── EXPERT DASHBOARD ───
function renderExpertDashboard(container) {
  updateTopbar('Expert Dashboard', `Dr. ${currentUser.name.split(' ').pop()}`);
  container.innerHTML = `
    <div class="dashboard-grid" style="margin-bottom:24px">
      ${[
        {icon:'📋',label:'Consultations',value:'342',change:'+8 today',color:'#2563eb'},
        {icon:'🏅',label:'Certs Reviewed',value:'89',change:'7 pending',color:'#ef4444'},
        {icon:'👥',label:'Community Posts',value:'156',change:'12 unanswered',color:'#b91c1c'},
        {icon:'⭐',label:'Expert Rating',value:'4.9/5',change:'Excellent',color:'#f59e0b'}
      ].map(m => `
        <div class="metric-card" style="--card-color:${m.color}">
          <div class="metric-header"><span class="metric-icon">${m.icon}</span><span class="metric-change change-up">${m.change}</span></div>
          <div class="metric-value">${m.value}</div>
          <div class="metric-label">${m.label}</div>
        </div>
      `).join('')}
    </div>
    <div class="glass-card" style="padding:20px;margin-bottom:24px">
      <h3 style="font-size:.9rem;font-weight:700;margin-bottom:16px">📋 Pending Certificate Reviews</h3>
      ${ASH.pendingCerts.map(c => `
        <div style="display:flex;align-items:center;gap:16px;padding:12px;background:rgba(239,68,68,0.04);border:1px solid var(--border);border-radius:var(--radius-sm);margin-bottom:8px">
          <span style="font-family:'JetBrains Mono',monospace;font-size:.7rem;color:var(--text-muted)">${c.id}</span>
          <span style="font-weight:600;flex:1">${c.farmer} — ${c.crop}</span>
          <span style="font-size:.8rem;font-weight:700;color:#f87171">${c.score}% Health</span>
          <button class="btn-xs" onclick="approveCert('${c.id}',this)">✅ Approve</button>
          <button class="btn-xs danger">❌ Reject</button>
        </div>
      `).join('')}
    </div>
  `;
}

// ─── MANAGE FARMERS ───
function renderManageFarmers(container) {
  updateTopbar('Manage Farmers', 'All registered farmers');
  container.innerHTML = `
    <div class="glass-card" style="padding:20px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <h3>🧑‍🌾 All Farmers (${ASH.allFarmers.length})</h3>
        <button class="btn-xs">+ Add Farmer</button>
      </div>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>ID</th><th>Name</th><th>State</th><th>Primary Crop</th><th>Certificates</th><th>Revenue</th><th>Joined</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${ASH.allFarmers.map(f => `<tr>
              <td style="font-family:'JetBrains Mono',monospace;font-size:.7rem;color:var(--text-muted)">${f.id}</td>
              <td style="font-weight:600">${f.name}</td><td>${f.state}</td>
              <td>🌾 ${f.crop}</td><td>🏅 ${f.certs}</td>
              <td style="color:#f87171;font-weight:700">${f.revenue}</td>
              <td style="color:var(--text-muted);font-size:.75rem">${f.joined}</td>
              <td><span class="status-badge status-${f.status}">${f.status === 'active' ? '✅ Active' : '⏳ Pending'}</span></td>
              <td><button class="btn-xs">View</button> <button class="btn-xs danger" style="margin-left:4px">Block</button></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderManageBuyers(container) {
  updateTopbar('Manage Buyers', 'All registered buyers');
  container.innerHTML = `
    <div class="glass-card" style="padding:20px">
      <h3 style="margin-bottom:16px">🛒 All Buyers</h3>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>ID</th><th>Name</th><th>Company</th><th>State</th><th>Orders</th><th>Total Spent</th><th>Status</th></tr></thead>
          <tbody>
            <tr><td style="font-family:'JetBrains Mono',monospace;font-size:.7rem">B-001</td><td style="font-weight:600">Priya Krishnaswamy</td><td>FreshMart Organics</td><td>Karnataka</td><td>32</td><td style="color:#f87171;font-weight:700">₹1.84L</td><td><span class="status-badge status-active">✅ Active</span></td></tr>
            <tr><td style="font-family:'JetBrains Mono',monospace;font-size:.7rem">B-002</td><td style="font-weight:600">Arun Kumar</td><td>AgriTrade Co.</td><td>Tamil Nadu</td><td>18</td><td style="color:#f87171;font-weight:700">₹92K</td><td><span class="status-badge status-active">✅ Active</span></td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderApproveCerts(container) {
  updateTopbar('Certificate Approvals', 'Pending expert review');
  container.innerHTML = `
    <div class="glass-card" style="padding:20px">
      <h3 style="margin-bottom:16px">🏅 Pending Certificates (${ASH.pendingCerts.length})</h3>
      <div style="display:flex;flex-direction:column;gap:12px" id="pendingCertsList">
        ${ASH.pendingCerts.map(c => `
          <div style="display:flex;align-items:center;gap:16px;padding:16px;background:rgba(239,68,68,0.04);border:1px solid var(--border);border-radius:var(--radius-md)">
            <div style="flex:1">
              <div style="font-family:'JetBrains Mono',monospace;font-size:.7rem;color:var(--text-muted)">${c.id}</div>
              <div style="font-weight:700;margin:4px 0">${c.farmer} — ${c.crop}</div>
              <div style="font-size:.75rem;color:var(--text-muted)">${c.date}</div>
            </div>
            <div style="text-align:center">
              <div style="font-size:1.2rem;font-weight:800;color:#f87171">${c.score}%</div>
              <div style="font-size:.65rem;color:var(--text-muted)">Health Score</div>
            </div>
            <span style="padding:4px 12px;background:rgba(239,68,68,0.15);color:#f87171;border-radius:var(--radius-full);font-size:.75rem;font-weight:700">Grade ${c.grade}</span>
            <div style="display:flex;gap:8px">
              <button class="btn-xs" onclick="approveCert('${c.id}',this)">✅ Approve</button>
              <button class="btn-xs danger" onclick="rejectCert('${c.id}',this)">❌ Reject</button>
              <button class="btn-xs" onclick="navigateTo('certificates')">👁 Preview</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// ─── ORDERS ───
function renderOrders(container) {
  updateTopbar('Orders', currentUser.role === 'farmer' ? 'Orders received' : 'My orders');
  const orders = [
    { id: 'ORD-2025071001', product: '🍅 Organic Tomatoes (50kg)', buyer: 'Priya Krishnaswamy', date: 'Jul 9, 2025', amount: '₹2,250', status: 'pending' },
    { id: 'ORD-2025070901', product: '🍌 Robusta Banana (30 doz)', buyer: 'Arun Kumar', date: 'Jul 9, 2025', amount: '₹1,200', status: 'active' },
    { id: 'ORD-2025070801', product: '🌽 Sweet Corn (100kg)', buyer: 'Retail Mart', date: 'Jul 8, 2025', amount: '₹2,200', status: 'active' },
    { id: 'ORD-2025070701', product: '🥦 Broccoli (20kg)', buyer: 'Green Foods', date: 'Jul 7, 2025', amount: '₹1,600', status: 'completed' }
  ];
  container.innerHTML = `
    <div class="glass-card" style="padding:20px">
      <h3 style="margin-bottom:16px">📦 Orders (${orders.length})</h3>
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>Order ID</th><th>Product</th><th>${currentUser.role === 'farmer' ? 'Buyer' : 'Farmer'}</th><th>Date</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${orders.map(o => `<tr>
              <td style="font-family:'JetBrains Mono',monospace;font-size:.7rem;color:var(--text-muted)">${o.id}</td>
              <td style="font-weight:600">${o.product}</td>
              <td>${o.buyer}</td>
              <td style="color:var(--text-muted);font-size:.75rem">${o.date}</td>
              <td style="font-weight:700;color:#f87171">${o.amount}</td>
              <td><span class="status-badge status-${o.status}">${o.status === 'pending' ? '⏳ Pending' : o.status === 'active' ? '🚛 In Transit' : '✅ Delivered'}</span></td>
              <td><button class="btn-xs" onclick="navigateTo('supply-chain')">🗺️ Track</button></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// ─── REVENUE ───
function renderRevenue(container) {
  updateTopbar('Revenue Analytics', 'Financial performance');
  container.innerHTML = `
    <div class="dashboard-grid" style="margin-bottom:24px">
      ${[
        {icon:'💰',label:'Total Revenue',value:fmtCurrency(currentUser.totalSales||284500),change:'+22%',color:'#ef4444'},
        {icon:'📅',label:'This Month',value:'₹42,800',change:'+18%',color:'#b91c1c'},
        {icon:'📦',label:'Orders Completed',value:'23',change:'+3',color:'#f59e0b'},
        {icon:'⭐',label:'Avg Order Value',value:'₹12,370',change:'+8%',color:'#7c3aed'}
      ].map(m => `
        <div class="metric-card" style="--card-color:${m.color}">
          <div class="metric-header"><span class="metric-icon">${m.icon}</span><span class="metric-change change-up">${m.change}</span></div>
          <div class="metric-value">${m.value}</div>
          <div class="metric-label">${m.label}</div>
        </div>
      `).join('')}
    </div>
    <div class="chart-grid">
      <div class="chart-card"><div class="chart-card-title">Monthly Revenue</div><div class="chart-canvas-wrap" style="position:relative;height:210px"><canvas id="monthlyRevChart" height="210"></canvas></div></div>
      <div class="chart-card"><div class="chart-card-title">Revenue by Crop</div><div class="chart-canvas-wrap" style="position:relative;height:210px"><canvas id="cropRevChart" height="210"></canvas></div></div>
    </div>
  `;
  setTimeout(() => {
    if (typeof renderMonthlyChart === 'function') {
      try { renderMonthlyChart(); } catch(e) {}
    }
    if (typeof renderCropPieChart === 'function') {
      try { renderCropPieChart(); } catch(e) {}
    }
  }, 100);
}

// ─── MARKET PRICES ───
function renderMarketPrices(container) {
  updateTopbar('Live India Market', 'Real-time APMC Mandi rates & e-NAM intelligence');

  const curState = window.currentMarketState || (window.liveLocationState && window.liveLocationState.state) || 'Andhra Pradesh';
  const stDataMap = (typeof INDIAN_STATE_MARKET_DATA !== 'undefined' ? INDIAN_STATE_MARKET_DATA : (window.INDIAN_STATE_MARKET_DATA || {}));
  const activeData = stDataMap[curState] || {
    primaryCrop: 'Guntur Teja Chilli',
    unit: '₹/Qtl',
    modalPrice: 21500,
    trendPct: '+14.2%',
    activeMandis: 'Guntur Yard, Madanapalle, Tirupati, Adoni',
    arrivals: '14,200 Qtl/day'
  };

  container.innerHTML = `
    <!-- Live Location & Nearest Mandi Bar -->
    <div style="margin-bottom:16px;padding:12px 18px;border-radius:12px;background:rgba(10,10,15,0.9);border:1px solid rgba(239,68,68,0.25);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
      <div class="live-loc-badge" onclick="window.detectLiveLocation(() => renderMarketPrices(container))" style="cursor:pointer;color:#fecaca;font-size:0.8rem;font-weight:600;display:flex;align-items:center">
        <span>📍 <strong>${window.liveLocationState.city}, ${curState}</strong> • Nearest APMC: <strong>${activeData.activeMandis.split(',')[0]}</strong> (${window.liveLocationState.mandiDistance || 12} km)</span>
      </div>
      <div style="display:flex;gap:8px">
        <button onclick="window.detectLiveLocation(() => renderMarketPrices(container))" style="padding:6px 12px;border-radius:8px;background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.3);color:#f87171;font-size:0.75rem;font-weight:700;cursor:pointer">
          📍 Refresh GPS
        </button>
        <button onclick="window.openGoogleSearchModal()" style="padding:6px 12px;border-radius:8px;background:linear-gradient(135deg,#ef4444,#b91c1c);border:none;color:#fff;font-size:0.75rem;font-weight:700;cursor:pointer">
          🔍 Search Google
        </button>
      </div>
    </div>

    <!-- State Filter Toolbar -->
    <div style="margin-bottom:18px;padding:14px 18px;border-radius:14px;background:rgba(14,14,20,0.95);border:1px solid rgba(239,68,68,0.25);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px">
      <div style="display:flex;align-items:center;gap:10px">
        <span style="font-size:1.4rem">🇮🇳</span>
        <div>
          <div style="font-size:.85rem;font-weight:800;color:#ffffff">State-Wise Mandi Benchmark Filter</div>
          <div style="font-size:.7rem;color:rgba(254,202,202,0.7)">Switch state to view authentic local APMC rates, arrivals & 30-day price trend</div>
        </div>
      </div>

      <div style="display:flex;align-items:center;gap:10px">
        <label style="font-size:.75rem;font-weight:700;color:#fca5a5">State:</label>
        <select id="marketStateSelect" onchange="window.switchMarketState(this.value)" style="padding:8px 14px;border-radius:10px;background:#050508;border:1px solid rgba(239,68,68,0.4);color:#ffffff;font-weight:700;font-size:.82rem;font-family:'Outfit',sans-serif;outline:none;cursor:pointer">
          <option value="Andhra Pradesh" ${curState === 'Andhra Pradesh' ? 'selected' : ''}>🌾 Andhra Pradesh (Guntur / Tirupati)</option>
          <option value="Tamil Nadu" ${curState === 'Tamil Nadu' ? 'selected' : ''}>🌱 Tamil Nadu (Erode / Coimbatore)</option>
          <option value="Maharashtra" ${curState === 'Maharashtra' ? 'selected' : ''}>🧅 Maharashtra (Lasalgaon / Vashi)</option>
          <option value="Karnataka" ${curState === 'Karnataka' ? 'selected' : ''}>🍅 Karnataka (Kolar / Davanagere)</option>
          <option value="Punjab" ${curState === 'Punjab' ? 'selected' : ''}>🌾 Punjab (Khanna / Ludhiana)</option>
          <option value="Gujarat" ${curState === 'Gujarat' ? 'selected' : ''}>🌿 Gujarat (Unjha / Rajkot)</option>
          <option value="Madhya Pradesh" ${curState === 'Madhya Pradesh' ? 'selected' : ''}>🌱 Madhya Pradesh (Neemuch / Indore)</option>
          <option value="Delhi" ${curState === 'Delhi' ? 'selected' : ''}>🏛️ Delhi NCR (Azadpur Central)</option>
          <option value="Uttar Pradesh" ${curState === 'Uttar Pradesh' ? 'selected' : ''}>🥔 Uttar Pradesh (Agra / Kanpur)</option>
        </select>
      </div>
    </div>

    <!-- Active State Metrics Overview Cards -->
    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:12px;margin-bottom:20px">
      <div class="glass-card" style="padding:12px 16px;background:rgba(10,10,15,0.8);border-color:rgba(239,68,68,0.2)">
        <div style="font-size:.68rem;color:#9ca3af;text-transform:uppercase;font-weight:700">Active Mandis</div>
        <div id="stateActiveMandis" style="font-weight:800;font-size:.82rem;color:#ffffff;margin-top:3px">${activeData.activeMandis}</div>
      </div>
      <div class="glass-card" style="padding:12px 16px;background:rgba(10,10,15,0.8);border-color:rgba(239,68,68,0.2)">
        <div style="font-size:.68rem;color:#9ca3af;text-transform:uppercase;font-weight:700">Daily Arrival Volume</div>
        <div id="stateDailyArrivals" style="font-weight:800;font-size:.85rem;color:#fca5a5;margin-top:3px">${activeData.arrivals}</div>
      </div>
      <div class="glass-card" style="padding:12px 16px;background:rgba(10,10,15,0.8);border-color:rgba(239,68,68,0.2)">
        <div style="font-size:.68rem;color:#9ca3af;text-transform:uppercase;font-weight:700">Modal Benchmark Rate</div>
        <div id="stateBenchmarkRate" style="font-weight:800;font-size:.85rem;color:#4ade80;margin-top:3px">₹${activeData.modalPrice ? activeData.modalPrice.toLocaleString('en-IN') : '21,500'} ${activeData.unit} (${activeData.trendPct})</div>
      </div>
    </div>

    <!-- Live Market Widget Container -->
    <div id="appLiveMarketContainer" style="margin-bottom:24px"></div>

    <!-- Charts Row -->
    <div class="chart-grid">
      <div class="chart-card" style="background:rgba(12,12,18,0.9);border:1px solid rgba(239,68,68,0.2)">
        <div class="chart-card-title" id="priceTrendTitle" style="color:#ffffff;font-weight:800">📊 Price Trend — ${curState} Benchmark (30-Day Analysis)</div>
        <div class="chart-canvas-wrap" style="position:relative;height:220px"><canvas id="priceTrendChart" height="220"></canvas></div>
      </div>
      <div class="chart-card" style="background:rgba(12,12,18,0.9);border:1px solid rgba(239,68,68,0.2)">
        <div class="chart-card-title" id="demandChartTitle" style="color:#ffffff;font-weight:800">📈 e-NAM Mandi Demand — ${curState} (Next 7 Days)</div>
        <div class="chart-canvas-wrap" style="position:relative;height:220px"><canvas id="demandChart" height="220"></canvas></div>
      </div>
    </div>
  `;

  if (window.renderLiveMarketWidget) {
    window.renderLiveMarketWidget('appLiveMarketContainer');
  }
  setTimeout(() => {
    if (typeof renderPriceTrendChart === 'function') renderPriceTrendChart(curState);
    if (typeof renderDemandChart === 'function') renderDemandChart(curState);
  }, 100);
}

// ─── ADVISOR ───
function renderAdvisor(container) {
  updateTopbar('Smart AI Advisor', 'Personalized crop recommendations');
  container.innerHTML = `
    <div style="max-width:800px">
      <div class="glass-card" style="padding:24px;margin-bottom:24px;background:linear-gradient(135deg,rgba(239,68,68,0.1),rgba(185,28,28,0.08));border-color:rgba(239,68,68,0.25)">
        <div style="display:flex;align-items:center;gap:16px;margin-bottom:16px">
          <div style="font-size:2.5rem">🤖</div>
          <div>
            <h2 style="font-size:1.1rem;font-weight:800">AI Smart Advisor</h2>
            <p style="font-size:.8rem;color:var(--text-muted)">Powered by Machine Learning • Updated daily based on your farm data</p>
          </div>
        </div>
        <p style="font-size:.875rem;color:var(--text-secondary);line-height:1.7">
          Based on your <strong>Black Soil</strong>, <strong>Drip Irrigation</strong>, and current weather in <strong>${currentUser.state}</strong>, here are today's personalized recommendations:
        </p>
      </div>
      ${ASH.advisorRecs.map(r => `
        <div class="glass-card" style="padding:20px;margin-bottom:16px;border-left:3px solid ${r.priority==='high'?'#f87171':r.priority==='medium'?'var(--amber-400)':'var(--text-muted)'}">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
            <span style="font-size:.85rem;font-weight:700">${r.category}</span>
            <span style="font-size:.65rem;font-weight:700;padding:2px 8px;border-radius:var(--radius-full);background:${r.priority==='high'?'rgba(239,68,68,0.15)':r.priority==='medium'?'rgba(251,191,36,0.15)':'rgba(107,114,128,0.15)'};color:${r.priority==='high'?'#f87171':r.priority==='medium'?'var(--amber-400)':'var(--text-muted)'}">${r.priority.toUpperCase()}</span>
          </div>
          <p style="font-size:.875rem;color:var(--text-secondary);line-height:1.7">${r.rec}</p>
        </div>
      `).join('')}
      <div class="glass-card" style="padding:20px">
        <h3 style="font-size:.9rem;font-weight:700;margin-bottom:12px">💬 Ask AI Anything</h3>
        <div style="display:flex;gap:12px">
          <input type="text" id="advisorInput" placeholder="E.g. What fertilizer is best for tomatoes in black soil?" style="flex:1" />
          <button onclick="askAdvisor()" style="padding:10px 20px;background:linear-gradient(135deg,#ef4444,var(--teal-600));border:none;border-radius:var(--radius-sm);color:white;font-family:Outfit,sans-serif;font-weight:600;cursor:pointer">Ask 🤖</button>
        </div>
        <div id="advisorResponse" style="margin-top:16px;display:none"></div>
      </div>
    </div>
  `;
}

function askAdvisor() {
  const input = document.getElementById('advisorInput');
  const resp = document.getElementById('advisorResponse');
  if (!input.value.trim()) return;
  resp.style.display = 'block';
  resp.innerHTML = `<div style="color:var(--text-muted);font-size:.8rem">🤖 Analyzing your question…</div>`;
  setTimeout(() => {
    resp.innerHTML = `
      <div style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);border-radius:var(--radius-md);padding:16px">
        <div style="font-size:.7rem;color:#f87171;font-weight:600;margin-bottom:8px">🤖 AI ADVISOR RESPONSE</div>
        <p style="font-size:.875rem;color:var(--text-secondary);line-height:1.7">
          Based on your question about "<em>${input.value}</em>" and your farm profile (Black soil, Drip irrigation, Tamil Nadu climate):<br><br>
          For optimal results, apply <strong>NPK 19:19:19 @ 5kg/acre</strong> as base dose, then switch to <strong>Potassium Nitrate 13:0:45 @ 3kg/acre</strong> during fruiting stage. Ensure soil pH is between 6.0-7.0 for maximum nutrient uptake. With your current drip system, fertigation is recommended for 70% efficiency improvement.
        </p>
        <div style="margin-top:12px;font-size:.75rem;color:var(--text-muted)">Confidence: 94% · Based on 12,400+ similar farm profiles</div>
      </div>
    `;
    input.value = '';
  }, 1800);
}

// ─── CONSULTATIONS (Expert) ───
function renderConsultations(container) {
  updateTopbar('Consultations', 'Farmer consultation requests');
  container.innerHTML = `
    <div class="glass-card" style="padding:20px">
      <h3 style="margin-bottom:16px">📋 Pending Consultations</h3>
      ${[
        {farmer:'Ramu Kumar',crop:'Tomato',issue:'Yellow leaves + early blight suspect',time:'30 min ago',urgent:true},
        {farmer:'Meena Devi',crop:'Cotton',issue:'Bollworm attack — 20% infestation',time:'2 hrs ago',urgent:true},
        {farmer:'Suresh Patil',crop:'Soybean',issue:'Low germination rate — soil pH issue',time:'4 hrs ago',urgent:false},
        {farmer:'Rahul Sharma',crop:'Wheat',issue:'Fertilizer schedule advice needed',time:'8 hrs ago',urgent:false}
      ].map(c => `
        <div style="display:flex;align-items:center;gap:16px;padding:16px;background:rgba(239,68,68,0.04);border:1px solid var(--border);border-radius:var(--radius-md);margin-bottom:12px">
          <div style="font-size:1.5rem">🧑‍🌾</div>
          <div style="flex:1">
            <div style="font-weight:700">${c.farmer} <span style="font-size:.75rem;color:var(--text-muted)">· ${c.crop}</span></div>
            <div style="font-size:.8rem;color:var(--text-secondary);margin-top:4px">${c.issue}</div>
            <div style="font-size:.7rem;color:var(--text-muted);margin-top:4px">${c.time}</div>
          </div>
          ${c.urgent ? '<span style="padding:3px 10px;background:rgba(239,68,68,0.15);color:var(--red-400);border-radius:var(--radius-full);font-size:.7rem;font-weight:700">🔴 URGENT</span>' : ''}
          <button class="btn-xs">💬 Respond</button>
        </div>
      `).join('')}
    </div>
  `;
}

// ─── REPORTS ───
function renderReports(container) {
  updateTopbar('Reports', 'Generate and download reports');
  container.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:20px">
      ${[
        {icon:'📊',title:'Farmer Growth Report',desc:'Monthly farmer registration and activity trends'},
        {icon:'💰',title:'Revenue Report',desc:'Platform revenue breakdown by region and crop'},
        {icon:'🏅',title:'Certificate Report',desc:'Quality certificates issued, approved, and rejected'},
        {icon:'🌾',title:'Crop Health Report',desc:'AI disease detection statistics and trends'},
        {icon:'📦',title:'Order Analytics',desc:'Orders, fulfillment rate, and delivery performance'},
        {icon:'🔬',title:'AI Accuracy Report',desc:'Model performance, confidence scores, and improvements'}
      ].map(r => `
        <div class="glass-card" style="padding:20px;cursor:pointer" onclick="showToast('Generating ${r.title}...','success')">
          <div style="font-size:2rem;margin-bottom:12px">${r.icon}</div>
          <h3 style="font-size:.95rem;font-weight:700;margin-bottom:8px">${r.title}</h3>
          <p style="font-size:.8rem;color:var(--text-muted);margin-bottom:16px">${r.desc}</p>
          <div style="display:flex;gap:8px">
            <button class="btn-xs">📄 PDF</button>
            <button class="btn-xs">📊 Excel</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

// ─── PROFILE ───
function renderProfile(container) {
  updateTopbar('My Profile', 'Account & farm information');
  container.innerHTML = `
    <div style="display:grid;grid-template-columns:320px 1fr;gap:24px;max-width:1000px" id="profileGrid">
      <div>
        <div class="farmer-profile-card">
          <div class="profile-avatar" style="background:linear-gradient(135deg,${currentUser.avatarColor||'#ef4444'},#b91c1c);overflow:hidden;display:flex;align-items:center;justify-content:center">${getAvatarHtml(currentUser)}</div>
          <div class="profile-name">${currentUser.name}</div>
          <div class="profile-id">${currentUser.id}</div>
          <div class="profile-badges">
            <span class="profile-badge badge-verified">✅ Verified</span>
            ${currentUser.farmingType === 'Organic' ? '<span class="profile-badge badge-organic">🌿 Organic</span>' : ''}
          </div>
          <div class="profile-stats">
            <div><div class="profile-stat-num">${currentUser.certCount||18}</div><div class="profile-stat-label">Certificates</div></div>
            <div><div class="profile-stat-num">${currentUser.rating||4.8}</div><div class="profile-stat-label">Rating</div></div>
            <div><div class="profile-stat-num">₹${fmtNum(currentUser.totalSales||284500)}</div><div class="profile-stat-label">Revenue</div></div>
          </div>
          <div class="profile-qr" id="profileQR">
            <div class="profile-qr-wrap" id="profileQRCode"></div>
          </div>
          <p style="font-size:.65rem;color:var(--text-muted);text-align:center;margin-top:8px">Scan to verify farmer identity</p>
        </div>
      </div>
      <div>
        <div class="glass-card" style="padding:24px;margin-bottom:20px">
          <h3 style="font-size:.9rem;font-weight:700;margin-bottom:16px">Personal Information</h3>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
            ${[
              {label:'Full Name',value:currentUser.name},
              {label:'Email',value:currentUser.email},
              {label:'Mobile',value:currentUser.mobile||'+91 9876543210'},
              {label:'State',value:currentUser.state||'Tamil Nadu'},
              {label:'Aadhaar',value:currentUser.aadhaar||'XXXX XXXX 9012'},
              {label:'Role',value:capitalize(currentUser.role)}
            ].map(f => `
              <div>
                <div style="font-size:.65rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--text-muted);margin-bottom:4px">${f.label}</div>
                <div style="font-size:.9rem;font-weight:600">${f.value}</div>
              </div>
            `).join('')}
          </div>
        </div>
        ${currentUser.role === 'farmer' ? `
        <div class="glass-card" style="padding:24px">
          <h3 style="font-size:.9rem;font-weight:700;margin-bottom:16px">Farm Information</h3>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
            ${[
              {label:'Farm Name',value:currentUser.farmName||"Ramu's Green Agro Farm"},
              {label:'Land Size',value:currentUser.landSize||'12.5 acres'},
              {label:'Soil Type',value:currentUser.soilType||'Black Soil'},
              {label:'Irrigation',value:currentUser.irrigationType||'Drip Irrigation'},
              {label:'Primary Crop',value:currentUser.primaryCrop||'Tomato'},
              {label:'Farming Type',value:currentUser.farmingType||'Organic'},
              {label:'GPS',value:currentUser.gps||'11.0168° N, 76.9558° E'},
              {label:'Water Source',value:'Borewell + Canal'}
            ].map(f => `
              <div>
                <div style="font-size:.65rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--text-muted);margin-bottom:4px">${f.label}</div>
                <div style="font-size:.9rem;font-weight:600">${f.value}</div>
              </div>
            `).join('')}
          </div>
        </div>
        ` : ''}
      </div>
    </div>
  `;
  // Generate QR Code for farmer profile
  setTimeout(() => {
    const qrEl = document.getElementById('profileQRCode');
    if (qrEl && typeof QRCode !== 'undefined') {
      QRCode.toCanvas(document.createElement('canvas'), `FARMER:${currentUser.id}|${currentUser.name}|${currentUser.state}`, {width:100, color:{dark:'#ef4444',light:'#ffffff'}}, (err, canvas) => {
        if (!err && qrEl) { qrEl.innerHTML = ''; qrEl.appendChild(canvas); }
      });
    }
  }, 100);
}

// ─── VERIFY CERT ───
function renderVerifyCert(container) {
  updateTopbar('Verify Certificate', 'Scan QR or enter certificate ID');
  container.innerHTML = `
    <div style="max-width:600px;margin:0 auto">
      <div class="glass-card" style="padding:32px;text-align:center">
        <div style="font-size:3rem;margin-bottom:16px">🔍</div>
        <h2 style="font-size:1.1rem;font-weight:800;margin-bottom:8px">Certificate Verification</h2>
        <p style="font-size:.875rem;color:var(--text-muted);margin-bottom:24px">Enter a certificate ID to verify its authenticity and view details</p>
        <div style="display:flex;gap:12px;margin-bottom:24px">
          <input type="text" id="certVerifyInput" placeholder="Enter Certificate ID e.g. CERT-TN-2025-0847" style="flex:1" />
          <button onclick="verifyCertID()" style="padding:10px 20px;background:linear-gradient(135deg,#ef4444,var(--teal-600));border:none;border-radius:var(--radius-sm);color:white;font-family:Outfit,sans-serif;font-weight:600;cursor:pointer">Verify</button>
        </div>
        <div id="verifyResult"></div>
      </div>
    </div>
  `;
}

function verifyCertID() {
  const id = document.getElementById('certVerifyInput')?.value.trim();
  const result = document.getElementById('verifyResult');
  if (!id || !result) return;
  result.innerHTML = '<div style="color:var(--text-muted);font-size:.8rem">🔍 Verifying on blockchain…</div>';
  setTimeout(() => {
    result.innerHTML = `
      <div style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.25);border-radius:var(--radius-md);padding:20px;text-align:left">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px">
          <span style="font-size:1.5rem">✅</span>
          <div><div style="font-weight:800;color:#f87171">VERIFIED — AUTHENTIC CERTIFICATE</div><div style="font-size:.75rem;color:var(--text-muted)">Blockchain confirmed</div></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:.8rem">
          <div><div style="color:var(--text-muted);font-size:.65rem;text-transform:uppercase;font-weight:700">Certificate ID</div><div style="font-family:'JetBrains Mono',monospace;margin-top:2px">${id}</div></div>
          <div><div style="color:var(--text-muted);font-size:.65rem;text-transform:uppercase;font-weight:700">Farmer</div><div style="margin-top:2px;font-weight:700">Ramu Kumar</div></div>
          <div><div style="color:var(--text-muted);font-size:.65rem;text-transform:uppercase;font-weight:700">Crop</div><div style="margin-top:2px">🍅 Organic Tomato</div></div>
          <div><div style="color:var(--text-muted);font-size:.65rem;text-transform:uppercase;font-weight:700">Grade</div><div style="margin-top:2px;color:#f87171;font-weight:700">A+ (96%)</div></div>
          <div><div style="color:var(--text-muted);font-size:.65rem;text-transform:uppercase;font-weight:700">Issue Date</div><div style="margin-top:2px">Jul 8, 2025</div></div>
          <div><div style="color:var(--text-muted);font-size:.65rem;text-transform:uppercase;font-weight:700">Status</div><div style="margin-top:2px;color:#f87171">✅ Certified for Sale</div></div>
        </div>
      </div>
    `;
  }, 1500);
}

// ─── ANALYTICS (enhanced version defined in app.html overrides this) ───
// This fallback is kept for compatibility
function _renderAnalyticsFallback(container) {
  updateTopbar('Analytics', 'Platform performance overview');
  container.innerHTML = `<div class="glass-card" style="padding:24px;text-align:center">Loading analytics…</div>`;
}

// ─── CERT ACTIONS ───
function approveCert(id, btn) {
  if (btn) { btn.textContent = '✅ Approved'; btn.disabled = true; btn.style.opacity = '0.6'; }
  showToast(`Certificate ${id} approved!`, 'success');
}
function rejectCert(id, btn) {
  if (btn) { btn.textContent = '❌ Rejected'; btn.disabled = true; btn.style.opacity = '0.6'; }
  showToast(`Certificate ${id} rejected`, 'error');
}

// ─── LOGOUT (overridden by app.html for Supabase signOut) ───
function handleLogout() {
  if (typeof window.supabaseClient !== 'undefined' && window.supabaseClient?.auth) {
    window.supabaseClient.auth.signOut().catch(() => {});
  }
  if (typeof Session !== 'undefined') Session.del('user');
  localStorage.removeItem('ash_user');
  localStorage.removeItem('ash_token');
  currentUser = null;
  window.currentUser = null;
  showToast('Logged out. See you soon! 🌾', 'success');
  const shell = document.getElementById('appShell');
  const loginOverlay = document.getElementById('appAuthOverlay');
  if (loginOverlay) {
    if (shell) shell.style.display = 'none';
    loginOverlay.style.display = 'flex';
    if (typeof switchAuthMode === 'function') switchAuthMode('login');
  } else {
    setTimeout(() => { window.location.href = 'index.html'; }, 800);
  }
}

// ─── WEATHER SIMULATION ───
function simulateWeather() {
  const isAndhra = (currentUser && (currentUser.state === 'Andhra Pradesh' || currentUser.username === 'naidu' || currentUser.username === 'sanjay'));
  const temp = isAndhra ? '31.2' : (currentUser && currentUser.state === 'Tamil Nadu' ? '28.6' : '29.4');
  const cond = isAndhra ? '☀️ Clear Sky / Agromet Dry Spell' : '⛅ Partly Cloudy / Optimal Humidity';
  const icon = isAndhra ? '☀️' : '⛅';
  const humidity = isAndhra ? '58%' : '66%';
  const wind = isAndhra ? '12 km/h (East-North-East)' : '9 km/h (Gentle Breeze)';
  const rain = isAndhra ? '0.0 mm (No Rain Alert)' : '0.2 mm (Scattered)';
  const uv = isAndhra ? '8 (Very High — Midday)' : '6 (Moderate)';

  if (document.getElementById('weatherTemp')) document.getElementById('weatherTemp').textContent = `${temp}°C`;
  if (document.getElementById('weatherCond')) document.getElementById('weatherCond').textContent = cond;
  if (document.getElementById('weatherIcon')) document.getElementById('weatherIcon').textContent = icon;
  if (document.getElementById('wHumidity')) document.getElementById('wHumidity').textContent = humidity;
  if (document.getElementById('wWind')) document.getElementById('wWind').textContent = wind;
  if (document.getElementById('wRain')) document.getElementById('wRain').textContent = rain;
  if (document.getElementById('wUV')) document.getElementById('wUV').textContent = uv;
}

// ─── HELPERS ───
function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  return 'Evening';
}
function capitalize(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
function showToast(msg, type = 'success', duration = 3000) {
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const container = document.getElementById('toastContainer') || document.body;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type]||'ℹ️'}</span><span class="toast-msg">${msg}</span><button class="toast-close" onclick="this.parentElement.remove()">✕</button>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(20px)'; toast.style.transition = '.3s'; }, duration - 300);
  setTimeout(() => toast.remove(), duration);
}
function buildProductCard(p) {
  return `
    <div class="product-card" onclick="showToast('Viewing ${p.name}','info')">
      <div class="product-img-wrap">
        <div class="product-emoji">${p.emoji}</div>
        ${p.certified ? '<span class="product-cert-badge">🏅 AI Certified</span>' : ''}
      </div>
      <div class="product-body">
        <div class="product-name">${p.name}</div>
        <div class="product-farmer">🧑‍🌾 ${p.farmer} · 📍 ${p.location}</div>
        <div class="product-footer">
          <div><span class="product-price">₹${p.price}</span><span class="product-unit">/${p.unit}</span></div>
          <span class="product-grade grade-${p.grade.toLowerCase().replace('+','')}">${p.grade}</span>
        </div>
        <div class="product-stock" style="margin-top:4px">Stock: ${p.quantity} ${p.unit}</div>
        <button class="btn-add-cart" onclick="event.stopPropagation();addToCart('${p.id}')">🛒 Add to Cart</button>
      </div>
    </div>
  `;
}
function addToCart(id) {
  const p = (window.ASH_DB ? window.ASH_DB.getAll('products') : (ASH.products || [])).find(x => x.id === id);
  if (typeof addToCartModule === 'function') {
    addToCartModule(id);
  } else {
    showToast(`${p?.name||'Product'} added to cart! 🛒`, 'success');
  }
}

// ══════════════════════════════════════════════════════════════
// 🗄️ DATABASE STUDIO & DATA RECOVERY CENTER
// ══════════════════════════════════════════════════════════════
let currentDbTable = 'users';

function renderDatabaseStudio(container) {
  updateTopbar('Database Studio', 'Live Database Architecture, Tables & Data Recovery');

  const stats = window.ASH_DB ? window.ASH_DB.getStats() : { users: 6, farms: 2, products: 12, certificates: 3, orders: 3, marketPrices: 10 };
  const sbUrl = (window.supabaseClient && window.supabaseClient.supabaseUrl) || 'https://mekkljheshjekexwpnso.supabase.co';

  container.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:24px">
      
      <!-- Top Connection Banner -->
      <div class="glass-card" style="padding:24px;border:1px solid rgba(239,68,68,0.3);background:linear-gradient(135deg,rgba(239,68,68,0.12),rgba(185,28,28,0.08))">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px">
          <div>
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">
              <span style="font-size:1.8rem">🗄️</span>
              <h2 style="font-size:1.25rem;font-weight:800;letter-spacing:-0.02em">AGRI SMART HUB Database Architecture</h2>
              <span style="padding:3px 10px;border-radius:99px;background:rgba(239,68,68,0.2);color:#f87171;font-size:.7rem;font-weight:700;border:1px solid rgba(239,68,68,0.3)">PostgreSQL 15 + Hybrid Client DB</span>
            </div>
            <p style="font-size:.82rem;color:rgba(187,247,208,0.75);max-width:700px">
              Connected Cloud: <code style="color:#f87171;font-family:'JetBrains Mono',monospace;background:rgba(0,0,0,0.3);padding:2px 6px;border-radius:4px">${sbUrl}</code> • Realtime Channel: <span style="color:#ef4444">Active</span>
            </p>
          </div>
          
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button class="btn-primary" style="padding:9px 18px;font-size:.82rem" onclick="exportDbJson()">
              📥 Export Backup (JSON)
            </button>
            <label class="btn-primary" style="padding:9px 18px;font-size:.82rem;background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.3);color:#f87171;cursor:pointer">
              📤 Import Backup
              <input type="file" id="dbImportInput" accept=".json" style="display:none" onchange="importDbJson(this)" />
            </label>
            <button class="btn-primary" style="padding:9px 18px;font-size:.82rem;background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.3);color:#f87171" onclick="resetDbData()">
              🔄 Recover Canonical Seeds
            </button>
          </div>
        </div>
      </div>

      <!-- Table Stats Grid -->
      <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(170px, 1fr));gap:14px">
        ${[
          { key: 'users', label: 'Users & Farmers', icon: '👥', count: stats.users || 6, color: '#ef4444' },
          { key: 'farms', label: 'Farms & Land', icon: '🌾', count: stats.farms || 2, color: '#b91c1c' },
          { key: 'products', label: 'Produce Catalog', icon: '🌽', count: stats.products || 12, color: '#f59e0b' },
          { key: 'certificates', label: 'Quality Certs', icon: '🏅', count: stats.certificates || 3, color: '#2563eb' },
          { key: 'orders', label: 'Trade Orders', icon: '📦', count: stats.orders || 3, color: '#7c3aed' },
          { key: 'marketPrices', label: 'APMC Mandi Rates', icon: '📈', count: stats.marketPrices || 10, color: '#ec4899' }
        ].map(item => `
          <div class="glass-card" style="padding:16px;cursor:pointer;border-color:${currentDbTable === item.key ? item.color : 'rgba(239,68,68,0.15)'};background:${currentDbTable === item.key ? 'rgba(239,68,68,0.12)' : 'rgba(14,14,20,0.6)'};transition:all .2s ease" onclick="switchDbTable('${item.key}')">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <span style="font-size:1.5rem">${item.icon}</span>
              <span style="font-size:1.3rem;font-weight:800;color:#f8fafc">${item.count}</span>
            </div>
            <div style="font-size:.8rem;font-weight:700;color:rgba(187,247,208,0.9)">${item.label}</div>
            <div style="font-size:.68rem;color:rgba(107,114,128,0.8);margin-top:2px;font-family:'JetBrains Mono',monospace">public.${item.key}</div>
          </div>
        `).join('')}
      </div>

      <!-- Live Table Browser -->
      <div class="glass-card" style="padding:24px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;flex-wrap:wrap;gap:12px">
          <div>
            <h3 style="font-size:1rem;font-weight:800;display:flex;align-items:center;gap:8px">
              <span>📋 Table:</span>
              <span style="color:#f87171;font-family:'JetBrains Mono',monospace">public.${currentDbTable}</span>
            </h3>
            <div style="font-size:.75rem;color:rgba(187,247,208,0.6);margin-top:2px">Viewing real recovered records with schema constraints</div>
          </div>

          <div style="display:flex;gap:10px;align-items:center">
            <input type="text" id="dbSearch" placeholder="Filter rows…" onkeyup="filterDbTable(this.value)" style="padding:7px 12px;border-radius:8px;background:rgba(0,0,0,0.3);border:1px solid rgba(239,68,68,0.2);color:#f8fafc;font-size:.8rem;outline:none" />
            <button class="btn-xs" onclick="switchDbTable(currentDbTable)">🔄 Refresh</button>
          </div>
        </div>

        <div style="overflow-x:auto" id="dbTableWrapper">
          ${renderTableRowsHtml(currentDbTable)}
        </div>
      </div>

      <!-- SQL Dialect & Schema Documentation Helper -->
      <div class="glass-card" style="padding:20px;border-color:rgba(239,68,68,0.15)">
        <h4 style="font-size:.88rem;font-weight:700;margin-bottom:8px">💡 Database Schema Quick Reference</h4>
        <p style="font-size:.78rem;color:rgba(187,247,208,0.7);line-height:1.6">
          The full SQL migration script is located at <code style="color:#f87171">database/schema.sql</code> and seed records at <code style="color:#f87171">database/seed_data.sql</code>. All 9 tables support PostgreSQL Row Level Security (RLS), Supabase Realtime, and Foreign Key cascades.
        </p>
      </div>

    </div>
  `;
}

function switchDbTable(tableName) {
  currentDbTable = tableName;
  const container = document.getElementById('pageContent');
  if (container) renderDatabaseStudio(container);
}

function renderTableRowsHtml(table) {
  const records = window.ASH_DB ? window.ASH_DB.getAll(table) : [];
  if (!records || records.length === 0) {
    return `<div style="padding:32px;text-align:center;color:rgba(187,247,208,0.5)">No records found in table [${table}]</div>`;
  }

  // Get visible keys
  const sample = records[0];
  const keys = Object.keys(sample).filter(k => k !== 'image' && k !== 'desc' && k !== 'content' && k !== 'raw_output').slice(0, 7);

  return `
    <table class="data-table" style="width:100%;border-collapse:collapse;font-size:.8rem">
      <thead>
        <tr style="border-bottom:1px solid rgba(239,68,68,0.2);background:rgba(239,68,68,0.06)">
          ${keys.map(k => `<th style="padding:10px 14px;text-align:left;color:#f87171;font-weight:700;font-family:'JetBrains Mono',monospace;text-transform:uppercase;font-size:.68rem">${k}</th>`).join('')}
        </tr>
      </thead>
      <tbody id="dbTableBody">
        ${records.map(row => `
          <tr style="border-bottom:1px solid rgba(239,68,68,0.08);transition:background .2s" onmouseover="this.style.background='rgba(239,68,68,0.06)'" onmouseout="this.style.background='transparent'">
            ${keys.map(k => {
              const val = row[k];
              let displayVal = typeof val === 'object' && val !== null ? JSON.stringify(val) : String(val !== undefined && val !== null ? val : '—');
              if (k === 'price') displayVal = `₹${val}`;
              if (k === 'rating') displayVal = `⭐ ${val}`;
              if (k === 'certified' || k === 'verified' || k === 'is_organic') displayVal = val ? '✅ Yes' : '❌ No';
              return `<td style="padding:10px 14px;color:rgba(240,253,244,0.85);font-family:${k === 'id' || k === 'certId' || k === 'order_id' ? "'JetBrains Mono',monospace" : 'inherit'}">${displayVal}</td>`;
            }).join('')}
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function filterDbTable(query) {
  const q = query.toLowerCase();
  const rows = document.querySelectorAll('#dbTableBody tr');
  rows.forEach(r => {
    const text = r.textContent.toLowerCase();
    r.style.display = text.includes(q) ? '' : 'none';
  });
}

function exportDbJson() {
  if (!window.ASH_DB) return;
  const json = window.ASH_DB.exportJSON();
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `AGRI_SMART_HUB_Database_Backup_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Database snapshot exported successfully! 📥', 'success');
}

function importDbJson(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    if (!window.ASH_DB) return;
    const res = window.ASH_DB.importJSON(e.target.result);
    if (res.success) {
      showToast(`Restored ${res.count} tables from backup! 📤`, 'success');
      const container = document.getElementById('pageContent');
      if (container) renderDatabaseStudio(container);
    } else {
      showToast(res.error || 'Failed to parse database backup', 'error');
    }
  };
  reader.readAsText(file);
}

function resetDbData() {
  if (confirm('Are you sure you want to reload all canonical recovered seed data? Any offline unsynced modifications will be reset.')) {
    if (window.ASH_DB) {
      window.ASH_DB.resetToDefault();
      showToast('Database reset to canonical recovered seeds! 🌱', 'success');
      const container = document.getElementById('pageContent');
      if (container) renderDatabaseStudio(container);
    }
  }
}

// ─── THEME CONTROLLER (Obsidian Red vs Black & White Monochrome) ───
window.setAppTheme = function(theme) {
  const targetTheme = (theme === 'monochrome-bw') ? 'monochrome-bw' : 'obsidian-red';
  document.documentElement.setAttribute('data-theme', targetTheme);
  try { localStorage.setItem('ash_theme', targetTheme); } catch(e) {}

  document.querySelectorAll('#themeSelect, .theme-select-input').forEach(sel => {
    sel.value = targetTheme;
  });

  if (typeof showToast === 'function') {
    showToast(targetTheme === 'monochrome-bw' ? '⚪ Clean Black & White Theme Activated' : '🖤 Obsidian Red Theme Activated', 'info');
  }
};

// Initialize Theme on startup
(function initTheme() {
  let saved = 'obsidian-red';
  try { saved = localStorage.getItem('ash_theme') || 'obsidian-red'; } catch(e) {}
  document.documentElement.setAttribute('data-theme', saved);
})();
