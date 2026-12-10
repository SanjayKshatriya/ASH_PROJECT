// ============================================================
// AGRI SMART HUB — Interactive Agricultural Marketplace
// Direct Farmer-to-Buyer Trade, Cart, Razorpay / UPI Simulator & Listing
// ============================================================

let cartItems = [];
let activeCategory = 'all';
let searchQuery = '';

function renderMarketplace(container) {
  updateTopbar('Marketplace', 'Buy certified produce directly from verified farmers');
  cartItems = JSON.parse(sessionStorage.getItem('ash_cart') || '[]');

  container.innerHTML = `
    <!-- Top Action & Search Toolbar -->
    <div class="market-toolbar" style="display:flex;gap:12px;margin-bottom:20px;flex-wrap:wrap;align-items:center">
      <div class="market-search glass-card" style="flex:1;min-width:240px;padding:10px 16px;display:flex;align-items:center;gap:10px;border-radius:10px">
        <span>🔍</span>
        <input type="text" placeholder="Search crops, farmers, varieties, states…" id="marketSearch" onkeyup="filterProducts()" style="width:100%;background:none;border:none;color:#f8fafc;font-family:'Outfit',sans-serif;outline:none;font-size:.85rem" />
      </div>

      <div class="market-filters" style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px">
        ${['all', 'grains', 'vegetables', 'fruits', 'spices', 'seeds'].map(cat => `
          <button class="filter-chip ${cat === activeCategory ? 'active' : ''}" onclick="filterCategory('${cat}')" style="padding:8px 16px;border-radius:99px;border:1px solid rgba(239,68,68,0.2);background:${cat === activeCategory ? 'linear-gradient(135deg,#ef4444,#b91c1c)' : 'rgba(0,0,0,0.3)'};color:${cat === activeCategory ? '#fff' : 'rgba(254,202,202,0.8)'};font-size:.78rem;font-weight:700;cursor:pointer">
            ${cat === 'all' ? '🌾 All' : cat === 'grains' ? '🍚 Grains' : cat === 'vegetables' ? '🍅 Veggies' : cat === 'fruits' ? '🥭 Fruits' : cat === 'spices' ? '🌿 Spices' : '🌱 Seeds'}
          </button>
        `).join('')}
      </div>

      <select class="form-select" id="sortSelect" onchange="filterProducts()" style="padding:9px 12px;border-radius:10px;background:rgba(0,0,0,0.35);border:1px solid rgba(239,68,68,0.2);color:#f8fafc;font-family:'Outfit',sans-serif;font-size:.8rem;outline:none;cursor:pointer">
        <option value="default">Sort: Recommended</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
        <option value="certified">Certified First</option>
      </select>

      <button onclick="toggleCart()" style="position:relative;padding:9px 20px;background:linear-gradient(135deg,#ef4444,#b91c1c);border:none;border-radius:10px;color:white;font-family:'Outfit',sans-serif;font-weight:700;font-size:.85rem;cursor:pointer;display:flex;align-items:center;gap:8px">
        <span>🛒 Cart</span>
        <span id="cartBadge" style="background:#ef4444;color:white;border-radius:50%;width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;font-size:.68rem;font-weight:800;${cartItems.length ? '' : 'display:none'}">${cartItems.length}</span>
      </button>

      <button onclick="openAddProduceModal()" style="padding:9px 18px;border-radius:10px;background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.3);color:#f87171;font-family:'Outfit',sans-serif;font-weight:700;font-size:.82rem;cursor:pointer">
        + List My Produce
      </button>
    </div>

    <!-- Certified Quality Assurance Banner -->
    <div style="background:linear-gradient(135deg,rgba(239,68,68,0.12),rgba(185,28,28,0.08));border:1px solid rgba(239,68,68,0.25);border-radius:14px;padding:16px 20px;margin-bottom:24px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px">
      <div style="display:flex;align-items:center;gap:12px">
        <span style="font-size:1.8rem">🏅</span>
        <div>
          <div style="font-weight:800;font-size:.9rem;color:#f8fafc">Zero Middlemen • 100% Direct Farmer Sourcing</div>
          <div style="font-size:.78rem;color:rgba(254,202,202,0.7)">Every produce listing is verified with AI health inspection and laboratory grade certificate.</div>
        </div>
      </div>
      <label style="display:flex;align-items:center;gap:8px;font-size:.8rem;color:#f87171;cursor:pointer;font-weight:600">
        <input type="checkbox" id="certifiedOnly" onchange="filterProducts()" style="accent-color:#ef4444;width:16px;height:16px" />
        Show Certified Produce Only
      </label>
    </div>

    <!-- Products Grid -->
    <div class="products-grid" id="productsGrid" style="display:grid;grid-template-columns:repeat(auto-fill, minmax(240px, 1fr));gap:18px"></div>

    <!-- Cart Slide-over Drawer -->
    <div id="cartDrawer" style="display:none;position:fixed;right:0;top:0;height:100vh;width:380px;max-width:90vw;background:rgba(10,10,15,0.98);backdrop-filter:blur(24px);border-left:1px solid rgba(239,68,68,0.2);z-index:900;padding:24px;overflow-y:auto;box-shadow:-10px 0 40px rgba(0,0,0,0.6)">
      <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:16px;border-bottom:1px solid rgba(239,68,68,0.15);margin-bottom:20px">
        <h3 style="font-size:1.1rem;font-weight:800;display:flex;align-items:center;gap:8px">
          <span>🛒</span> Shopping Cart
        </h3>
        <button onclick="toggleCart()" style="background:rgba(255,255,255,0.08);border:none;width:32px;height:32px;border-radius:50%;color:#f8fafc;cursor:pointer;font-size:.9rem">✕</button>
      </div>
      <div id="cartContent"></div>
    </div>

    <!-- Razorpay / UPI Payment Simulation Modal -->
    <div id="checkoutModal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(10px);z-index:999;align-items:center;justify-content:center;padding:16px">
      <div class="glass-card" style="max-width:480px;width:100%;padding:28px;border-radius:20px;border:1px solid rgba(239,68,68,0.3);position:relative">
        <button onclick="closeCheckoutModal()" style="position:absolute;top:16px;right:16px;background:none;border:none;color:#fff;font-size:1.1rem;cursor:pointer">✕</button>
        
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px">
          <div style="width:36px;height:36px;border-radius:8px;background:linear-gradient(135deg,#ef4444,#b91c1c);display:flex;align-items:center;justify-content:center;font-size:1.2rem">💳</div>
          <div>
            <h3 style="font-size:1.15rem;font-weight:800">Secure Direct Checkout</h3>
            <div style="font-size:.72rem;color:rgba(254,202,202,0.7)">Razorpay + NPCI Instant UPI Settlement</div>
          </div>
        </div>

        <div style="background:rgba(0,0,0,0.35);padding:14px;border-radius:12px;margin-bottom:16px;border:1px solid rgba(239,68,68,0.15)">
          <div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:.82rem">
            <span style="color:var(--text-muted)">Order Total:</span>
            <strong id="modalTotalAmt" style="color:#f87171;font-size:1.05rem">₹0</strong>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:.75rem;color:rgba(254,202,202,0.7)">
            <span>Direct to Farmer Account:</span>
            <span id="modalFarmerName">Verified Farmer</span>
          </div>
        </div>

        <!-- Payment Method Tabs -->
        <div style="margin-bottom:16px">
          <label style="font-size:.7rem;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:6px;display:block">Select Payment Option</label>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
            <button class="pay-tab-btn active" id="payTabUPI" onclick="switchPayTab('upi')" style="padding:10px;border-radius:8px;border:1px solid #f87171;background:rgba(239,68,68,0.15);color:#f87171;font-weight:700;font-size:.78rem;cursor:pointer">📱 UPI / QR</button>
            <button class="pay-tab-btn" id="payTabCard" onclick="switchPayTab('card')" style="padding:10px;border-radius:8px;border:1px solid rgba(239,68,68,0.15);background:rgba(0,0,0,0.25);color:rgba(254,202,202,0.7);font-weight:700;font-size:.78rem;cursor:pointer">💳 Card</button>
            <button class="pay-tab-btn" id="payTabCOD" onclick="switchPayTab('cod')" style="padding:10px;border-radius:8px;border:1px solid rgba(239,68,68,0.15);background:rgba(0,0,0,0.25);color:rgba(254,202,202,0.7);font-weight:700;font-size:.78rem;cursor:pointer">💵 COD</button>
          </div>
        </div>

        <!-- UPI Tab Content -->
        <div id="payContentUPI" style="text-align:center;padding:12px;background:rgba(239,68,68,0.06);border-radius:12px;margin-bottom:16px">
          <div id="upiQrWrap" style="background:#fff;padding:12px;border-radius:12px;display:inline-block;margin-bottom:10px">
            <div id="modalQrCode"></div>
          </div>
          <div style="font-size:.75rem;color:rgba(254,202,202,0.8);font-family:'JetBrains Mono',monospace">upi://pay?pa=agrismarthub@icici</div>
          <div style="font-size:.68rem;color:rgba(107,114,128,0.8);margin-top:4px">Scan with GPay, PhonePe, Paytm or BHIM</div>
        </div>

        <!-- Card Tab Content -->
        <div id="payContentCard" style="display:none;flex-direction:column;gap:10px;margin-bottom:16px">
          <input type="text" class="form-input" placeholder="Card Number (4532 •••• •••• 8892)" style="width:100%" value="4532 8920 1928 8892" />
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <input type="text" class="form-input" placeholder="MM/YY" value="12/28" />
            <input type="password" class="form-input" placeholder="CVV" value="882" />
          </div>
        </div>

        <!-- COD Tab Content -->
        <div id="payContentCOD" style="display:none;padding:14px;background:rgba(0,0,0,0.3);border-radius:12px;margin-bottom:16px;font-size:.8rem;color:rgba(254,202,202,0.8)">
          📦 Pay upon delivery at your farmgate / warehouse inspection. ₹0 initial deposit required.
        </div>

        <button id="paySubmitBtn" onclick="processPayment()" style="width:100%;padding:13px;border-radius:10px;background:linear-gradient(135deg,#ef4444,#b91c1c);border:none;color:#fff;font-family:'Outfit',sans-serif;font-weight:800;font-size:.95rem;cursor:pointer;box-shadow:0 0 25px rgba(239,68,68,0.5)">
          Authorize & Place Order ✨
        </button>
      </div>
    </div>

    <!-- List Produce Modal -->
    <div id="addProduceModal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(10px);z-index:999;align-items:center;justify-content:center;padding:16px">
      <div class="glass-card" style="max-width:500px;width:100%;padding:28px;border-radius:20px;border:1px solid rgba(239,68,68,0.3);position:relative">
        <button onclick="closeAddProduceModal()" style="position:absolute;top:16px;right:16px;background:none;border:none;color:#fff;font-size:1.1rem;cursor:pointer">✕</button>
        <h3 style="font-size:1.15rem;font-weight:800;margin-bottom:6px">🌾 List Your Fresh Harvest</h3>
        <p style="font-size:.78rem;color:rgba(254,202,202,0.7);margin-bottom:18px">Publish certified crop directly to all registered institutional and retail buyers.</p>

        <div style="display:flex;flex-direction:column;gap:12px">
          <div>
            <label style="font-size:.7rem;font-weight:700;color:var(--text-muted);text-transform:uppercase">Produce Title</label>
            <input type="text" id="newProdName" placeholder="e.g. Organic Alphonso Mangoes" class="form-input" style="width:100%;margin-top:4px" />
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <div>
              <label style="font-size:.7rem;font-weight:700;color:var(--text-muted);text-transform:uppercase">Category</label>
              <select id="newProdCategory" class="form-select" style="width:100%;margin-top:4px">
                <option value="grains">Grains & Cereals</option>
                <option value="vegetables">Vegetables</option>
                <option value="fruits">Fruits</option>
                <option value="spices">Spices</option>
                <option value="seeds">Seeds</option>
              </select>
            </div>
            <div>
              <label style="font-size:.7rem;font-weight:700;color:var(--text-muted);text-transform:uppercase">Variety / Cultivar</label>
              <input type="text" id="newProdVariety" placeholder="e.g. TNJ-42 / Hybrid" class="form-input" style="width:100%;margin-top:4px" />
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">
            <div>
              <label style="font-size:.7rem;font-weight:700;color:var(--text-muted);text-transform:uppercase">Price (₹)</label>
              <input type="number" id="newProdPrice" placeholder="50" class="form-input" style="width:100%;margin-top:4px" />
            </div>
            <div>
              <label style="font-size:.7rem;font-weight:700;color:var(--text-muted);text-transform:uppercase">Unit</label>
              <select id="newProdUnit" class="form-select" style="width:100%;margin-top:4px">
                <option value="kg">per kg</option>
                <option value="quintal">per quintal</option>
                <option value="dozen">per dozen</option>
                <option value="pack">per pack</option>
              </select>
            </div>
            <div>
              <label style="font-size:.7rem;font-weight:700;color:var(--text-muted);text-transform:uppercase">Quantity</label>
              <input type="number" id="newProdQty" placeholder="500" class="form-input" style="width:100%;margin-top:4px" />
            </div>
          </div>

          <div>
            <label style="font-size:.7rem;font-weight:700;color:var(--text-muted);text-transform:uppercase">Quality Grade</label>
            <select id="newProdGrade" class="form-select" style="width:100%;margin-top:4px">
              <option value="A+">Grade A+ (Export Quality)</option>
              <option value="A">Grade A (Premium Retail)</option>
              <option value="B">Grade B (Standard Commercial)</option>
            </select>
          </div>

          <button onclick="saveNewProduce()" class="btn-primary" style="padding:12px;font-size:.9rem;font-weight:800;margin-top:8px">
            Publish Produce Listing 🚀
          </button>
        </div>
      </div>
    </div>
  `;

  filterProducts();
}

