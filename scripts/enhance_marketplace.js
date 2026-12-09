const fs = require('fs');

let mJs = fs.readFileSync('js/marketplace.js', 'utf8');

// Ensure cartItems includes image
mJs = mJs.replace(
  `    cartItems.push({
      id: p.id,
      name: p.name,
      price: p.price,
      unit: p.unit,
      emoji: p.emoji || '🌾',
      farmer: p.farmer || 'Farmer',
      qty: 1
    });`,
  `    cartItems.push({
      id: p.id,
      name: p.name,
      price: p.price,
      unit: p.unit,
      emoji: p.emoji || '🌾',
      image: p.image || null,
      farmer: p.farmer || 'Farmer',
      location: p.location || 'India',
      qty: (typeof defaultQty === 'number' && defaultQty > 0) ? defaultQty : 1
    });`
);

// Update renderCartContent to render real item images
const oldCartItemRender = `<span style="font-size:1.6rem">\${item.emoji}</span>`;
const newCartItemRender = `<div style="width:52px;height:52px;border-radius:8px;overflow:hidden;background:#0c0c12;flex-shrink:0;position:relative">
            \${item.image ? \`<img src="\${item.image}" alt="\${item.name}" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'" />\` : ''}
            <div style="display:\${item.image ? 'none' : 'flex'};align-items:center;justify-content:center;height:100%;font-size:1.8rem">\${item.emoji || '🌾'}</div>
          </div>`;

if (mJs.includes(oldCartItemRender)) {
  mJs = mJs.replace(oldCartItemRender, newCartItemRender);
  console.log('✅ Updated renderCartContent with real item images!');
}

