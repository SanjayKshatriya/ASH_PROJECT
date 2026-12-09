// ============================================================
// AGRI SMART HUB — Universal Chart & Data Visualization Engine
// Chart.js v4.4.2 Safe Lifecycle & High-Performance Rendering
// ============================================================

(function() {
  'use strict';

  // ─── SAFE DESTROY & CONTAINER WRAPPER HELPER ───
  function ensureCanvasContainer(canvas, heightPx) {
    if (!canvas || typeof document === 'undefined') return;
    const parent = canvas.parentElement;
    if (!parent) return;

    // If canvas shares parent with a title/header (like .chart-card), wrap it in a bounded container
    // so Chart.js maintainAspectRatio:false always has an exact non-runaway height.
    if (!parent.classList || !parent.classList.contains('chart-canvas-wrap')) {
      const wrap = document.createElement('div');
      wrap.className = 'chart-canvas-wrap';
      wrap.style.cssText = `position:relative;width:100%;height:${heightPx || 210}px;`;
      parent.insertBefore(wrap, canvas);
      wrap.appendChild(canvas);
    } else if (!parent.style.height) {
      parent.style.height = `${heightPx || 210}px`;
      parent.style.position = 'relative';
      parent.style.width = '100%';
    }
  }
  window.ensureCanvasContainer = ensureCanvasContainer;

  function safeDestroyChart(canvasOrId) {
    if (typeof window === 'undefined' || !window.Chart) return null;
    const canvas = typeof canvasOrId === 'string' ? document.getElementById(canvasOrId) : canvasOrId;
    if (!canvas) return null;
    try {
      const existing = window.Chart.getChart(canvas);
      if (existing) {
        existing.destroy();
      }
    } catch (err) {
      console.warn(`[Charts] Destroy warning for ${canvasOrId}:`, err);
    }
    const attrH = parseInt(canvas.getAttribute && canvas.getAttribute('height'), 10);
    ensureCanvasContainer(canvas, (attrH && attrH >= 140) ? attrH : 210);
    return canvas;
  }
  window.safeDestroyChart = safeDestroyChart;

  // ─── CHART GLOBAL THEME CONFIG ───
  function initChartDefaults() {
    if (typeof window.Chart === 'undefined') return;
    try {
      window.Chart.defaults.color = '#9ca3af';
      window.Chart.defaults.borderColor = 'rgba(239, 68, 68, 0.08)';
      window.Chart.defaults.font.family = "'Outfit', sans-serif";
    } catch (_) {}
  }
  initChartDefaults();

  // ─── GENERIC SAFE CHART BUILDER ───
  function makeChart(id, type, labels, data, opts) {
    opts = opts || {};
    initChartDefaults();
    const canvas = safeDestroyChart(id);
    if (!canvas || !window.Chart) return null;

    let gradient = null;
    try {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        gradient = ctx.createLinearGradient(0, 0, 0, 210);
        gradient.addColorStop(0, opts.gradientStart || 'rgba(239, 68, 68, 0.35)');
        gradient.addColorStop(1, opts.gradientEnd || 'rgba(239, 68, 68, 0.02)');
      }
    } catch (_) {}

    const defaultColors = ['#ef4444', '#dc2626', '#f59e0b', '#7c3aed', '#06b6d4', '#f97316'];
    const isPieOrDoughnut = type === 'pie' || type === 'doughnut';
    const isBar = type === 'bar';

    const extraChartOpts = opts.chartOpts || {};
    const extraPlugins = extraChartOpts.plugins || {};
    const extraScales = extraChartOpts.scales || {};

    const baseBg = type === 'line'
      ? (gradient || 'rgba(239,68,68,0.15)')
      : isBar
        ? (opts.colors || 'rgba(239, 68, 68, 0.72)')
        : (opts.colors || defaultColors);

    const yTickFormatter = opts.yTickFormatter || null;
    const tooltipFormatter = opts.tooltipFormatter || null;

    try {
      return new window.Chart(canvas, {
        type: type,
        data: {
          labels: labels,
          datasets: opts.datasets || [{
            label: opts.label || 'Value',
            data: data,
            borderColor: opts.borderColor || '#ef4444',
            backgroundColor: baseBg,
            hoverBackgroundColor: isBar ? (opts.hoverColors || 'rgba(248, 113, 113, 0.92)') : undefined,
            borderWidth: opts.borderWidth || (isBar ? 1.5 : 2),
            fill: type === 'line' ? (opts.fill !== undefined ? opts.fill : true) : undefined,
            tension: opts.tension !== undefined ? opts.tension : 0.4,
            pointRadius: opts.pointRadius !== undefined ? opts.pointRadius : 4,
            pointHoverRadius: 6,
            pointBackgroundColor: opts.borderColor || '#ef4444',
            borderRadius: isBar ? (opts.borderRadius !== undefined ? opts.borderRadius : 6) : undefined,
            barPercentage: isBar ? 0.65 : undefined,
            maxBarThickness: isBar ? 46 : undefined,
            ...opts.datasetOpts
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          ...extraChartOpts,
          plugins: {
            legend: {
              display: opts.legend !== undefined ? opts.legend : isPieOrDoughnut,
              labels: {
                color: '#e2e8f0',
                font: { family: "'Outfit', sans-serif", size: 11 },
                boxWidth: 12
              },
              ...(extraPlugins.legend || {})
            },
            tooltip: {
              backgroundColor: 'rgba(10, 10, 15, 0.95)',
              borderColor: 'rgba(239, 68, 68, 0.3)',
              borderWidth: 1,
              titleFont: { family: "'Outfit', sans-serif", weight: '700', size: 12 },
              bodyFont: { family: "'Outfit', sans-serif", size: 11 },
              padding: 10,
              callbacks: tooltipFormatter ? {
                label: (context) => tooltipFormatter(context)
              } : undefined,
              ...(extraPlugins.tooltip || {})
            },
            ...extraPlugins
          },
          scales: !isPieOrDoughnut ? {
            x: {
              grid: { color: 'rgba(239, 68, 68, 0.06)', drawBorder: false },
              ticks: { color: '#9ca3af', font: { size: 10 } },
              ...(extraScales.x || {})
            },
            y: {
              grid: { color: 'rgba(239, 68, 68, 0.06)', drawBorder: false },
              ticks: {
                color: '#9ca3af',
                font: { size: 10 },
                callback: yTickFormatter ? (v) => yTickFormatter(v) : undefined
              },
              beginAtZero: opts.beginAtZero !== undefined ? opts.beginAtZero : true,
              ...(extraScales.y || {})
            }
          } : {}
        }
      });
    } catch (e) {
      console.error(`[Charts] Error building chart "${id}":`, e);
      return null;
    }
  }
  window.makeChart = makeChart;

  // ─── 1. REVENUE CHART (Dashboard) ───
  function renderRevenueChart() {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const rev = [48000, 62000, 54000, 85000, 71000, 115000, 92000];
    return makeChart('revenueChart', 'line', days, rev, {
      label: 'Revenue (₹)',
      borderColor: '#ef4444',
      pointBackgroundColor: '#ef4444',
      borderWidth: 2.5,
      yTickFormatter: (v) => '₹' + (v >= 1000 ? Math.round(v / 1000) + 'k' : v),
      tooltipFormatter: (ctx) => `${ctx.dataset.label}: ₹${Number(ctx.parsed.y).toLocaleString('en-IN')}`
    });
  }
  window.renderRevenueChart = renderRevenueChart;

  // ─── 2. CROP HEALTH TREND CHART (Dashboard) ───
  function renderHealthTrendChart() {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const health = [92, 94, 93, 96, 97, 98, 98.4];
    return makeChart('healthChart', 'line', days, health, {
      label: 'Health Score (%)',
      borderColor: '#fb7185',
      pointBackgroundColor: '#ef4444',
      borderWidth: 2.5,
      gradientStart: 'rgba(251, 113, 133, 0.25)',
      gradientEnd: 'rgba(251, 113, 133, 0.02)',
      beginAtZero: false,
      yTickFormatter: (v) => `${v}%`,
      tooltipFormatter: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y}%`,
      chartOpts: {
        scales: {
          y: { suggestedMin: 85, suggestedMax: 100 }
        }
      }
    });
  }
  window.renderHealthTrendChart = renderHealthTrendChart;

  // ─── 3. MONTHLY REVENUE BAR CHART (Orders / Sales) ───
  function renderMonthlyChart() {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
    const baseRev = [32000, 28500, 41200, 36500, 49500, 54000, 42800]; // Sums to ₹2,84,500
    const userTotal = (typeof window.currentUser !== 'undefined' && window.currentUser && Number(window.currentUser.totalSales)) || 0;
    const baseSum = 284500;
    const scale = userTotal > 0 ? (userTotal / baseSum) : 1;
    const rev = baseRev.map(v => Math.round(v * scale));

    return makeChart('monthlyRevChart', 'bar', months, rev, {
      label: 'Monthly Revenue (₹)',
      legend: true,
      yTickFormatter: (v) => '₹' + (v >= 1000 ? Math.round(v / 1000) + 'k' : v),
      tooltipFormatter: (ctx) => `Revenue: ₹${Number(ctx.parsed.y).toLocaleString('en-IN')}`,
      datasetOpts: {
        borderRadius: 6,
        backgroundColor: months.map((_, i) => i === months.length - 1 ? 'rgba(248, 113, 113, 0.9)' : 'rgba(239, 68, 68, 0.65)'),
        borderColor: '#ef4444',
        borderWidth: 1.5
      }
    });
  }
  window.renderMonthlyChart = renderMonthlyChart;

  // ─── 4. CROP REVENUE PIE / DOUGHNUT (Orders / Sales) ───
  function renderCropPieChart() {
    return makeChart('cropRevChart', 'doughnut', ['Tomato', 'Onion', 'Maize', 'Others'], [45, 25, 20, 10], {
      legend: true,
      colors: ['#ef4444', '#dc2626', '#f59e0b', '#7c3aed']
    });
  }
  window.renderCropPieChart = renderCropPieChart;

  // ─── 5. INTERACTIVE APMC PRICE TREND CHART (Supply Chain) ───
  function renderPriceTrendChart(targetState) {
    const canvas = safeDestroyChart('priceTrendChart');
    if (!canvas || !window.Chart) return null;

    const dataMap = window.INDIAN_STATE_MARKET_DATA || {};
    const stateKey = targetState || window.currentMarketState || 'Andhra Pradesh';
    const data = dataMap[stateKey] || dataMap['Andhra Pradesh'] || {
      primaryCrop: 'Guntur Teja Chilli',
      unit: '₹/Qtl',
      mspPrice: 18000,
      trend30Days: [18400, 18600, 18900, 19200, 19100, 19400, 19800, 20100, 19900, 20300, 20500, 20400, 20800, 20700, 21000, 21200, 20900, 21300, 21500, 21400, 21600, 21500, 21800, 21700, 21900, 21600, 21800, 22000, 21700, 21500],
      secondaryCrop: 'Basmati Paddy (Pusa 1121)',
      secondary30Days: [3900, 3950, 4000, 4020, 4080, 4100, 4150, 4120, 4180, 4200, 4250, 4220, 4280, 4300, 4320, 4300, 4350, 4320, 4380, 4400, 4390, 4420, 4450, 4410, 4460, 4480, 4450, 4500, 4480, 4520]
    };
    window.currentMarketState = stateKey;

    const days = Array.from({ length: 30 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (29 - i));
      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    });

    const mspArray = Array(30).fill(data.mspPrice);

    const titleEl = document.getElementById('priceTrendTitle');
    if (titleEl) {
      titleEl.innerHTML = `📊 Price Trend — <strong>${stateKey}</strong> (${data.primaryCrop} & ${data.secondaryCrop})`;
    }

    try {
      const chartInst = new window.Chart(canvas, {
        type: 'line',
        data: {
          labels: days,
          datasets: [
            {
              label: `${data.primaryCrop} (${data.unit})`,
              data: data.trend30Days,
              borderColor: '#ef4444',
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              borderWidth: 2.5,
              tension: 0.35,
              pointRadius: 2,
              pointHoverRadius: 6,
              fill: true
            },
            {
              label: `${data.secondaryCrop} (${data.unit})`,
              data: data.secondary30Days,
              borderColor: '#38bdf8',
              backgroundColor: 'rgba(56, 189, 248, 0.06)',
              borderWidth: 2,
              tension: 0.35,
              pointRadius: 1,
              pointHoverRadius: 5,
              fill: false
            },
            {
              label: `Govt MSP Floor (${data.mspPrice} ${data.unit})`,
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
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: true,
              position: 'top',
              labels: { color: '#e2e8f0', font: { family: "'Outfit', sans-serif", size: 11 }, boxWidth: 14 }
            },
            tooltip: {
              backgroundColor: 'rgba(10, 10, 15, 0.95)',
              titleFont: { family: "'Outfit', sans-serif", size: 12, weight: 'bold' },
              bodyFont: { family: "'Outfit', sans-serif", size: 11 },
              borderColor: 'rgba(239, 68, 68, 0.3)',
              borderWidth: 1,
              padding: 10
            }
          },
          scales: {
            x: { ticks: { color: '#6b7280', font: { size: 10 } }, grid: { color: 'rgba(239, 68, 68, 0.08)' } },
            y: { ticks: { color: '#6b7280', font: { size: 10 } }, grid: { color: 'rgba(239, 68, 68, 0.08)' } }
          }
        }
      });
      window._priceTrendChartInst = chartInst;
      return chartInst;
    } catch (e) {
      console.error('[Charts] Error in renderPriceTrendChart:', e);
      return null;
    }
  }
  window.renderPriceTrendChart = renderPriceTrendChart;

  // ─── 6. INTERACTIVE APMC DEMAND BAR CHART (Market Prices) ───
  function renderDemandChart(targetState) {
    const canvas = safeDestroyChart('demandChart');
    if (!canvas || !window.Chart) return null;

    const dataMap = window.INDIAN_STATE_MARKET_DATA || {};
    const stateKey = targetState || window.currentMarketState || 'Andhra Pradesh';
    const data = dataMap[stateKey] || dataMap['Andhra Pradesh'] || {
      demandLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      demand7Days: [88, 92, 95, 91, 96, 99, 94]
    };

    const demandTitleEl = document.getElementById('demandChartTitle');
    if (demandTitleEl) {
      demandTitleEl.innerHTML = `📈 e-NAM Mandi Demand — <strong>${stateKey}</strong> (7-Day Forecast)`;
    }

    const values = Array.isArray(data.demand7Days) ? data.demand7Days : [88, 92, 95, 91, 96, 99, 94];
    const peak = Math.max(...values);

    try {
      const chartInst = new window.Chart(canvas, {
        type: 'bar',
        data: {
          labels: data.demandLabels || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          datasets: [{
            label: `${stateKey} e-NAM Demand Index (0–100)`,
            data: values,
            backgroundColor: values.map(v => v === peak ? 'rgba(248, 113, 113, 0.92)' : 'rgba(239, 68, 68, 0.62)'),
            hoverBackgroundColor: 'rgba(248, 113, 113, 0.95)',
            borderColor: '#ef4444',
            borderWidth: 1.5,
            borderRadius: 6,
            barPercentage: 0.65,
            maxBarThickness: 44
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { labels: { color: '#e2e8f0', font: { family: "'Outfit', sans-serif", size: 11 }, boxWidth: 14 } },
            tooltip: {
              backgroundColor: 'rgba(10, 10, 15, 0.95)',
              borderColor: 'rgba(239, 68, 68, 0.35)',
              borderWidth: 1,
              padding: 10,
              callbacks: {
                label: (ctx) => `Demand Index: ${ctx.parsed.y} / 100`
              }
            }
          },
          scales: {
            x: { ticks: { color: '#9ca3af', font: { size: 10 } }, grid: { color: 'rgba(239, 68, 68, 0.08)' } },
            y: {
              beginAtZero: true,
              min: 0,
              max: 100,
              ticks: {
                color: '#9ca3af',
                font: { size: 10 },
                stepSize: 20,
                callback: (v) => `${v}%`
              },
              grid: { color: 'rgba(239, 68, 68, 0.08)' }
            }
          }
        }
      });
      window._demandChartInst = chartInst;
      return chartInst;
    } catch (e) {
      console.error('[Charts] Error in renderDemandChart:', e);
      return null;
    }
  }
  window.renderDemandChart = renderDemandChart;

  // ─── 7. ADMIN CHARTS (Growth & Revenue Distribution) ───
  function renderAdminCharts() {
    const growthCanvas = safeDestroyChart('adminGrowthChart');
    const revCanvas = safeDestroyChart('adminRevChart');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];

    if (growthCanvas && window.Chart) {
      try {
        new window.Chart(growthCanvas, {
          type: 'line',
          data: {
            labels: months,
            datasets: [
              { label: 'Farmers', data: [38000, 40200, 42800, 44100, 46200, 48500, 50248], borderColor: '#ef4444', tension: 0.4, fill: false, pointRadius: 3 },
              { label: 'Buyers', data: [800, 920, 1050, 1100, 1180, 1240, 1284], borderColor: '#06b6d4', tension: 0.4, fill: false, pointRadius: 3 }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: '#e2e8f0', font: { family: "'Outfit', sans-serif", size: 11 }, boxWidth: 12 } } },
            scales: {
              x: { ticks: { color: '#6b7280', font: { size: 10 } }, grid: { color: 'rgba(239, 68, 68, 0.08)' } },
              y: { ticks: { color: '#6b7280', font: { size: 10 } }, grid: { color: 'rgba(239, 68, 68, 0.08)' } }
            }
          }
        });
      } catch (e) { console.warn('Admin growth chart error:', e); }
    }

    if (revCanvas && window.Chart) {
      try {
        new window.Chart(revCanvas, {
          type: 'doughnut',
          data: {
            labels: ['Certificates', 'Marketplace', 'Subscriptions', 'API'],
            datasets: [{
              data: [35, 45, 15, 5],
              backgroundColor: ['#ef4444', '#b91c1c', '#f59e0b', '#7c3aed'],
              borderWidth: 0
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: '#e2e8f0', font: { family: "'Outfit', sans-serif", size: 11 } } } }
          }
        });
      } catch (e) { console.warn('Admin rev chart error:', e); }
    }
  }
  window.renderAdminCharts = renderAdminCharts;

  // ─── 8. ANALYTICS CHARTS (Platform Insights) ───
  function renderAnalyticsCharts() {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

    // 1. Monthly Revenue Bar Chart
    const revCanvas = safeDestroyChart('analyticsRevChart') || safeDestroyChart('scansChart') || safeDestroyChart('revTrendChart');
    if (revCanvas) {
      makeChart(revCanvas, 'bar', months, [42, 55, 48, 62, 58, 71], {
        label: 'Revenue (₹ Lakh)',
        legend: true,
        beginAtZero: true,
        yTickFormatter: (v) => `₹${v}L`,
        tooltipFormatter: (ctx) => `Revenue: ₹${ctx.parsed.y} Lakh`,
        datasetOpts: {
          borderRadius: 6,
          backgroundColor: months.map((_, i) => i === months.length - 1 ? 'rgba(248, 113, 113, 0.9)' : 'rgba(239, 68, 68, 0.65)'),
          borderColor: '#ef4444',
          borderWidth: 1.5
        }
      });
    }

    // 2. Disease Distribution
    const disCanvas = safeDestroyChart('analyticsDiseaseChart') || safeDestroyChart('diseaseChart');
    if (disCanvas) {
      makeChart(disCanvas, 'pie', ['Leaf Disease', 'Pest Attack', 'Healthy', 'Deficiency'], [35, 20, 30, 15], {
        legend: true,
        colors: ['#ef4444', '#f97316', '#22c55e', '#f59e0b'],
        tooltipFormatter: (ctx) => `${ctx.label}: ${ctx.parsed}%`
      });
    }

    // 3. Farmer Growth
    const farmerCanvas = safeDestroyChart('analyticsFarmerChart') || safeDestroyChart('stateChart');
    if (farmerCanvas) {
      makeChart(farmerCanvas, 'line', months, [320, 410, 480, 540, 620, 700], {
        label: 'Active Farmers',
        borderColor: '#ef4444',
        borderWidth: 2
      });
    }

    // 4. Weather / IoT Avg Trend
    const weatherCanvas = safeDestroyChart('analyticsWeatherChart');
    if (weatherCanvas) {
      makeChart(weatherCanvas, 'line', months, [28, 30, 34, 33, 31, 29], {
        label: 'Avg Temp (°C)',
        yTickFormatter: (v) => `${v}°C`,
        tooltipFormatter: (ctx) => `Avg Temp: ${ctx.parsed.y}°C`,
        datasetOpts: {
          borderColor: '#06b6d4',
          pointBackgroundColor: '#06b6d4',
          backgroundColor: 'rgba(6, 182, 212, 0.12)'
        }
      });
    }
  }
  window.renderAnalyticsCharts = renderAnalyticsCharts;

  // ─── 9. IOT SENSOR TREND CHARTS ───
  function renderIoTCharts() {
    setTimeout(() => {
      const tempCanvas = safeDestroyChart('iotTempChart');
      const soilCanvas = safeDestroyChart('iotSoilChart');
      if (!window.Chart || (!tempCanvas && !soilCanvas)) return;

      const labels = Array.from({ length: 24 }, (_, i) => `${23 - i}h ago`).reverse();
      const tempData = Array.from({ length: 24 }, () => Math.round(24 + Math.random() * 8));
      const humData = Array.from({ length: 24 }, () => Math.round(55 + Math.random() * 30));
      const moistData = Array.from({ length: 24 }, () => Math.round(35 + Math.random() * 35));
      const phData = Array.from({ length: 24 }, () => parseFloat((6.2 + Math.random() * 0.8).toFixed(1)));

      const chartDefaults = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#fecaca', font: { family: "'Outfit', sans-serif", size: 11 } } },
          tooltip: { backgroundColor: 'rgba(10, 10, 15, 0.95)', borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.3)' }
        },
        scales: {
          x: { ticks: { color: '#6b7280', font: { size: 9 }, maxTicksLimit: 8 }, grid: { color: 'rgba(239, 68, 68, 0.06)' } },
          y: { ticks: { color: '#6b7280', font: { size: 9 } }, grid: { color: 'rgba(239, 68, 68, 0.06)' } }
        }
      };

      if (tempCanvas) {
        try {
          new window.Chart(tempCanvas, {
            type: 'line',
            data: {
              labels,
              datasets: [
                { label: 'Temp (°C)', data: tempData, borderColor: '#f97316', backgroundColor: 'rgba(249, 115, 22, 0.08)', tension: 0.4, pointRadius: 0, fill: true },
                { label: 'Humidity (%)', data: humData, borderColor: '#06b6d4', backgroundColor: 'rgba(6, 182, 212, 0.08)', tension: 0.4, pointRadius: 0, fill: true }
              ]
            },
            options: { ...chartDefaults }
          });
        } catch (e) { console.warn('IoT Temp chart error:', e); }
      }

      if (soilCanvas) {
        try {
          new window.Chart(soilCanvas, {
            type: 'line',
            data: {
              labels,
              datasets: [
                { label: 'Soil Moisture (%)', data: moistData, borderColor: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.08)', tension: 0.4, pointRadius: 0, fill: true },
                { label: 'Soil pH', data: phData, borderColor: '#a78bfa', backgroundColor: 'rgba(167, 139, 250, 0.08)', tension: 0.4, pointRadius: 0, fill: true, yAxisID: 'y2' }
              ]
            },
            options: {
              ...chartDefaults,
              scales: {
                ...chartDefaults.scales,
                y2: { position: 'right', ticks: { color: '#6b7280', font: { size: 9 } }, grid: { display: false }, suggestedMin: 5, suggestedMax: 9 }
              }
            }
          });
        } catch (e) { console.warn('IoT Soil chart error:', e); }
      }
    }, 50);
  }
  window.renderIoTCharts = renderIoTCharts;

})();