function filterCategory(cat) {
  activeCategory = cat;
  document.querySelectorAll('.filter-chip').forEach(b => {
    b.classList.toggle('active', b.textContent.toLowerCase().includes(cat === 'all' ? 'all' : cat));
  });
  filterProducts();
}

function filterProducts() {
  const search = document.getElementById('marketSearch')?.value.toLowerCase() || '';
  const certOnly = document.getElementById('certifiedOnly')?.checked || false;
  const sort = document.getElementById('sortSelect')?.value || 'default';

  // Get products from ASH_DB
  const allProds = window.ASH_DB ? window.ASH_DB.getAll('products') : (ASH.products || []);
  let filtered = [...allProds];

  if (activeCategory !== 'all') {
    filtered = filtered.filter(p => (p.category || '').toLowerCase() === activeCategory);
  }
  if (search) {
    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(search) ||
      (p.farmer && p.farmer.toLowerCase().includes(search)) ||
      (p.location && p.location.toLowerCase().includes(search)) ||
      (p.variety && p.variety.toLowerCase().includes(search))
    );
  }
  if (certOnly) {
    filtered = filtered.filter(p => p.certified || p.is_certified);
  }

  if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);
  else if (sort === 'certified') filtered.sort((a, b) => (b.certified ? 1 : 0) - (a.certified ? 1 : 0));

  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  if (!filtered.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:rgba(254,202,202,0.5)">
      <div style="font-size:3rem;margin-bottom:12px">🔍</div>
      <div style="font-size:.95rem;font-weight:700">No produce matches your filters</div>
      <div style="font-size:.78rem;margin-top:4px">Try selecting a different category or clearing search terms.</div>
    </div>`;
    return;
  }

  grid.innerHTML = filtered.map(p => `
    <div class="product-card glass-card" style="border-radius:14px;overflow:hidden;border:1px solid rgba(239,68,68,0.18);display:flex;flex-direction:column;transition:transform .2s ease,box-shadow .2s ease" onmouseover="this.style.transform='translateY(-4px)';this.style.boxShadow='0 12px 30px rgba(0,0,0,0.5)'" onmouseout="this.style.transform='none';this.style.boxShadow='none'">
      <div style="height:140px;position:relative;background:rgba(0,0,0,0.3);overflow:hidden">
        ${p.image ? `<img src="${p.image}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'" />` : ''}
        <div style="position:absolute;inset:0;display:${p.image ? 'none' : 'flex'};align-items:center;justify-content:center;font-size:3.5rem">
          ${p.emoji || '🌾'}
        </div>
        ${p.certified || p.is_certified ? `
          <div style="position:absolute;top:10px;left:10px;background:rgba(10,10,15,0.85);backdrop-filter:blur(8px);border:1px solid rgba(239,68,68,0.4);border-radius:99px;padding:3px 10px;font-size:.65rem;font-weight:800;color:#f87171;display:flex;align-items:center;gap:4px">
            🏅 AI Certified ${p.certificate_id ? `· ${p.certificate_id}` : ''}
          </div>
        ` : ''}
        <div style="position:absolute;bottom:8px;right:8px;background:rgba(0,0,0,0.7);padding:2px 8px;border-radius:6px;font-size:.65rem;font-weight:700;color:#f87171">
          Grade ${p.grade || p.quality_grade || 'A+'}
        </div>
      </div>

      <div style="padding:16px;display:flex;flex-direction:column;flex:1">
        <div style="font-weight:800;font-size:.95rem;color:#f8fafc;margin-bottom:4px">${p.name}</div>
        <div style="font-size:.75rem;color:rgba(254,202,202,0.7);margin-bottom:2px">🧑‍🌾 ${p.farmer || 'Verified Farmer'}</div>
        <div style="font-size:.7rem;color:rgba(107,114,128,0.8);margin-bottom:10px">📍 ${p.location || 'Tamil Nadu'} • Stock: ${p.quantity} ${p.unit}</div>

        <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;padding-top:12px;border-top:1px solid rgba(239,68,68,0.1)">
          <div>
            <div style="font-size:1.15rem;font-weight:900;color:#f87171">₹${p.price}<span style="font-size:.72rem;font-weight:500;color:rgba(254,202,202,0.7)">/${p.unit}</span></div>
          </div>
          <button onclick="addToCartModule('${p.id}')" style="padding:8px 16px;border-radius:8px;background:linear-gradient(135deg,#ef4444,#b91c1c);border:none;color:#fff;font-family:'Outfit',sans-serif;font-weight:700;font-size:.78rem;cursor:pointer;transition:transform .15s" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='none'">
            + Add to Cart
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

function addToCartModule(id) {
  const allProds = window.ASH_DB ? window.ASH_DB.getAll('products') : (ASH.products || []);
  const p = allProds.find(x => x.id === id);
  if (!p) return;

  const existing = cartItems.find(i => i.id === id);
  if (existing) {
    existing.qty += 1;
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
      qty: (typeof defaultQty === 'number' && defaultQty > 0) ? defaultQty : 1
    });
  }

  sessionStorage.setItem('ash_cart', JSON.stringify(cartItems));
  updateCartBadge();
  showToast(`${p.name} added to cart! 🛒`, 'success');
}

