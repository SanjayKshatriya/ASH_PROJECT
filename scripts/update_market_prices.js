const fs = require('fs');

let content = fs.readFileSync('js/app.js', 'utf8');

const oldMarketFunc = `function renderMarketPrices(container) {
  updateTopbar('Live India Market', 'Real-time APMC Mandi rates & e-NAM intelligence');
  container.innerHTML = \`
    <!-- Live Location & Nearest Mandi Bar -->
    <div style="margin-bottom:20px;padding:12px 18px;border-radius:12px;background:rgba(10,10,15,0.9);border:1px solid rgba(239,68,68,0.25);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
      <div class="live-loc-badge" onclick="window.detectLiveLocation(() => renderMarketPrices(container))" style="cursor:pointer;color:#fecaca;font-size:0.8rem;font-weight:600;display:flex;align-items:center">
        <span>📍 <strong>\${window.liveLocationState.city}, \${window.liveLocationState.state}</strong> • Nearest APMC: <strong>\${window.liveLocationState.nearestMandi}</strong> (\${window.liveLocationState.mandiDistance} km)</span>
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

    <!-- Live Market Widget Container -->
    <div id="appLiveMarketContainer" style="margin-bottom:24px"></div>

    <!-- Charts Row -->
    <div class="chart-grid">
      <div class="chart-card" style="background:rgba(12,12,18,0.9);border:1px solid rgba(239,68,68,0.2)">
        <div class="chart-card-title" style="color:#ffffff;font-weight:800">Price Trend — Tomato 30-Day Analysis</div>
        <canvas id="priceTrendChart" height="200"></canvas>
      </div>
      <div class="chart-card" style="background:rgba(12,12,18,0.9);border:1px solid rgba(239,68,68,0.2)">
        <div class="chart-card-title" style="color:#ffffff;font-weight:800">All-India Demand Forecast (Next 7 Days)</div>
        <canvas id="demandChart" height="200"></canvas>
      </div>
    </div>
  \`;

  if (window.renderLiveMarketWidget) {
    window.renderLiveMarketWidget('appLiveMarketContainer');
  }
  setTimeout(() => {
    if (typeof renderPriceTrendChart === 'function') renderPriceTrendChart();
    if (typeof renderDemandChart === 'function') renderDemandChart();
  }, 100);
}`;

