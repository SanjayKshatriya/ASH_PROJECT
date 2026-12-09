const fs = require('fs');

let indexHtml = fs.readFileSync('index.html', 'utf8');

// 1. Add marketplace.js and qrcode.min.js to scripts in index.html
if (!indexHtml.includes('js/marketplace.js')) {
  indexHtml = indexHtml.replace(
    '<script src="js/landing.js"></script>',
    '<script src="js/vendor/qrcode.min.js"></script>\n  <script src="js/marketplace.js"></script>\n  <script src="js/landing.js"></script>'
  );
  console.log('✅ Added marketplace.js and qrcode.min.js to index.html scripts!');
}

// 2. Add Featured Farm Produce Marketplace Section right after liveMarket section
const targetSection = `</section>

<!-- ░░ 2. GENERATE LIVE MAP — INTERACTIVE INDIA MANDIS & SUPPLY CORRIDORS ░░ -->`;

const marketplaceSection = `</section>

<!-- ░░ 1.5. LIVE DIRECT FARM PRODUCE MARKETPLACE ░░ -->
<section id="produceMarket" style="padding:40px 24px 60px;position:relative;z-index:2;max-width:1200px;margin:0 auto">
  <div style="background:rgba(10,10,15,0.92);border:1.5px solid rgba(239,68,68,0.3);border-radius:20px;padding:26px;box-shadow:0 20px 60px rgba(0,0,0,0.8),0 0 35px rgba(239,68,68,0.15)">
    
    <!-- Header with Live Cart Button -->
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px;margin-bottom:24px;border-bottom:1px solid rgba(239,68,68,0.18);padding-bottom:18px">
      <div>
        <div style="display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:99px;background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.4);color:#fca5a5;font-size:0.75rem;font-weight:800;text-transform:uppercase;margin-bottom:6px">
          <span>🏅</span> 100% Direct APMC Verified Indian Harvests
        </div>
        <h2 style="font-size:1.6rem;font-weight:900;color:#ffffff;letter-spacing:-0.02em;margin:0">
          Direct Farm Produce Marketplace
        </h2>
        <p style="font-size:0.85rem;color:rgba(254,202,202,0.8);margin:4px 0 0">
          Zero Middlemen • APEDA & AI Certified Organic Crops Directly from Sanjay Naidu & Verified Farmers
        </p>
      </div>

      <div style="display:flex;gap:10px;align-items:center">
        <button onclick="toggleCart()" style="position:relative;padding:10px 22px;background:linear-gradient(135deg,#ef4444,#b91c1c);border:none;border-radius:12px;color:white;font-family:'Outfit',sans-serif;font-weight:800;font-size:.85rem;cursor:pointer;display:flex;align-items:center;gap:8px;box-shadow:0 6px 20px rgba(239,68,68,0.4)">
          <span>🛒 View Cart</span>
          <span id="cartBadge" style="background:#ffffff;color:#b91c1c;border-radius:50%;width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;font-size:.72rem;font-weight:900">0</span>
        </button>
      </div>
    </div>

    <!-- Category Filter Chips -->
    <div style="display:flex;gap:10px;overflow-x:auto;padding-bottom:12px;margin-bottom:20px" id="landingProduceFilters">
      <button onclick="filterLandingProduce('all', this)" class="landing-filter-btn active" style="padding:8px 16px;border-radius:99px;border:1px solid rgba(239,68,68,0.4);background:linear-gradient(135deg,#ef4444,#b91c1c);color:#fff;font-size:.78rem;font-weight:700;cursor:pointer">🌾 All Produce</button>
      <button onclick="filterLandingProduce('spices', this)" class="landing-filter-btn" style="padding:8px 16px;border-radius:99px;border:1px solid rgba(239,68,68,0.2);background:rgba(0,0,0,0.3);color:rgba(254,202,202,0.8);font-size:.78rem;font-weight:700;cursor:pointer">🌿 Spices (Turmeric / Chilli)</button>
      <button onclick="filterLandingProduce('grains', this)" class="landing-filter-btn" style="padding:8px 16px;border-radius:99px;border:1px solid rgba(239,68,68,0.2);background:rgba(0,0,0,0.3);color:rgba(254,202,202,0.8);font-size:.78rem;font-weight:700;cursor:pointer">🍚 Royal Basmati & Grains</button>
      <button onclick="filterLandingProduce('vegetables', this)" class="landing-filter-btn" style="padding:8px 16px;border-radius:99px;border:1px solid rgba(239,68,68,0.2);background:rgba(0,0,0,0.3);color:rgba(254,202,202,0.8);font-size:.78rem;font-weight:700;cursor:pointer">🍅 Fresh Vegetables</button>
      <button onclick="filterLandingProduce('fruits', this)" class="landing-filter-btn" style="padding:8px 16px;border-radius:99px;border:1px solid rgba(239,68,68,0.2);background:rgba(0,0,0,0.3);color:rgba(254,202,202,0.8);font-size:.78rem;font-weight:700;cursor:pointer">🥭 Organic Fruits</button>
    </div>

    <!-- Product Grid -->
    <div id="landingProduceGrid" style="display:grid;grid-template-columns:repeat(auto-fill, minmax(250px, 1fr));gap:20px"></div>
  </div>
</section>

<!-- ░░ 2. GENERATE LIVE MAP — INTERACTIVE INDIA MANDIS & SUPPLY CORRIDORS ░░ -->`;