function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  if (badge) {
    badge.textContent = cartItems.length;
    badge.style.display = cartItems.length ? 'inline-flex' : 'none';
  }
}

function toggleCart() {
  const drawer = document.getElementById('cartDrawer');
  if (!drawer) return;
  const isVisible = drawer.style.display === 'block';
  drawer.style.display = isVisible ? 'none' : 'block';
  if (!isVisible) renderCartContent();
}

function renderCartContent() {
  const content = document.getElementById('cartContent');
  if (!content) return;

  if (!cartItems.length) {
    content.innerHTML = `<div style="text-align:center;padding:48px 0;color:rgba(254,202,202,0.5)">
      <div style="font-size:2.8rem;margin-bottom:12px">🛒</div>
      <div style="font-size:.9rem;font-weight:700">Your cart is empty</div>
      <div style="font-size:.75rem;margin-top:4px">Browse marketplace listings and add produce.</div>
    </div>`;
    return;
  }

  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const gst = Math.round(subtotal * 0.05);
  const delivery = subtotal >= 2000 ? 0 : 150;
  const total = subtotal + gst + delivery;

  content.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:20px">
      ${cartItems.map(item => `
        <div style="display:flex;gap:12px;padding:12px;background:rgba(0,0,0,0.3);border:1px solid rgba(239,68,68,0.15);border-radius:10px">
          <div style="width:52px;height:52px;border-radius:8px;overflow:hidden;background:#0c0c12;flex-shrink:0;position:relative">
            ${item.image ? `<img src="${item.image}" alt="${item.name}" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'" />` : ''}
            <div style="display:${item.image ? 'none' : 'flex'};align-items:center;justify-content:center;height:100%;font-size:1.8rem">${item.emoji || '🌾'}</div>
          </div>
          <div style="flex:1">
            <div style="font-weight:800;font-size:.85rem;color:#f8fafc">${item.name}</div>
            <div style="font-size:.72rem;color:rgba(254,202,202,0.7)">₹${item.price}/${item.unit}</div>
            <div style="display:flex;align-items:center;gap:8px;margin-top:6px">
              <button onclick="updateCartQty('${item.id}', -1)" style="width:24px;height:24px;border-radius:50%;background:rgba(255,255,255,0.1);border:none;color:#fff;cursor:pointer">-</button>
              <span style="font-size:.82rem;font-weight:800">${item.qty}</span>
              <button onclick="updateCartQty('${item.id}', 1)" style="width:24px;height:24px;border-radius:50%;background:rgba(255,255,255,0.1);border:none;color:#fff;cursor:pointer">+</button>
            </div>
          </div>
          <div style="text-align:right">
            <div style="font-weight:800;color:#f87171;font-size:.9rem">₹${(item.price * item.qty).toLocaleString()}</div>
            <button onclick="removeFromCart('${item.id}')" style="font-size:.68rem;color:#f87171;background:none;border:none;cursor:pointer;margin-top:6px">Remove</button>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Pricing Summary -->
    <div style="padding-top:16px;border-top:1px solid rgba(239,68,68,0.15);margin-bottom:20px">
      <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:.82rem;color:rgba(254,202,202,0.8)">
        <span>Subtotal</span><span>₹${subtotal.toLocaleString()}</span>
      </div>
      <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:.82rem;color:rgba(254,202,202,0.8)">
        <span>Cold Chain Delivery</span><span style="color:${delivery === 0 ? '#f87171' : 'inherit'}">${delivery === 0 ? 'FREE' : '₹' + delivery}</span>
      </div>
      <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:.82rem;color:rgba(254,202,202,0.8)">
        <span>Agricultural GST (5%)</span><span>₹${gst.toLocaleString()}</span>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:1.1rem;font-weight:900;color:#f87171;padding-top:8px;border-top:1px dashed rgba(239,68,68,0.2)">
        <span>Total Payable</span><span>₹${total.toLocaleString()}</span>
      </div>
    </div>

    <button onclick="openCheckoutModal(${total})" style="width:100%;padding:13px;border-radius:10px;background:linear-gradient(135deg,#ef4444,#b91c1c);border:none;color:#fff;font-family:'Outfit',sans-serif;font-weight:800;font-size:.95rem;cursor:pointer;box-shadow:0 0 25px rgba(239,68,68,0.4)">
      Proceed to Direct Checkout 💳
    </button>
  `;
}

function updateCartQty(id, delta) {
  const item = cartItems.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(id);
    return;
  }
  sessionStorage.setItem('ash_cart', JSON.stringify(cartItems));
  renderCartContent();
}

function removeFromCart(id) {
  cartItems = cartItems.filter(i => i.id !== id);
  sessionStorage.setItem('ash_cart', JSON.stringify(cartItems));
  updateCartBadge();
  renderCartContent();
  showToast('Item removed from cart', 'info');
}

function openCheckoutModal(total) {
  toggleCart();
  const modal = document.getElementById('checkoutModal');
  if (!modal) return;
  modal.style.display = 'flex';
  document.getElementById('modalTotalAmt').textContent = `₹${total.toLocaleString()}`;
  document.getElementById('modalFarmerName').textContent = cartItems[0] ? cartItems[0].farmer : 'Ramu Kumar';

  // Render QR Code
  const qrContainer = document.getElementById('modalQrCode');
  if (qrContainer && window.QRCode) {
    qrContainer.innerHTML = '';
    new QRCode(qrContainer, {
      text: `upi://pay?pa=agrismarthub@icici&pn=AGRI+SMART+HUB&am=${total}&cu=INR`,
      width: 140,
      height: 140
    });
  }
}

