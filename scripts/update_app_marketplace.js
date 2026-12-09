const fs = require('fs');

let appHtml = fs.readFileSync('app.html', 'utf8');

// Replace buildProductCard in app.html
const oldBuildProductCard = `    // ─── PRODUCT CARD BUILDER ───
    function buildProductCard(p) {
      return \`
      <div class="product-card">
        <div class="product-img">\${p.emoji}</div>
        <div class="product-body">
          <div class="product-name">\${p.name}</div>
          <div class="product-price">₹\${p.price}/\${p.unit}</div>
          <div class="product-farmer">👨‍🌾 \${p.farmer} · \${p.location}</div>
          <div class="product-badge">🏅 AI Certified — Grade \${p.grade}</div>
          <button class="btn-add-cart" onclick="addToCart('\${p.id}')">🛒 Add to Cart</button>
        </div>
      </div>
    \`;
    }

    function addToCart(id) {
      showToast('Added to cart! 🛒', 'success', 2000);
    }`;

const newBuildProductCard = `    // ─── REALISTIC PRODUCT CARD BUILDER ───
    function buildProductCard(p) {
      return \`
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
    \`;
    }

    function addToCart(id) {
      if (typeof window.openAddToCartModal === 'function') {
        window.openAddToCartModal(id);
      } else {
        showToast('Adding to cart... 🛒', 'success', 2000);
      }
    }`;

if (appHtml.includes(oldBuildProductCard)) {
  appHtml = appHtml.replace(oldBuildProductCard, newBuildProductCard);
  console.log('✅ Replaced buildProductCard in app.html with realistic produce card!');
} else {
  console.log('Searching by substring for buildProductCard in app.html...');
  const idx = appHtml.indexOf('// ─── PRODUCT CARD BUILDER ───');
  const endIdx = appHtml.indexOf('// ─── WEATHER ───', idx);
  if (idx !== -1 && endIdx !== -1) {
    appHtml = appHtml.substring(0, idx) + newBuildProductCard + '\n\n    ' + appHtml.substring(endIdx);
    console.log('✅ Replaced buildProductCard by range in app.html!');
  }
}

// Ensure the Cart Drawer and Checkout Modal are mounted in app.html body if not already present
if (!appHtml.includes('id="cartDrawer"')) {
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

  appHtml = appHtml.replace('</body>', drawerAndModalHtml + '\n</body>');
  console.log('✅ Added Cart Drawer & Checkout Modal into app.html body!');
}

fs.writeFileSync('app.html', appHtml, 'utf8');
console.log('✅ Finished updating app.html!');