if (!indexHtml.includes('id="produceMarket"')) {
  indexHtml = indexHtml.replace(targetSection, marketplaceSection);
  console.log('✅ Added produceMarket section to index.html!');
}

// 3. Mount Cart Drawer and Checkout Modal in index.html body if not present
if (!indexHtml.includes('id="cartDrawer"')) {
  const drawerAndModalHtml = `
  <!-- Cart Slide-over Drawer -->
  <div id="cartDrawer" style="display:none;position:fixed;right:0;top:0;height:100vh;width:380px;max-width:90vw;background:rgba(10,10,15,0.98);backdrop-filter:blur(24px);border-left:1px solid rgba(239,68,68,0.25);z-index:9990;padding:24px;overflow-y:auto;box-shadow:-10px 0 40px rgba(0,0,0,0.7)">
    <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:16px;border-bottom:1px solid rgba(239,68,68,0.15);margin-bottom:20px">
      <h3 style="font-size:1.1rem;font-weight:800;display:flex;align-items:center;gap:8px;color:#ffffff">
        <span>🛒</span> Shopping Cart
      </h3>
      <button onclick="toggleCart()" style="background:rgba(255,255,255,0.08);border:none;width:32px;height:32px;border-radius:50%;color:#f8fafc;cursor:pointer;font-size:.9rem">✕</button>
    </div>
    <div id="cartContent"></div>
  </div>

  <!-- Razorpay / UPI Payment Simulation Modal -->
  <div id="checkoutModal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(10px);z-index:9999;align-items:center;justify-content:center;padding:16px">
    <div class="glass-card" style="max-width:480px;width:100%;padding:28px;border-radius:20px;border:1px solid rgba(239,68,68,0.3);position:relative;background:#0c0c14">
      <button onclick="closeCheckoutModal()" style="position:absolute;top:16px;right:16px;background:none;border:none;color:#fff;font-size:1.1rem;cursor:pointer">✕</button>
      
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px">
        <div style="width:36px;height:36px;border-radius:8px;background:linear-gradient(135deg,#ef4444,#b91c1c);display:flex;align-items:center;justify-content:center;font-size:1.2rem">💳</div>
        <div>
          <h3 style="font-size:1.15rem;font-weight:800;color:#ffffff">Direct APMC Checkout</h3>
          <div style="font-size:.72rem;color:rgba(254,202,202,0.7)">Razorpay + NPCI Instant UPI Escrow Settlement</div>
        </div>
      </div>

      <div style="background:rgba(0,0,0,0.35);padding:14px;border-radius:12px;margin-bottom:16px;border:1px solid rgba(239,68,68,0.15)">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:.82rem">
          <span style="color:#9ca3af">Order Total:</span>
          <strong id="modalTotalAmt" style="color:#f87171;font-size:1.05rem">₹0</strong>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:.75rem;color:rgba(254,202,202,0.7)">
          <span>Direct to Farmer Account:</span>
          <span id="modalFarmerName">Verified Farmer</span>
        </div>
      </div>

      <!-- Payment Method Tabs -->
      <div style="margin-bottom:16px">
        <label style="font-size:.7rem;font-weight:700;color:#9ca3af;text-transform:uppercase;margin-bottom:6px;display:block">Select Payment Option</label>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
          <button class="pay-tab-btn active" id="payTabUPI" onclick="switchPayTab('upi')" style="padding:10px;border-radius:8px;border:1px solid #f87171;background:rgba(239,68,68,0.15);color:#f87171;font-weight:700;font-size:.78rem;cursor:pointer">📱 UPI / QR</button>
          <button class="pay-tab-btn" id="payTabCard" onclick="switchPayTab('card')" style="padding:10px;border-radius:8px;border:1px solid rgba(239,68,68,0.15);background:rgba(0,0,0,0.25);color:rgba(254,202,202,0.7);font-weight:700;font-size:.78rem;cursor:pointer">🏦 NEFT / RTGS</button>
          <button class="pay-tab-btn" id="payTabCOD" onclick="switchPayTab('cod')" style="padding:10px;border-radius:8px;border:1px solid rgba(239,68,68,0.15);background:rgba(0,0,0,0.25);color:rgba(254,202,202,0.7);font-weight:700;font-size:.78rem;cursor:pointer">🚚 Mandi COD</button>
        </div>
      </div>

      <!-- UPI Tab Content -->
      <div id="payContentUPI" style="text-align:center;padding:12px;background:rgba(0,0,0,0.25);border-radius:12px;margin-bottom:20px">
        <div id="modalQrCode" style="display:inline-block;padding:10px;background:white;border-radius:10px;margin-bottom:10px"></div>
        <div style="font-size:.72rem;color:rgba(254,202,202,0.7)">Scan using GPay, PhonePe, Paytm, or BHIM UPI</div>
        <div style="font-size:.78rem;font-weight:700;color:#f87171;margin-top:4px">UPI ID: agri.smart.hub@okaxis</div>
      </div>

      <!-- Bank Tab Content -->
      <div id="payContentCard" style="display:none;padding:14px;background:rgba(0,0,0,0.25);border-radius:12px;margin-bottom:20px;font-size:.78rem">
        <div style="margin-bottom:6px"><span style="color:#9ca3af">Bank:</span> <strong>State Bank of India (SBI)</strong></div>
        <div style="margin-bottom:6px"><span style="color:#9ca3af">Account:</span> <strong>AGRI SMART HUB ESCROW A/C</strong></div>
        <div style="margin-bottom:6px"><span style="color:#9ca3af">A/C No:</span> <strong>408192847291</strong></div>
        <div><span style="color:#9ca3af">IFSC:</span> <strong>SBIN0001234</strong></div>
      </div>

      <!-- COD Tab Content -->
      <div id="payContentCOD" style="display:none;padding:14px;background:rgba(0,0,0,0.25);border-radius:12px;margin-bottom:20px;font-size:.78rem;color:#fca5a5">
        📦 <strong>Mandi Cash on Delivery:</strong> Pay at the APMC terminal or farm-gate upon physical grade inspection & moisture validation.
      </div>

      <button id="paySubmitBtn" onclick="processPayment()" style="width:100%;padding:14px;background:linear-gradient(135deg,#ef4444,#b91c1c);border:none;border-radius:12px;color:white;font-family:'Outfit',sans-serif;font-weight:800;font-size:.9rem;cursor:pointer">
        Authorize & Generate E-Way Bill 📦
      </button>
    </div>
  </div>
  `;

  indexHtml = indexHtml.replace('</body>', drawerAndModalHtml + '\n</body>');
  console.log('✅ Added Cart Drawer & Checkout Modal to index.html body!');
}