function closeCheckoutModal() {
  const modal = document.getElementById('checkoutModal');
  if (modal) modal.style.display = 'none';
}

function switchPayTab(tab) {
  document.querySelectorAll('.pay-tab-btn').forEach(b => {
    b.classList.toggle('active', b.id === `payTab${tab.toUpperCase()}`);
    b.style.borderColor = b.id === `payTab${tab.toUpperCase()}` ? '#f87171' : 'rgba(239,68,68,0.15)';
  });
  document.getElementById('payContentUPI').style.display = tab === 'upi' ? 'block' : 'none';
  document.getElementById('payContentCard').style.display = tab === 'card' ? 'flex' : 'none';
  document.getElementById('payContentCOD').style.display = tab === 'cod' ? 'block' : 'none';
}

function processPayment() {
  const btn = document.getElementById('paySubmitBtn');
  btn.textContent = 'Verifying Transaction with NPCI / Gateway…';
  btn.style.opacity = '0.7';

  setTimeout(() => {
    const orderId = 'ORD-' + new Date().getFullYear() + Math.random().toString(36).substring(2, 7).toUpperCase();
    const firstItem = cartItems[0];

    // Save order into ASH_DB
    if (window.ASH_DB) {
      window.ASH_DB.insert('orders', {
        order_id: orderId,
        product_name: firstItem ? firstItem.name : 'Farm Produce Batch',
        farmer: firstItem ? firstItem.farmer : 'Ramu Kumar',
        buyer: currentUser ? currentUser.name : 'Priya Krishnaswamy',
        buyer_id: currentUser ? currentUser.id : null,
        quantity: `${cartItems.reduce((acc, i) => acc + i.qty, 0)} units`,
        total_amount: parseFloat(document.getElementById('modalTotalAmt').textContent.replace(/[^\d.]/g, '')),
        status: 'confirmed',
        status_label: 'Processing Order 📦',
        date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
        payment: 'Paid (Instant Settlement)'
      });
    }

    cartItems = [];
    sessionStorage.removeItem('ash_cart');
    updateCartBadge();
    closeCheckoutModal();

    showToast(`🎉 Order ${orderId} confirmed! Tracking details created.`, 'success', 5000);
    navigateTo('orders');
  }, 1600);
}

