// ============================================================
// AGRI SMART HUB — Supply Chain Tracker + Charts + Notifications + Community
// ============================================================

// ─── SUPPLY CHAIN ───
function renderSupplyChain(container) {
  updateTopbar('Supply Chain', 'Real-time farm-to-customer tracking');

  container.innerHTML = `
    <div class="supply-chain-panel">
      <!-- Map -->
      <div>
        <div class="glass-card" style="padding:0;overflow:hidden;margin-bottom:16px">
          <div id="supplyMap" style="height:480px"></div>
        </div>
        <div class="glass-card" style="padding:16px">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
            <div style="width:10px;height:10px;border-radius:50%;background:#f87171"></div><span style="font-size:.82rem;font-weight:800;color:#ffffff">Active Consignment: E-Way Bill #EWB-784910284729 (GST Tracked)</span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;font-size:.78rem">
            <div><div style="color:#9ca3af;font-size:.68rem;text-transform:uppercase;font-weight:700">Farm Origin</div><div style="font-weight:800;color:#fecaca;margin-top:2px">🌾 Tirupati, Andhra Pradesh</div></div>
            <div><div style="color:#9ca3af;font-size:.68rem;text-transform:uppercase;font-weight:700">Terminal Destination</div><div style="font-weight:800;color:#ffffff;margin-top:2px">📍 Vashi Terminal APMC, Mumbai</div></div>
            <div><div style="color:var(--text-muted);font-size:.65rem;text-transform:uppercase;font-weight:700">ETA</div><div style="font-weight:700;margin-top:2px;color:#f87171">Jul 10, 10:00 AM</div></div>
          </div>
        </div>
      </div>

      <!-- Timeline -->
      <div>
        <div class="glass-card" style="padding:20px">
          <h3 style="font-size:.9rem;font-weight:700;margin-bottom:20px">📦 Shipment Timeline</h3>
          <div class="supply-timeline">
            ${ASH.supplyNodes.map(node => `
              <div class="supply-step">
                <div class="supply-dot ${node.status}">
                  ${node.status === 'done' ? '✅' : node.status === 'active' ? node.emoji : '⏳'}
                </div>
                <div class="supply-info">
                  <div class="supply-step-name" style="color:${node.status==='active'?'#f87171':node.status==='done'?'var(--text-primary)':'var(--text-muted)'}">${node.name}</div>
                  <div class="supply-step-detail">${node.location}</div>
                  <div class="supply-step-time">${node.time}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Delivery Partner -->
        <div class="glass-card" style="padding:16px;margin-top:16px">
          <h4 style="font-size:.8rem;font-weight:700;margin-bottom:12px">🚚 Delivery Partner</h4>
          <div style="display:flex;align-items:center;gap:12px">
            <div style="width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,#2563eb,#b91c1c);display:flex;align-items:center;justify-content:center;font-size:1.1rem;font-weight:700;color:white">VR</div>
            <div style="flex:1">
              <div style="font-weight:800;font-size:.9rem;color:#ffffff">Rameshwar Rao</div>
   <div style="font-size:.75rem;color:#fecaca">🚛 Tata Signa 2823.K Reefer (AP-39 TX 7842) • DL: AP-0720180042918</div>
   <div style="font-size:.68rem;color:#9ca3af;margin-top:2px">FASTag: NETC-FASTag-91028347 • Rating: ⭐ 4.95 (148 Runs)</div>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px">
              <button onclick="showToast('Calling driver...','info')" style="padding:6px 12px;background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.3);border-radius:var(--radius-full);color:#f87171;font-size:.75rem;font-weight:600;cursor:pointer;font-family:Outfit,sans-serif">📞 Call</button>
              <button onclick="showToast('Opening chat...','info')" style="padding:6px 12px;background:rgba(239,68,68,0.08);border:1px solid var(--border);border-radius:var(--radius-full);color:var(--text-muted);font-size:.75rem;cursor:pointer;font-family:Outfit,sans-serif">💬 Chat</button>
            </div>
          </div>
        </div>

        <!-- Temperature Log -->
        <div class="glass-card" style="padding:16px;margin-top:16px">
          <h4 style="font-size:.8rem;font-weight:700;margin-bottom:8px">🌡️ Temperature Log (Cold Chain)</h4>
          <div style="display:flex;justify-content:space-between;font-size:.75rem;color:var(--text-muted);margin-bottom:4px"><span>Storage</span><span>Target: 8-12°C</span></div>
          ${[{time:'6:00 AM',temp:9.2},{time:'9:00 AM',temp:10.1},{time:'12:00 PM',temp:'In transit'},{time:'3:00 PM',temp:'Est. 10°C'}].map(r => `
            <div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid rgba(239,68,68,0.12);font-size:.78rem">
              <span style="color:var(--text-muted)">${r.time}</span>
              <span style="font-weight:600;color:${typeof r.temp === 'number' && r.temp <= 12 ? '#f87171' : 'var(--text-muted)'}">${typeof r.temp === 'number' ? r.temp + '°C' : r.temp}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  // Initialize Leaflet map
  setTimeout(() => {
    initSupplyMap();
  }, 200);
}

function initSupplyMap() {
  const mapEl = document.getElementById('supplyMap');
  if (!mapEl) return;
  if (window.initIndiaLiveMap) {
    window.initIndiaLiveMap('supplyMap');
    return;
  }
}

// ─── COMMUNITY ───
function renderCommunity(container) {
  updateTopbar('Community', 'Connect with farmers and experts');

  container.innerHTML = `
    <div class="community-grid">
      <!-- Posts -->
      <div>
        <!-- New Post -->
        <div class="glass-card" style="padding:20px;margin-bottom:20px">
          <div style="display:flex;gap:12px">
            <div style="width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,${currentUser.avatarColor||'#ef4444'},#b91c1c);display:flex;align-items:center;justify-content:center;font-weight:700;flex-shrink:0;overflow:hidden">${typeof getAvatarHtml === 'function' ? getAvatarHtml(currentUser) : (currentUser.name ? currentUser.name.substring(0, 2).toUpperCase() : 'U')}</div>
            <div style="flex:1">
              <textarea id="newPostText" placeholder="Share your farming experience, ask a question, or post an update…" rows="3" style="width:100%;background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-sm);color:var(--text-primary);padding:10px 14px;font-family:Outfit,sans-serif;font-size:.875rem;resize:none"></textarea>
              <div style="display:flex;gap:8px;margin-top:8px">
                <button onclick="postCommunity()" style="padding:8px 18px;background:linear-gradient(135deg,#ef4444,var(--teal-600));border:none;border-radius:var(--radius-full);color:white;font-family:Outfit,sans-serif;font-weight:600;font-size:.8rem;cursor:pointer">Post</button>
                <button style="padding:8px 12px;background:rgba(239,68,68,0.08);border:1px solid var(--border);border-radius:var(--radius-full);color:var(--text-muted);cursor:pointer;font-size:.8rem">📷 Photo</button>
                <button style="padding:8px 12px;background:rgba(239,68,68,0.08);border:1px solid var(--border);border-radius:var(--radius-full);color:var(--text-muted);cursor:pointer;font-size:.8rem">🏷️ Tag Expert</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Posts -->
        <div id="communityPosts">
          ${ASH.communityPosts.map(p => buildPostCard(p)).join('')}
        </div>
      </div>

      <!-- Sidebar -->
      <div>
        <!-- Expert of Day -->
        <div class="glass-card" style="padding:20px;margin-bottom:16px;background:linear-gradient(135deg,rgba(239,68,68,0.12),rgba(185,28,28,0.08));border-color:rgba(37,99,235,0.2)">
          <h3 style="font-size:.85rem;font-weight:700;margin-bottom:12px">🔬 Expert of the Day</h3>
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
            <div style="width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,#2563eb,#b91c1c);display:flex;align-items:center;justify-content:center;font-weight:700;color:white;font-size:1.1rem">SP</div>
            <div>
              <div style="font-weight:700">Dr. Suresh Patel</div>
              <div style="font-size:.72rem;color:var(--text-muted)">PhD Agriculture · IARI, New Delhi</div>
              <div style="font-size:.7rem;color:#f87171;margin-top:2px">⭐ 4.9 · 342 consultations</div>
            </div>
          </div>
          <p style="font-size:.78rem;color:var(--text-secondary);line-height:1.6;margin-bottom:12px">Specialist in Soil Science, Crop Protection & Organic Farming. Available for 1-on-1 consultations.</p>
          <button onclick="showToast('Connecting to Dr. Patel...','info')" style="width:100%;padding:8px;background:rgba(37,99,235,0.2);border:1px solid rgba(37,99,235,0.3);border-radius:var(--radius-sm);color:#93c5fd;font-family:Outfit,sans-serif;font-weight:600;font-size:.8rem;cursor:pointer">💬 Consult Now</button>
        </div>

        <!-- Training Videos -->
        <div class="glass-card" style="padding:20px;margin-bottom:16px">
          <h3 style="font-size:.85rem;font-weight:700;margin-bottom:12px">📹 Training Videos</h3>
          ${[
            {title:'Drip Irrigation Setup Guide',duration:'12:34',views:'8.4K'},
            {title:'Organic Pest Management',duration:'18:22',views:'12.1K'},
            {title:'Soil pH Testing & Correction',duration:'9:45',views:'6.2K'},
            {title:'Using AI Crop Scanner',duration:'5:18',views:'24.8K'}
          ].map(v => `
            <div onclick="showToast('Playing: ${v.title}','info')" style="display:flex;gap:10px;padding:8px;border-radius:var(--radius-sm);cursor:pointer;transition:var(--transition);margin-bottom:8px" onmouseover="this.style.background='rgba(239,68,68,0.06)'" onmouseout="this.style.background=''">
              <div style="width:48px;height:36px;background:var(--surface-3);border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:1rem;flex-shrink:0">▶️</div>
              <div>
                <div style="font-size:.78rem;font-weight:600;line-height:1.4">${v.title}</div>
                <div style="font-size:.68rem;color:var(--text-muted)">${v.duration} · ${v.views} views</div>
              </div>
            </div>
          `).join('')}
        </div>

        <!-- Trending Tags -->
        <div class="glass-card" style="padding:20px">
          <h3 style="font-size:.85rem;font-weight:700;margin-bottom:12px">🏷️ Trending Topics</h3>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            ${['#tomato','#paddy','#earlyBlight','#organicFarming','#PMKisan','#droughtManagement','#IoT','#AIFarming','#marketPrices','#nitrogen'].map(tag => `
              <button onclick="showToast('Filtering by ${tag}','info')" style="padding:4px 12px;background:rgba(239,68,68,0.08);border:1px solid var(--border);border-radius:var(--radius-full);color:#f87171;font-size:.75rem;cursor:pointer;font-family:Outfit,sans-serif;transition:var(--transition)" onmouseover="this.style.background='rgba(239,68,68,0.2)'" onmouseout="this.style.background='rgba(239,68,68,0.08)'">${tag}</button>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function buildPostCard(p) {
  return `
    <div class="post-card">
      <div class="post-author">
        <div class="post-avatar" style="background:${p.avatarColor||'#ef4444'}">${p.avatar}</div>
        <div>
          <div class="post-author-name">${p.author}</div>
          <div class="post-author-role">${p.role}</div>
        </div>
        <div class="post-time">${p.time}</div>
      </div>
      <div class="post-content">${p.content}</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">
        ${(p.tags||[]).map(t => `<span style="font-size:.68rem;padding:2px 8px;background:rgba(239,68,68,0.08);border-radius:var(--radius-full);color:#f87171">#${t}</span>`).join('')}
      </div>
      <div class="post-actions">
        <button class="post-action-btn" onclick="likePost(${p.id},this)">👍 <span>${p.likes}</span></button>
        <button class="post-action-btn">💬 ${p.replies} Replies</button>
        <button class="post-action-btn">📤 Share</button>
        <button class="post-action-btn">🔖 Save</button>
      </div>
    </div>
  `;
}

function likePost(id, btn) {
  const span = btn.querySelector('span');
  if (span) span.textContent = parseInt(span.textContent) + 1;
  btn.style.color = '#f87171';
}

function postCommunity() {
  const text = document.getElementById('newPostText')?.value.trim();
  if (!text) { showToast('Write something to post!', 'error'); return; }
  const postsEl = document.getElementById('communityPosts');
  if (!postsEl) return;
  const newPost = {
    id: Date.now(), author: currentUser.name, role: capitalize(currentUser.role),
    avatar: currentUser.avatar, avatarColor: currentUser.avatarColor || '#ef4444',
    time: 'Just now', content: text, likes: 0, replies: 0, tags: []
  };
  postsEl.insertAdjacentHTML('afterbegin', buildPostCard(newPost));
  document.getElementById('newPostText').value = '';
  showToast('Post published!', 'success');
}

// ─── NOTIFICATIONS ───
function renderNotifications(container) {
  updateTopbar('Notifications', 'All alerts and updates');
  container.innerHTML = `
    <div style="max-width:720px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
        <div style="display:flex;gap:8px">
          ${['All','AI Alerts','Orders','Weather','Payments'].map((cat,i) => `
            <button onclick="filterNotifs('${cat.toLowerCase()}')" style="padding:6px 14px;background:${i===0?'rgba(239,68,68,0.15)':'var(--surface-2)'};border:1px solid ${i===0?'#ef4444':'var(--border)'};border-radius:var(--radius-full);color:${i===0?'#f87171':'var(--text-muted)'};font-size:.78rem;font-weight:600;cursor:pointer;font-family:Outfit,sans-serif;transition:var(--transition)">${cat}</button>
          `).join('')}
        </div>
        <button onclick="markAllRead()" style="font-size:.75rem;color:#f87171;background:none;border:none;cursor:pointer;font-family:Outfit,sans-serif">Mark all read ✓</button>
      </div>
      <div class="notifications-list" id="notifList">
        ${ASH.notifications.map(n => `
          <div class="notif-item ${n.unread ? 'unread' : ''}">
            <div class="notif-icon">${n.icon}</div>
            <div class="notif-body">
              <div class="notif-title">${n.title}</div>
              <div class="notif-desc">${n.desc}</div>
              <div class="notif-time">${n.time}</div>
            </div>
            ${n.unread ? '<div class="notif-dot"></div>' : ''}
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function filterNotifs(cat) { showToast(`Filtered by: ${cat}`, 'info'); }
function markAllRead() {
  document.querySelectorAll('.notif-item').forEach(el => el.classList.remove('unread'));
  document.querySelectorAll('.notif-dot').forEach(el => el.remove());
  showToast('All notifications marked as read', 'success');
}

// ─── CHARTS (Canonical implementations live in js/charts.js) ───
// Kept minimal compatibility bridge in case any inline handler calls before charts.js finishes.

// ─── INDIAN STATE APMC MANDI BENCHMARK DATA ───
const INDIAN_STATE_MARKET_DATA = {
  'Andhra Pradesh': {
    primaryCrop: 'Guntur Teja Chilli',
    unit: '₹/Qtl',
    modalPrice: 21500,
    mspPrice: 18000,
    trendPct: '+14.2%',
    activeMandis: 'Guntur Yard, Madanapalle, Tirupati, Adoni',
    arrivals: '14,200 Qtl/day',
    trend30Days: [18400, 18600, 18900, 19200, 19100, 19400, 19800, 20100, 19900, 20300, 20500, 20400, 20800, 20700, 21000, 21200, 20900, 21300, 21500, 21400, 21600, 21500, 21800, 21700, 21900, 21600, 21800, 22000, 21700, 21500],
    secondaryCrop: 'Basmati Paddy (Pusa 1121)',
    secondary30Days: [3900, 3950, 4000, 4020, 4080, 4100, 4150, 4120, 4180, 4200, 4250, 4220, 4280, 4300, 4320, 4300, 4350, 4320, 4380, 4400, 4390, 4420, 4450, 4410, 4460, 4480, 4450, 4500, 4480, 4520],
    demand7Days: [88, 92, 95, 91, 96, 99, 94],
    demandLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  },
  'Tamil Nadu': {
    primaryCrop: 'Erode Turmeric (Finger Yellow)',
    unit: '₹/Qtl',
    modalPrice: 17200,
    mspPrice: 14500,
    trendPct: '+6.5%',
    activeMandis: 'Erode APMC, Oddanchatram, Coimbatore, Pollachi',
    arrivals: '9,800 Qtl/day',
    trend30Days: [15600, 15800, 15750, 16000, 16100, 16300, 16250, 16400, 16550, 16500, 16700, 16650, 16800, 16900, 16850, 17000, 17100, 17050, 17200, 17150, 17250, 17300, 17200, 17400, 17350, 17450, 17300, 17250, 17180, 17200],
    secondaryCrop: 'Organic Hybrid Tomato',
    secondary30Days: [2100, 2150, 2200, 2180, 2250, 2300, 2280, 2350, 2400, 2380, 2450, 2500, 2480, 2550, 2600, 2580, 2520, 2480, 2450, 2420, 2400, 2380, 2420, 2450, 2480, 2500, 2460, 2420, 2400, 2380],
    demand7Days: [82, 85, 89, 87, 92, 94, 90],
    demandLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  },
  'Maharashtra': {
    primaryCrop: 'Nashik Red Onion (Lasalgaon)',
    unit: '₹/Qtl',
    modalPrice: 2600,
    mspPrice: 2100,
    trendPct: '+4.8%',
    activeMandis: 'Lasalgaon APMC, Vashi Navi Mumbai, Pune, Pimpalgaon',
    arrivals: '32,400 Qtl/day',
    trend30Days: [2250, 2300, 2280, 2350, 2400, 2380, 2420, 2450, 2480, 2500, 2480, 2520, 2550, 2580, 2600, 2620, 2650, 2620, 2680, 2700, 2650, 2680, 2720, 2690, 2750, 2720, 2680, 2640, 2610, 2600],
    secondaryCrop: 'Yellow Soybean',
    secondary30Days: [4400, 4420, 4450, 4480, 4500, 4520, 4510, 4540, 4560, 4550, 4580, 4600, 4590, 4620, 4650, 4630, 4660, 4680, 4670, 4700, 4690, 4720, 4740, 4710, 4750, 4730, 4700, 4680, 4660, 4650],
    demand7Days: [90, 94, 96, 93, 98, 100, 95],
    demandLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  },
  'Karnataka': {
    primaryCrop: 'Kolar Hybrid Tomato',
    unit: '₹/Qtl',
    modalPrice: 2280,
    mspPrice: 1900,
    trendPct: '-1.8%',
    activeMandis: 'Kolar APMC, Davanagere, Yeshwantpur Bengaluru, Belagavi',
    arrivals: '18,600 Qtl/day',
    trend30Days: [2450, 2420, 2400, 2380, 2350, 2320, 2340, 2300, 2280, 2310, 2290, 2260, 2250, 2280, 2270, 2240, 2220, 2250, 2260, 2240, 2230, 2250, 2270, 2260, 2280, 2290, 2270, 2260, 2270, 2280],
    secondaryCrop: 'Davanagere Maize',
    secondary30Days: [2050, 2060, 2080, 2100, 2090, 2120, 2130, 2110, 2140, 2150, 2160, 2140, 2170, 2180, 2160, 2190, 2200, 2180, 2210, 2220, 2200, 2230, 2240, 2220, 2250, 2240, 2220, 2200, 2180, 2150],
    demand7Days: [78, 82, 86, 84, 88, 91, 85],
    demandLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  },
  'Punjab': {
    primaryCrop: '1121 Pusa Basmati Paddy',
    unit: '₹/Qtl',
    modalPrice: 4350,
    mspPrice: 3850,
    trendPct: '+2.1%',
    activeMandis: 'Khanna Mandi, Ludhiana, Amritsar, Jalandhar',
    arrivals: '45,000 Qtl/day',
    trend30Days: [4150, 4180, 4200, 4190, 4220, 4240, 4230, 4260, 4280, 4270, 4300, 4320, 4310, 4340, 4350, 4360, 4380, 4370, 4400, 4410, 4390, 4420, 4430, 4410, 4440, 4420, 4400, 4380, 4360, 4350],
    secondaryCrop: 'Sharbati Wheat',
    secondary30Days: [2350, 2360, 2375, 2380, 2390, 2400, 2410, 2405, 2420, 2430, 2425, 2440, 2450, 2445, 2460, 2470, 2465, 2480, 2490, 2485, 2500, 2495, 2510, 2505, 2520, 2510, 2490, 2470, 2460, 2450],
    demand7Days: [92, 95, 98, 96, 99, 100, 97],
    demandLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  },
  'Gujarat': {
    primaryCrop: 'Unjha Cumin (Jeera A+)',
    unit: '₹/Qtl',
    modalPrice: 29800,
    mspPrice: 24000,
    trendPct: '+9.4%',
    activeMandis: 'Unjha APMC, Rajkot, Gondal, Surat',
    arrivals: '11,500 Qtl/day',
    trend30Days: [26500, 26800, 27100, 27000, 27400, 27800, 27600, 28100, 28400, 28200, 28700, 28900, 28800, 29200, 29500, 29300, 29700, 30000, 29800, 30200, 30500, 30300, 30700, 30600, 30900, 30700, 30400, 30100, 29900, 29800],
    secondaryCrop: 'Shankar-6 Cotton',
    secondary30Days: [7100, 7120, 7150, 7180, 7200, 7230, 7220, 7260, 7280, 7270, 7300, 7320, 7310, 7340, 7360, 7350, 7380, 7400, 7390, 7420, 7450, 7430, 7470, 7460, 7490, 7470, 7450, 7430, 7440, 7450],
    demand7Days: [86, 90, 93, 89, 95, 97, 92],
    demandLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  },
  'Madhya Pradesh': {
    primaryCrop: 'Yellow Soybean (JS-335)',
    unit: '₹/Qtl',
    modalPrice: 4550,
    mspPrice: 4892,
    trendPct: '+3.4%',
    activeMandis: 'Neemuch Mandi, Indore, Ujjain, Dewas',
    arrivals: '24,000 Qtl/day',
    trend30Days: [4300, 4320, 4350, 4370, 4390, 4410, 4400, 4430, 4450, 4440, 4460, 4480, 4470, 4500, 4520, 4510, 4530, 4550, 4540, 4560, 4580, 4570, 4600, 4590, 4620, 4600, 4580, 4560, 4540, 4550],
    secondaryCrop: 'Ooty / Neemuch Garlic',
    secondary30Days: [12800, 13000, 13200, 13100, 13400, 13600, 13500, 13800, 14000, 13900, 14200, 14400, 14300, 14500, 14700, 14600, 14800, 15000, 14900, 15100, 15200, 15000, 15300, 15100, 14900, 14700, 14500, 14300, 14200, 14200],
    demand7Days: [80, 84, 87, 85, 89, 93, 88],
    demandLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  },
  'Delhi': {
    primaryCrop: 'Azadpur Wholesale Tomato',
    unit: '₹/Qtl',
    modalPrice: 2850,
    mspPrice: 2150,
    trendPct: '+8.4%',
    activeMandis: 'Azadpur Central Mandi, Ghazipur Terminal, Okhla APMC',
    arrivals: '28,500 Qtl/day',
    trend30Days: [2550, 2580, 2600, 2620, 2650, 2680, 2670, 2700, 2720, 2710, 2740, 2760, 2750, 2780, 2800, 2820, 2850, 2840, 2870, 2890, 2880, 2910, 2930, 2900, 2940, 2920, 2890, 2870, 2860, 2850],
    secondaryCrop: 'Agra Kufri Potato',
    secondary30Days: [1700, 1720, 1730, 1740, 1750, 1760, 1770, 1765, 1780, 1790, 1800, 1795, 1810, 1820, 1815, 1830, 1840, 1835, 1850, 1860, 1855, 1870, 1880, 1860, 1890, 1870, 1850, 1840, 1830, 1850],
    demand7Days: [95, 97, 99, 96, 100, 100, 98],
    demandLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  },
  'Uttar Pradesh': {
    primaryCrop: 'Agra Kufri Bahar Potato',
    unit: '₹/Qtl',
    modalPrice: 1850,
    mspPrice: 1600,
    trendPct: '+5.2%',
    activeMandis: 'Agra Mandi, Kanpur Mandi, Varanasi, Bareilly',
    arrivals: '38,000 Qtl/day',
    trend30Days: [1680, 1700, 1710, 1720, 1735, 1745, 1740, 1760, 1770, 1765, 1780, 1795, 1790, 1810, 1820, 1815, 1830, 1840, 1835, 1850, 1860, 1855, 1870, 1880, 1865, 1885, 1870, 1855, 1845, 1850],
    secondaryCrop: 'Yellow Mustard (Sarson)',
    secondary30Days: [5200, 5230, 5250, 5280, 5300, 5320, 5310, 5340, 5360, 5350, 5380, 5400, 5390, 5420, 5440, 5430, 5450, 5470, 5460, 5480, 5500, 5490, 5520, 5510, 5540, 5520, 5490, 5470, 5450, 5400],
    demand7Days: [84, 88, 91, 89, 94, 96, 91],
    demandLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  }
};

window.INDIAN_STATE_MARKET_DATA = INDIAN_STATE_MARKET_DATA;
window.currentMarketState = 'Andhra Pradesh';

// ─── GLOBAL SWITCH STATE DISPATCHER ───
window.switchMarketState = function(stateName) {
  if (!stateName) return;
  window.currentMarketState = stateName;

  // Sync state in select dropdowns if rendered
  const stateSelect = document.getElementById('marketStateSelect');
  if (stateSelect) stateSelect.value = stateName;

  // Update Live Location badge if present
  if (window.liveLocationState) {
    window.liveLocationState.state = stateName;
    const stData = INDIAN_STATE_MARKET_DATA[stateName];
    if (stData && stData.activeMandis) {
      window.liveLocationState.nearestMandi = stData.activeMandis.split(',')[0].trim();
    }
  }

  const liveBadge = document.querySelector('.live-loc-badge span');
  if (liveBadge && window.liveLocationState) {
    liveBadge.innerHTML = `📍 <strong>${stateName}</strong> • Nearest APMC: <strong>${window.liveLocationState.nearestMandi}</strong> (12 km)`;
  }

  // Update Summary Pill stats
  const stData = INDIAN_STATE_MARKET_DATA[stateName];
  if (stData) {
    const activeMandisEl = document.getElementById('stateActiveMandis');
    if (activeMandisEl) activeMandisEl.textContent = stData.activeMandis;
    const arrivalsEl = document.getElementById('stateDailyArrivals');
    if (arrivalsEl) arrivalsEl.textContent = stData.arrivals;
    const benchmarkEl = document.getElementById('stateBenchmarkRate');
    if (benchmarkEl) benchmarkEl.textContent = `₹${stData.modalPrice.toLocaleString('en-IN')} ${stData.unit} (${stData.trendPct})`;
  }

  // Re-draw both charts via canonical js/charts.js renderers
  if (typeof window.renderPriceTrendChart === 'function') window.renderPriceTrendChart(stateName);
  if (typeof window.renderDemandChart === 'function') window.renderDemandChart(stateName);

  if (typeof showToast === 'function') {
    showToast(`Switched graphs to ${stateName} APMC Mandi rates`, 'info', 1800);
  }
};
