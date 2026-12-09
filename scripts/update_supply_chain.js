const fs = require('fs');

let content = fs.readFileSync('js/supply-chain.js', 'utf8');

const stateDataAndChartCode = `// ─── INDIAN STATE APMC MANDI BENCHMARK DATA ───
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

// ─── INTERACTIVE MULTI-STATE PRICE TREND CHART ───
function renderPriceTrendChart(targetState) {
  const ctx = document.getElementById('priceTrendChart');
  if (!ctx || !window.Chart) return;

  const stateKey = targetState || window.currentMarketState || 'Andhra Pradesh';
  const data = INDIAN_STATE_MARKET_DATA[stateKey] || INDIAN_STATE_MARKET_DATA['Andhra Pradesh'];
  window.currentMarketState = stateKey;

  // Destroy existing chart instance to prevent canvas ghosting / leaks
  if (window._priceTrendChartInst) {
    try { window._priceTrendChartInst.destroy(); } catch (e) {}
  }

  const days = Array.from({length:30}, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    return d.toLocaleDateString('en-IN', { day:'numeric', month:'short' });
  });

  // MSP reference floor line
  const mspArray = Array(30).fill(data.mspPrice);

  window._priceTrendChartInst = new Chart(ctx, {
    type: 'line',
    data: {
      labels: days,
      datasets: [
        {
          label: \`\${data.primaryCrop} (\${data.unit})\`,
          data: data.trend30Days,
          borderColor: '#ef4444',
          backgroundColor: 'rgba(239,68,68,0.12)',
          borderWidth: 2.5,
          tension: 0.35,
          pointRadius: 2,
          pointHoverRadius: 6,
          fill: true
        },
        {
          label: \`\${data.secondaryCrop} (\${data.unit})\`,
          data: data.secondary30Days,
          borderColor: '#38bdf8',
          backgroundColor: 'rgba(56,189,248,0.06)',
          borderWidth: 2,
          tension: 0.35,
          pointRadius: 1,
          pointHoverRadius: 5,
          fill: false
        },
        {
          label: \`Govt MSP Floor (\${data.mspPrice} \${data.unit})\`,
          data: mspArray,
          borderColor: '#eab308',
          borderWidth: 1.5,
          borderDash: [6, 4],
          pointRadius: 0,
          fill: false
        }
      ]
    },
    options: {
      ...chartOpts,
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: { color: '#e2e8f0', font: { family: 'Outfit', size: 11 }, boxWidth: 14 }
        },
        tooltip: {
          backgroundColor: 'rgba(10,10,15,0.95)',
          titleFont: { family: 'Outfit', size: 12, weight: 'bold' },
          bodyFont: { family: 'Outfit', size: 11 },
          borderColor: 'rgba(239,68,68,0.3)',
          borderWidth: 1,
          padding: 10
        }
      }
    }
  });

  // Update chart title in DOM if container exists
  const titleEl = document.getElementById('priceTrendTitle');
  if (titleEl) {
    titleEl.innerHTML = \`📊 Price Trend — <strong>\${stateKey}</strong> (\${data.primaryCrop} & \${data.secondaryCrop})\`;
  }
}

// ─── INTERACTIVE MULTI-STATE DEMAND CHART ───
function renderDemandChart(targetState) {
  const ctx = document.getElementById('demandChart');
  if (!ctx || !window.Chart) return;

  const stateKey = targetState || window.currentMarketState || 'Andhra Pradesh';
  const data = INDIAN_STATE_MARKET_DATA[stateKey] || INDIAN_STATE_MARKET_DATA['Andhra Pradesh'];

  if (window._demandChartInst) {
    try { window._demandChartInst.destroy(); } catch (e) {}
  }

  window._demandChartInst = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: data.demandLabels,
      datasets: [
        {
          label: \`\${stateKey} e-NAM Demand Index\`,
          data: data.demand7Days,
          backgroundColor: 'rgba(239,68,68,0.55)',
          borderColor: '#ef4444',
          borderWidth: 1.5,
          borderRadius: 6
        }
      ]
    },
    options: {
      ...chartOpts,
      plugins: {
        legend: { labels: { color: '#e2e8f0', font: { family: 'Outfit', size: 11 }, boxWidth: 14 } }
      },
      scales: {
        ...chartOpts.scales,
        y: {
          ticks: { color: '#6b7280', font: { size: 10 } },
          grid: { color: 'rgba(239,68,68,0.08)' },
          suggestedMin: 50,
          suggestedMax: 100
        }
      }
    }
  });

  const demandTitleEl = document.getElementById('demandChartTitle');
  if (demandTitleEl) {
    demandTitleEl.innerHTML = \`📈 e-NAM Mandi Demand — <strong>\${stateKey}</strong> (7-Day Forecast)\`;
  }
}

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
    liveBadge.innerHTML = \`📍 <strong>\${stateName}</strong> • Nearest APMC: <strong>\${window.liveLocationState.nearestMandi}</strong> (12 km)\`;
  }

  // Update Summary Pill stats
  const stData = INDIAN_STATE_MARKET_DATA[stateName];
  if (stData) {
    const activeMandisEl = document.getElementById('stateActiveMandis');
    if (activeMandisEl) activeMandisEl.textContent = stData.activeMandis;
    const arrivalsEl = document.getElementById('stateDailyArrivals');
    if (arrivalsEl) arrivalsEl.textContent = stData.arrivals;
    const benchmarkEl = document.getElementById('stateBenchmarkRate');
    if (benchmarkEl) benchmarkEl.textContent = \`₹\${stData.modalPrice.toLocaleString('en-IN')} \${stData.unit} (\${stData.trendPct})\`;
  }

  // Re-draw both charts with state benchmarks
  renderPriceTrendChart(stateName);
  renderDemandChart(stateName);

  if (typeof showToast === 'function') {
    showToast(\`Switched graphs to \${stateName} APMC Mandi rates\`, 'info', 1800);
  }
};
`;

// Replace renderPriceTrendChart and renderDemandChart
const oldChartStart = content.indexOf('function renderPriceTrendChart()');
const oldDemandEnd = content.indexOf('function renderAdminCharts()');

if (oldChartStart !== -1 && oldDemandEnd !== -1) {
  content = content.substring(0, oldChartStart) + stateDataAndChartCode + '\n\n' + content.substring(oldDemandEnd);
  fs.writeFileSync('js/supply-chain.js', content, 'utf8');
  console.log('✅ Successfully updated js/supply-chain.js with multi-state market data & charts!');
} else {
  console.error('Could not locate renderPriceTrendChart in js/supply-chain.js');
}