function openAddProduceModal() {
  const modal = document.getElementById('addProduceModal');
  if (modal) modal.style.display = 'flex';
}

function closeAddProduceModal() {
  const modal = document.getElementById('addProduceModal');
  if (modal) modal.style.display = 'none';
}

function saveNewProduce() {
  const name = document.getElementById('newProdName')?.value?.trim();
  const cat = document.getElementById('newProdCategory')?.value || 'vegetables';
  const variety = document.getElementById('newProdVariety')?.value?.trim() || 'Hybrid';
  const price = parseFloat(document.getElementById('newProdPrice')?.value || '50');
  const unit = document.getElementById('newProdUnit')?.value || 'kg';
  const qty = parseFloat(document.getElementById('newProdQty')?.value || '100');
  const grade = document.getElementById('newProdGrade')?.value || 'A+';

  if (!name || isNaN(price)) {
    showToast('Please enter Produce Title and valid Price', 'error');
    return;
  }

  const newProduce = {
    id: 'P-' + Date.now().toString(36),
    name,
    category: cat,
    variety,
    price,
    unit,
    quantity: qty,
    grade,
    farmer: currentUser ? currentUser.name : 'Ramu Kumar',
    farmer_id: currentUser ? currentUser.id : null,
    location: currentUser ? `${currentUser.district || 'Coimbatore'}, ${currentUser.state || 'TN'}` : 'Tamil Nadu',
    certified: true,
    certificate_id: `CERT-${new Date().getFullYear()}-${Math.floor(Math.random() * 8000 + 1000)}`,
    desc: `Freshly harvested ${variety} variety ${name}. Grown using organic sustainable practices.`,
    emoji: cat === 'grains' ? '🌾' : cat === 'vegetables' ? '🍅' : cat === 'fruits' ? '🥭' : cat === 'spices' ? '🌿' : '🌱'
  };

  if (window.ASH_DB) {
    window.ASH_DB.insert('products', newProduce);
  }

  closeAddProduceModal();
  showToast(`Produce "${name}" listed successfully! 🌾`, 'success');
  filterProducts();
}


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
  if (subEl) subEl.textContent = `₹${subtotal.toLocaleString('en-IN')}`;
  const totalEl = document.getElementById('modalGrandTotalText');
  if (totalEl) totalEl.textContent = `₹${total.toLocaleString('en-IN')}`;
}