const newMarketFunc = `function renderMarketPrices(container) {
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

  container.innerHTML = \`
    <!-- Live Location & Nearest Mandi Bar -->
    <div style="margin-bottom:16px;padding:12px 18px;border-radius:12px;background:rgba(10,10,15,0.9);border:1px solid rgba(239,68,68,0.25);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
      <div class="live-loc-badge" onclick="window.detectLiveLocation(() => renderMarketPrices(container))" style="cursor:pointer;color:#fecaca;font-size:0.8rem;font-weight:600;display:flex;align-items:center">
        <span>📍 <strong>\${window.liveLocationState.city}, \${curState}</strong> • Nearest APMC: <strong>\${activeData.activeMandis.split(',')[0]}</strong> (\${window.liveLocationState.mandiDistance || 12} km)</span>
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
          <option value="Andhra Pradesh" \${curState === 'Andhra Pradesh' ? 'selected' : ''}>🌾 Andhra Pradesh (Guntur / Tirupati)</option>
          <option value="Tamil Nadu" \${curState === 'Tamil Nadu' ? 'selected' : ''}>🌱 Tamil Nadu (Erode / Coimbatore)</option>
          <option value="Maharashtra" \${curState === 'Maharashtra' ? 'selected' : ''}>🧅 Maharashtra (Lasalgaon / Vashi)</option>
          <option value="Karnataka" \${curState === 'Karnataka' ? 'selected' : ''}>🍅 Karnataka (Kolar / Davanagere)</option>
          <option value="Punjab" \${curState === 'Punjab' ? 'selected' : ''}>🌾 Punjab (Khanna / Ludhiana)</option>
          <option value="Gujarat" \${curState === 'Gujarat' ? 'selected' : ''}>🌿 Gujarat (Unjha / Rajkot)</option>
          <option value="Madhya Pradesh" \${curState === 'Madhya Pradesh' ? 'selected' : ''}>🌱 Madhya Pradesh (Neemuch / Indore)</option>
          <option value="Delhi" \${curState === 'Delhi' ? 'selected' : ''}>🏛️ Delhi NCR (Azadpur Central)</option>
          <option value="Uttar Pradesh" \${curState === 'Uttar Pradesh' ? 'selected' : ''}>🥔 Uttar Pradesh (Agra / Kanpur)</option>
        </select>
      </div>
    </div>

    <!-- Active State Metrics Overview Cards -->
    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:12px;margin-bottom:20px">
      <div class="glass-card" style="padding:12px 16px;background:rgba(10,10,15,0.8);border-color:rgba(239,68,68,0.2)">
        <div style="font-size:.68rem;color:#9ca3af;text-transform:uppercase;font-weight:700">Active Mandis</div>
        <div id="stateActiveMandis" style="font-weight:800;font-size:.82rem;color:#ffffff;margin-top:3px">\${activeData.activeMandis}</div>
      </div>
      <div class="glass-card" style="padding:12px 16px;background:rgba(10,10,15,0.8);border-color:rgba(239,68,68,0.2)">
        <div style="font-size:.68rem;color:#9ca3af;text-transform:uppercase;font-weight:700">Daily Arrival Volume</div>
        <div id="stateDailyArrivals" style="font-weight:800;font-size:.85rem;color:#fca5a5;margin-top:3px">\${activeData.arrivals}</div>
      </div>
      <div class="glass-card" style="padding:12px 16px;background:rgba(10,10,15,0.8);border-color:rgba(239,68,68,0.2)">
        <div style="font-size:.68rem;color:#9ca3af;text-transform:uppercase;font-weight:700">Modal Benchmark Rate</div>
        <div id="stateBenchmarkRate" style="font-weight:800;font-size:.85rem;color:#4ade80;margin-top:3px">₹\${activeData.modalPrice ? activeData.modalPrice.toLocaleString('en-IN') : '21,500'} \${activeData.unit} (\${activeData.trendPct})</div>
      </div>
    </div>

    <!-- Live Market Widget Container -->
    <div id="appLiveMarketContainer" style="margin-bottom:24px"></div>

    <!-- Charts Row -->
    <div class="chart-grid">
      <div class="chart-card" style="background:rgba(12,12,18,0.9);border:1px solid rgba(239,68,68,0.2)">
        <div class="chart-card-title" id="priceTrendTitle" style="color:#ffffff;font-weight:800">📊 Price Trend — \${curState} Benchmark (30-Day Analysis)</div>
        <canvas id="priceTrendChart" height="200"></canvas>
      </div>
      <div class="chart-card" style="background:rgba(12,12,18,0.9);border:1px solid rgba(239,68,68,0.2)">
        <div class="chart-card-title" id="demandChartTitle" style="color:#ffffff;font-weight:800">📈 e-NAM Mandi Demand — \${curState} (Next 7 Days)</div>
        <canvas id="demandChart" height="200"></canvas>
      </div>
    </div>
  \`;

  if (window.renderLiveMarketWidget) {
    window.renderLiveMarketWidget('appLiveMarketContainer');
  }
  setTimeout(() => {
    if (typeof renderPriceTrendChart === 'function') renderPriceTrendChart(curState);
    if (typeof renderDemandChart === 'function') renderDemandChart(curState);
  }, 100);
}`;

if (content.includes(oldMarketFunc)) {
  content = content.replace(oldMarketFunc, newMarketFunc);
  fs.writeFileSync('js/app.js', content, 'utf8');
  console.log('✅ Successfully updated renderMarketPrices in js/app.js!');
} else {
  console.error('Could not find exact oldMarketFunc in js/app.js. Searching substring...');
  const idx = content.indexOf('function renderMarketPrices(container)');
  const endIdx = content.indexOf('// ─── ADVISOR ───', idx);
  if (idx !== -1 && endIdx !== -1) {
    content = content.substring(0, idx) + newMarketFunc + '\n\n' + content.substring(endIdx);
    fs.writeFileSync('js/app.js', content, 'utf8');
    console.log('✅ Successfully replaced renderMarketPrices by range in js/app.js!');
  } else {
    console.error('Failed to locate range for renderMarketPrices in js/app.js');
  }
}