// 4. Add initialization script in index.html
const initScript = `
<script>
  // ─── RENDER LANDING PRODUCE MARKETPLACE ───
  let activeLandingCategory = 'all';

  function renderLandingProduce(category = 'all') {
    const grid = document.getElementById('landingProduceGrid');
    if (!grid) return;
    const prods = (typeof ASH !== 'undefined' && ASH.products) ? ASH.products : [];
    const filtered = category === 'all' ? prods : prods.filter(p => p.category === category);

    grid.innerHTML = filtered.map(p => \`
      <div class="product-card glass-card" style="border-radius:14px;overflow:hidden;border:1px solid rgba(239,68,68,0.22);display:flex;flex-direction:column;background:rgba(12,12,18,0.85);transition:transform .2s ease,box-shadow .2s ease" onmouseover="this.style.transform='translateY(-4px)';this.style.boxShadow='0 12px 30px rgba(0,0,0,0.6)'" onmouseout="this.style.transform='none';this.style.boxShadow='none'">
        <div style="height:150px;position:relative;background:#050508;overflow:hidden">
          \${p.image ? \`<img src="\${p.image}" alt="\${p.name}" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'" />\` : ''}
          <div style="position:absolute;inset:0;display:\${p.image ? 'none' : 'flex'};align-items:center;justify-content:center;font-size:3.5rem">
            \${p.emoji || '🌾'}
          </div>
          <div style="position:absolute;top:8px;left:8px;background:rgba(10,10,15,0.88);backdrop-filter:blur(6px);border:1px solid rgba(239,68,68,0.4);border-radius:99px;padding:3px 8px;font-size:.65rem;font-weight:800;color:#f87171">
            🏅 AI Certified · Grade \${p.grade || 'A+'}
          </div>
          <div style="position:absolute;bottom:8px;right:8px;background:rgba(0,0,0,0.75);padding:2px 8px;border-radius:6px;font-size:.65rem;font-weight:700;color:#4ade80">
            Stock: \${p.quantity} \${p.unit}
          </div>
        </div>
        <div class="product-body" style="padding:14px;display:flex;flex-direction:column;flex:1">
          <div class="product-name" style="font-weight:800;font-size:.9rem;color:#ffffff;margin-bottom:4px">\${p.name}</div>
          <div class="product-farmer" style="font-size:.75rem;color:#fca5a5;margin-bottom:2px">👨‍🌾 \${p.farmer} · 📍 \${p.location}</div>
          \${p.certificate_id ? \`<div style="font-size:.68rem;color:#9ca3af;margin-bottom:8px">Cert: \${p.certificate_id}</div>\` : '<div style="margin-bottom:8px"></div>'}
          <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;padding-top:10px;border-top:1px solid rgba(239,68,68,0.12)">
            <div class="product-price" style="font-size:1.15rem;font-weight:900;color:#f87171">₹\${p.price}<span style="font-size:.72rem;color:#9ca3af">/\${p.unit}</span></div>
            <button class="btn-add-cart" onclick="window.openAddToCartModal('\${p.id}')" style="padding:8px 14px;border-radius:8px;background:linear-gradient(135deg,#ef4444,#b91c1c);border:none;color:#fff;font-weight:700;font-size:.78rem;cursor:pointer">
              🛒 Add to Cart
            </button>
          </div>
        </div>
      </div>
    \`).join('');
  }

  function filterLandingProduce(cat, btn) {
    activeLandingCategory = cat;
    document.querySelectorAll('.landing-filter-btn').forEach(b => {
      b.style.background = 'rgba(0,0,0,0.3)';
      b.style.color = 'rgba(254,202,202,0.8)';
      b.style.borderColor = 'rgba(239,68,68,0.2)';
    });
    if (btn) {
      btn.style.background = 'linear-gradient(135deg,#ef4444,#b91c1c)';
      btn.style.color = '#ffffff';
      btn.style.borderColor = 'rgba(239,68,68,0.4)';
    }
    renderLandingProduce(cat);
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderLandingProduce('all');
    if (typeof updateCartBadge === 'function') updateCartBadge();
  });
</script>
`;

if (!indexHtml.includes('renderLandingProduce')) {
  indexHtml = indexHtml.replace('</body>', initScript + '\n</body>');
  console.log('✅ Added renderLandingProduce initialization script to index.html!');
}

fs.writeFileSync('index.html', indexHtml, 'utf8');
console.log('✅ Successfully updated index.html with Live Marketplace & Add to Cart!');