function renderAddToCartModalContent() {
  const modal = document.getElementById('addToCartModal');
  if (!modal || !currentModalProduct) return;
  const p = currentModalProduct;
  const subtotal = currentModalQty * p.price;
  const mandiCess = Math.round(subtotal * 0.015);
  const total = subtotal + mandiCess;

  modal.innerHTML = `
    <div class="glass-card" style="max-width:460px;width:100%;border-radius:20px;background:#0c0c14;border:1px solid rgba(239,68,68,0.35);overflow:hidden;box-shadow:0 25px 60px rgba(0,0,0,0.8);position:relative">
      <button onclick="closeAddToCartModal()" style="position:absolute;top:14px;right:14px;background:rgba(255,255,255,0.12);border:none;width:32px;height:32px;border-radius:50%;color:#fff;cursor:pointer;font-size:1rem;z-index:10">✕</button>

      <!-- Real Produce Photo Header -->
      <div style="height:170px;position:relative;background:#050508;overflow:hidden">
        ${p.image ? `<img src="${p.image}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'" />` : ''}
        <div style="position:absolute;inset:0;display:${p.image ? 'none' : 'flex'};align-items:center;justify-content:center;font-size:4rem">
          ${p.emoji || '🌾'}
        </div>
        <div style="position:absolute;inset:0;background:linear-gradient(to top, rgba(12,12,20,0.95), transparent 60%)"></div>
        <div style="position:absolute;bottom:12px;left:16px;right:16px;display:flex;justify-content:space-between;align-items:flex-end">
          <div>
            <span style="font-size:.65rem;padding:3px 10px;border-radius:99px;background:rgba(239,68,68,0.25);border:1px solid rgba(239,68,68,0.5);color:#fca5a5;font-weight:800">
              🏅 AI Certified · Grade ${p.grade || 'A+'}
            </span>
            <h3 style="font-size:1.1rem;font-weight:900;color:#fff;margin-top:6px">${p.name}</h3>
          </div>
          <div style="text-align:right">
            <div style="font-size:1.25rem;font-weight:900;color:#f87171">₹${p.price}</div>
            <div style="font-size:.7rem;color:#9ca3af">per ${p.unit}</div>
          </div>
        </div>
      </div>

      <!-- Modal Body -->
      <div style="padding:20px">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:.78rem;color:#9ca3af;margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid rgba(239,68,68,0.15)">
          <span>👨‍🌾 Farmer: <strong style="color:#ffffff">${p.farmer}</strong></span>
          <span>📍 Origin: <strong style="color:#ffffff">${p.location}</strong></span>
        </div>

        <!-- Quantity Picker -->
        <div style="margin-bottom:16px">
          <label style="font-size:.75rem;font-weight:700;color:#fca5a5;text-transform:uppercase;margin-bottom:8px;display:block">
            Select Order Quantity (${p.unit})
          </label>
          <div style="display:flex;align-items:center;gap:12px">
            <button onclick="adjustModalQty(-5)" style="width:40px;height:40px;border-radius:10px;background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.3);color:#f87171;font-size:1.3rem;font-weight:800;cursor:pointer">-</button>
            <input type="number" id="modalQtyInput" value="${currentModalQty}" onchange="setModalQty(parseInt(this.value)||1)" style="flex:1;height:40px;text-align:center;background:#050508;border:1px solid rgba(239,68,68,0.4);border-radius:10px;color:#fff;font-size:1.1rem;font-weight:800;font-family:'Outfit',sans-serif;outline:none" min="1" />
            <button onclick="adjustModalQty(5)" style="width:40px;height:40px;border-radius:10px;background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.3);color:#f87171;font-size:1.3rem;font-weight:800;cursor:pointer">+</button>
          </div>
          <!-- Quick Preset Chips -->
          <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
            
              <button onclick="setModalQty(5)" style="padding:4px 12px;border-radius:99px;background:rgba(255,255,255,0.06);border:1px solid rgba(239,68,68,0.2);color:#e2e8f0;font-size:.72rem;font-weight:700;cursor:pointer">
                5 ${p.unit}
              </button>
            
              <button onclick="setModalQty(10)" style="padding:4px 12px;border-radius:99px;background:rgba(255,255,255,0.06);border:1px solid rgba(239,68,68,0.2);color:#e2e8f0;font-size:.72rem;font-weight:700;cursor:pointer">
                10 ${p.unit}
              </button>
            
              <button onclick="setModalQty(25)" style="padding:4px 12px;border-radius:99px;background:rgba(255,255,255,0.06);border:1px solid rgba(239,68,68,0.2);color:#e2e8f0;font-size:.72rem;font-weight:700;cursor:pointer">
                25 ${p.unit}
              </button>
            
              <button onclick="setModalQty(50)" style="padding:4px 12px;border-radius:99px;background:rgba(255,255,255,0.06);border:1px solid rgba(239,68,68,0.2);color:#e2e8f0;font-size:.72rem;font-weight:700;cursor:pointer">
                50 ${p.unit}
              </button>
            
              <button onclick="setModalQty(100)" style="padding:4px 12px;border-radius:99px;background:rgba(255,255,255,0.06);border:1px solid rgba(239,68,68,0.2);color:#e2e8f0;font-size:.72rem;font-weight:700;cursor:pointer">
                100 ${p.unit}
              </button>
            
          </div>
        </div>

        <!-- Transparent Indian Mandi Calculation -->
        <div style="padding:12px 16px;border-radius:12px;background:rgba(0,0,0,0.4);border:1px solid rgba(239,68,68,0.15);margin-bottom:20px;font-size:.78rem">
          <div style="display:flex;justify-content:space-between;margin-bottom:6px">
            <span style="color:#9ca3af">Produce Subtotal:</span>
            <strong id="modalSubtotalText" style="color:#ffffff">₹${subtotal.toLocaleString('en-IN')}</strong>
          </div>
          <div style="display:flex;justify-content:space-between;margin-bottom:6px">
            <span style="color:#9ca3af">APMC Mandi Cess (1.5%):</span>
            <span style="color:#9ca3af">₹${mandiCess}</span>
          </div>
          <div style="display:flex;justify-content:space-between;margin-bottom:6px">
            <span style="color:#9ca3af">GST on Raw Farm Produce:</span>
            <span style="color:#4ade80">0% (Nil Rated)</span>
          </div>
          <div style="display:flex;justify-content:space-between;padding-top:8px;border-top:1px solid rgba(239,68,68,0.15)">
            <span style="font-weight:800;color:#ffffff">Estimated Total:</span>
            <strong id="modalGrandTotalText" style="color:#f87171;font-size:1.05rem">₹${total.toLocaleString('en-IN')}</strong>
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
  `;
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
    showToast(`Added ${qty} ${p.unit} of ${p.name} to cart! 🛒`, 'success');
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