// Add Quantity Modal and Order Confirmation logic to marketplace.js
const modalCode = `
// ─── REALISTIC ADD TO CART QUANTITY MODAL ───
let currentModalProduct = null;
let currentModalQty = 10;

window.openAddToCartModal = function(id) {
  const allProds = (window.ASH_DB && window.ASH_DB.getAll) ? window.ASH_DB.getAll('products') : (typeof ASH !== 'undefined' ? (ASH.products || []) : []);
  const p = allProds.find(x => x.id === id);
  if (!p) {
    if (typeof showToast === 'function') showToast('Product not found', 'error');
    return;
  }

  currentModalProduct = p;
  currentModalQty = p.unit === 'qtl' ? 1 : 10;

  let modal = document.getElementById('addToCartModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'addToCartModal';
    modal.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(10px);z-index:9999;align-items:center;justify-content:center;padding:16px';
    document.body.appendChild(modal);
  }

  renderAddToCartModalContent();
  modal.style.display = 'flex';
};

window.closeAddToCartModal = function() {
  const modal = document.getElementById('addToCartModal');
  if (modal) modal.style.display = 'none';
};

window.setModalQty = function(qty) {
  currentModalQty = Math.max(1, qty);
  const input = document.getElementById('modalQtyInput');
  if (input) input.value = currentModalQty;
  updateModalPricePreview();
};

window.adjustModalQty = function(delta) {
  currentModalQty = Math.max(1, currentModalQty + delta);
  const input = document.getElementById('modalQtyInput');
  if (input) input.value = currentModalQty;
  updateModalPricePreview();
};

function updateModalPricePreview() {
  if (!currentModalProduct) return;
  const subtotal = currentModalQty * currentModalProduct.price;
  const mandiCess = Math.round(subtotal * 0.015);
  const total = subtotal + mandiCess;

  const subEl = document.getElementById('modalSubtotalText');
  if (subEl) subEl.textContent = \`₹\${subtotal.toLocaleString('en-IN')}\`;
  const totalEl = document.getElementById('modalGrandTotalText');
  if (totalEl) totalEl.textContent = \`₹\${total.toLocaleString('en-IN')}\`;
}

function renderAddToCartModalContent() {
  const modal = document.getElementById('addToCartModal');
  if (!modal || !currentModalProduct) return;
  const p = currentModalProduct;
  const subtotal = currentModalQty * p.price;
  const mandiCess = Math.round(subtotal * 0.015);
  const total = subtotal + mandiCess;

  modal.innerHTML = \`
    <div class="glass-card" style="max-width:460px;width:100%;border-radius:20px;background:#0c0c14;border:1px solid rgba(239,68,68,0.35);overflow:hidden;box-shadow:0 25px 60px rgba(0,0,0,0.8);position:relative">
      <button onclick="closeAddToCartModal()" style="position:absolute;top:14px;right:14px;background:rgba(255,255,255,0.12);border:none;width:32px;height:32px;border-radius:50%;color:#fff;cursor:pointer;font-size:1rem;z-index:10">✕</button>

      <!-- Real Produce Photo Header -->
      <div style="height:170px;position:relative;background:#050508;overflow:hidden">
        \${p.image ? \`<img src="\${p.image}" alt="\${p.name}" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'" />\` : ''}
        <div style="position:absolute;inset:0;display:\${p.image ? 'none' : 'flex'};align-items:center;justify-content:center;font-size:4rem">
          \${p.emoji || '🌾'}
        </div>
        <div style="position:absolute;inset:0;background:linear-gradient(to top, rgba(12,12,20,0.95), transparent 60%)"></div>
        <div style="position:absolute;bottom:12px;left:16px;right:16px;display:flex;justify-content:space-between;align-items:flex-end">
          <div>
            <span style="font-size:.65rem;padding:3px 10px;border-radius:99px;background:rgba(239,68,68,0.25);border:1px solid rgba(239,68,68,0.5);color:#fca5a5;font-weight:800">
              🏅 AI Certified · Grade \${p.grade || 'A+'}
            </span>
            <h3 style="font-size:1.1rem;font-weight:900;color:#fff;margin-top:6px">\${p.name}</h3>
          </div>
          <div style="text-align:right">
            <div style="font-size:1.25rem;font-weight:900;color:#f87171">₹\${p.price}</div>
            <div style="font-size:.7rem;color:#9ca3af">per \${p.unit}</div>
          </div>
        </div>
      </div>

      <!-- Modal Body -->
      <div style="padding:20px">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:.78rem;color:#9ca3af;margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid rgba(239,68,68,0.15)">
          <span>👨‍🌾 Farmer: <strong style="color:#ffffff">\${p.farmer}</strong></span>
          <span>📍 Origin: <strong style="color:#ffffff">\${p.location}</strong></span>
        </div>

        <!-- Quantity Picker -->
        <div style="margin-bottom:16px">
          <label style="font-size:.75rem;font-weight:700;color:#fca5a5;text-transform:uppercase;margin-bottom:8px;display:block">
            Select Order Quantity (\${p.unit})
          </label>
          <div style="display:flex;align-items:center;gap:12px">
            <button onclick="adjustModalQty(-5)" style="width:40px;height:40px;border-radius:10px;background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.3);color:#f87171;font-size:1.3rem;font-weight:800;cursor:pointer">-</button>
            <input type="number" id="modalQtyInput" value="\${currentModalQty}" onchange="setModalQty(parseInt(this.value)||1)" style="flex:1;height:40px;text-align:center;background:#050508;border:1px solid rgba(239,68,68,0.4);border-radius:10px;color:#fff;font-size:1.1rem;font-weight:800;font-family:'Outfit',sans-serif;outline:none" min="1" />
            <button onclick="adjustModalQty(5)" style="width:40px;height:40px;border-radius:10px;background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.3);color:#f87171;font-size:1.3rem;font-weight:800;cursor:pointer">+</button>
          </div>
          <!-- Quick Preset Chips -->
          <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
            ${[5, 10, 25, 50, 100].map(q => `
              <button onclick="setModalQty(${q})" style="padding:4px 12px;border-radius:99px;background:rgba(255,255,255,0.06);border:1px solid rgba(239,68,68,0.2);color:#e2e8f0;font-size:.72rem;font-weight:700;cursor:pointer">
                ${q} ${'${p.unit}'}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Transparent Indian Mandi Calculation -->
        <div style="padding:12px 16px;border-radius:12px;background:rgba(0,0,0,0.4);border:1px solid rgba(239,68,68,0.15);margin-bottom:20px;font-size:.78rem">
          <div style="display:flex;justify-content:space-between;margin-bottom:6px">
            <span style="color:#9ca3af">Produce Subtotal:</span>
            <strong id="modalSubtotalText" style="color:#ffffff">₹\${subtotal.toLocaleString('en-IN')}</strong>
          </div>
          <div style="display:flex;justify-content:space-between;margin-bottom:6px">
            <span style="color:#9ca3af">APMC Mandi Cess (1.5%):</span>
            <span style="color:#9ca3af">₹\${mandiCess}</span>
          </div>
          <div style="display:flex;justify-content:space-between;margin-bottom:6px">
            <span style="color:#9ca3af">GST on Raw Farm Produce:</span>
            <span style="color:#4ade80">0% (Nil Rated)</span>
          </div>
          <div style="display:flex;justify-content:space-between;padding-top:8px;border-top:1px solid rgba(239,68,68,0.15)">
            <span style="font-weight:800;color:#ffffff">Estimated Total:</span>
            <strong id="modalGrandTotalText" style="color:#f87171;font-size:1.05rem">₹\${total.toLocaleString('en-IN')}</strong>
          </div>
        </div>

        <!-- Action Buttons -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
          <button onclick="confirmAddToCart()" style="padding:12px;border-radius:10px;background:rgba(239,68,68,0.18);border:1px solid rgba(239,68,68,0.4);color:#f87171;font-weight:800;font-size:.82rem;font-family:'Outfit',sans-serif;cursor:pointer">
            🛒 Add to Cart
          </button>
          <button onclick="buyNowDirect()" style="padding:12px;border-radius:10px;background:linear-gradient(135deg,#ef4444,#b91c1c);border:none;color:#ffffff;font-weight:800;font-size:.82rem;font-family:'Outfit',sans-serif;cursor:pointer">
            ⚡ Buy & Checkout
          </button>
        </div>
      </div>
    </div>
  \`;
}

window.confirmAddToCart = function() {
  if (!currentModalProduct) return;
  const p = currentModalProduct;
  const qty = currentModalQty;

  const existing = cartItems.find(i => i.id === p.id);
  if (existing) {
    existing.qty += qty;
  } else {
    cartItems.push({
      id: p.id,
      name: p.name,
      price: p.price,
      unit: p.unit,
      emoji: p.emoji || '🌾',
      image: p.image || null,
      farmer: p.farmer || 'Farmer',
      location: p.location || 'India',
      qty: qty
    });
  }

  sessionStorage.setItem('ash_cart', JSON.stringify(cartItems));
  updateCartBadge();
  closeAddToCartModal();
  if (typeof showToast === 'function') {
    showToast(\`Added \${qty} \${p.unit} of \${p.name} to cart! 🛒\`, 'success');
  }

  // Smoothly open the Cart Drawer so user can inspect items
  const drawer = document.getElementById('cartDrawer');
  if (drawer) {
    drawer.style.display = 'block';
    renderCartContent();
  }
};

window.buyNowDirect = function() {
  confirmAddToCart();
  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const gst = Math.round(subtotal * 0.05);
  const delivery = subtotal >= 2000 ? 0 : 150;
  const total = subtotal + gst + delivery;
  openCheckoutModal(total);
};

// Aliases for global compatibility
window.addToCart = window.openAddToCartModal;
`;

mJs += '\n' + modalCode;
fs.writeFileSync('js/marketplace.js', mJs, 'utf8');
console.log('✅ Successfully enhanced js/marketplace.js with realistic Add-to-Cart Modal & Cart Drawer!');
