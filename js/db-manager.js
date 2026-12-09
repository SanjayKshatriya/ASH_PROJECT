// ============================================================
// AgroSmartHub 3.0 — Universal Database Manager (ASH_DB)
// Offline-First Client Database with Supabase Sync & Snapshot Backup
// ============================================================

(function() {
  'use strict';

  const DB_PREFIX = 'ash_db_';
  const DB_VERSION = '3.0.0';

  // ─── RECOVERED CANONICAL SEED DATA ──────────────────────────
  const RECOVERED_SEEDS = {
    users: [
      {
        id: '3fe87bf8-1111-4000-8000-000000000001',
        farmer_id: 'F-20240001',
        username: 'naidu',
        password: 'farmer123',
        name: 'Naidu',
        email: 'naidusanjay070@gmail.com',
        mobile: '+91 9440112233',
        role: 'farmer',
        state: 'Andhra Pradesh',
        district: 'Nellore',
        aadhaar: '9876 5432 1001',
        farmName: 'Naidu Smart Agri Farm',
        rating: 4.90,
        avatar: 'NS',
        avatarColor: '#16a34a',
        verified: true,
        is_active: true
      },
      {
        id: '4d28308a-2222-4000-8000-000000000002',
        farmer_id: 'F-20240002',
        username: 'sanjay',
        password: 'farmer123',
        name: 'NAIDU SANJAY KSHATRIYA',
        email: 'pesikamkalyan44@gmail.com',
        mobile: '+91 9440556677',
        role: 'farmer',
        state: 'Andhra Pradesh',
        district: 'Tirupati',
        aadhaar: '9876 5432 1002',
        farmName: 'Kshatriya Precision Agro',
        rating: 4.95,
        avatar: 'SK',
        avatarColor: '#059669',
        verified: true,
        is_active: true
      },
      {
        id: 'eb7c8de9-3333-4000-8000-000000000003',
        farmer_id: 'F-20241001',
        username: 'ramu',
        password: 'farmer123',
        name: 'Ramu Kumar',
        email: 'ramu@farmer.com',
        mobile: '+91 9876543210',
        role: 'farmer',
        state: 'Tamil Nadu',
        district: 'Coimbatore',
        aadhaar: '1234 5678 9012',
        farmName: "Ramu's Green Agro Farm",
        rating: 4.80,
        avatar: 'RK',
        avatarColor: '#16a34a',
        verified: true,
        is_active: true
      },
      {
        id: '3aed71eb-4444-4000-8000-000000000004',
        farmer_id: 'A-00001',
        username: 'admin',
        password: 'admin123',
        name: 'Admin User',
        email: 'admin@agrismarthub.com',
        mobile: '+91 9000000001',
        role: 'admin',
        state: 'Delhi',
        district: 'New Delhi',
        rating: 5.00,
        avatar: 'AU',
        avatarColor: '#7c3aed',
        verified: true,
        is_active: true
      },
      {
        id: 'b1cf8b56-5555-4000-8000-000000000005',
        farmer_id: 'B-20240302',
        username: 'priya',
        password: 'buyer123',
        name: 'Priya Krishnaswamy',
        email: 'priya@buyer.com',
        mobile: '+91 9988776655',
        role: 'buyer',
        company: 'FreshMart Organics Ltd',
        state: 'Karnataka',
        district: 'Bengaluru',
        rating: 4.85,
        avatar: 'PK',
        avatarColor: '#0d9488',
        verified: true,
        is_active: true
      },
      {
        id: 'c616c52a-6666-4000-8000-000000000006',
        farmer_id: 'E-20240801',
        username: 'expert',
        password: 'expert123',
        name: 'Dr. Suresh Patel',
        email: 'expert@agri.com',
        mobile: '+91 9111111111',
        role: 'expert',
        specialization: 'Soil Science & Crop Pathology',
        qualification: 'PhD Agriculture, IARI Accredited',
        state: 'Gujarat',
        district: 'Anand',
        rating: 4.95,
        avatar: 'SP',
        avatarColor: '#2563eb',
        verified: true,
        is_active: true
      }
    ],

    farms: [
      {
        id: 'fa111111-0000-4000-8000-000000000001',
        farmer_id: 'eb7c8de9-3333-4000-8000-000000000003',
        farm_name: "Ramu's Green Agro Farm",
        total_land: 12.5,
        land_unit: 'acres',
        soil_type: 'Clay Loam / Black Soil',
        irrigation_type: 'Drip Irrigation',
        water_source: 'Borewell & Canal',
        primary_crop: 'Tomato & Paddy',
        farming_type: 'Organic',
        latitude: 11.0168,
        longitude: 76.9558,
        gps_location: 'Coimbatore, Tamil Nadu',
        is_organic: true
      },
      {
        id: 'fa222222-0000-4000-8000-000000000002',
        farmer_id: '4d28308a-2222-4000-8000-000000000002',
        farm_name: 'Kshatriya Precision Agro Farm',
        total_land: 25.0,
        land_unit: 'acres',
        soil_type: 'Red Loamy Soil',
        irrigation_type: 'Smart Solar Drip',
        water_source: 'Perennial Reservoir',
        primary_crop: 'Rice & Turmeric',
        farming_type: '100% Organic Vedic',
        latitude: 13.6288,
        longitude: 79.4192,
        gps_location: 'Tirupati, Andhra Pradesh',
        is_organic: true
      }
    ],

    products: [
      {
        id: 'P-001',
        emoji: '🌾',
        name: 'Organic Ponni Rice',
        category: 'grains',
        variety: 'TNJ-42 Traditional',
        farmer: 'Ramu Kumar',
        farmer_id: 'eb7c8de9-3333-4000-8000-000000000003',
        location: 'Coimbatore, TN',
        price: 68.00,
        unit: 'kg',
        quantity: 500,
        min_order: 10,
        grade: 'A+',
        certified: true,
        is_organic: true,
        certificate_id: 'CERT-TN-2025-8842',
        desc: '100% Pesticide-free naturally grown Ponni rice rich in essential minerals and fiber.',
        image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500'
      },
      {
        id: 'P-002',
        emoji: '🍅',
        name: 'Fresh Red Tomatoes',
        category: 'vegetables',
        variety: 'Hybrid Shivam F1',
        farmer: 'Ramu Kumar',
        farmer_id: 'eb7c8de9-3333-4000-8000-000000000003',
        location: 'Coimbatore, TN',
        price: 24.50,
        unit: 'kg',
        quantity: 1200,
        min_order: 25,
        grade: 'A',
        certified: true,
        is_organic: false,
        certificate_id: 'CERT-2025-TN-001842',
        desc: 'Vine-ripened red juicy tomatoes high in Lycopene and Vitamin C, grown using drip irrigation.',
        image: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb1642f?w=500'
      },
      {
        id: 'P-003',
        emoji: '🌿',
        name: 'Organic Turmeric Finger',
        category: 'spices',
        variety: 'Erode Salem Grade 1',
        farmer: 'NAIDU SANJAY KSHATRIYA',
        farmer_id: '4d28308a-2222-4000-8000-000000000002',
        location: 'Tirupati, AP',
        price: 180.00,
        unit: 'kg',
        quantity: 250,
        min_order: 5,
        grade: 'A+',
        certified: true,
        is_organic: true,
        certificate_id: 'CERT-AP-2025-9921',
        desc: 'High Curcumin content (>5.2%) organic whole dried turmeric fingers with vibrant golden hue.',
        image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=500'
      },
      {
        id: 'P-004',
        emoji: '🍚',
        name: 'Royal Basmati Rice (Pusa 1121)',
        category: 'grains',
        variety: 'Pusa 1121 Extra Long',
        farmer: 'Naidu',
        farmer_id: '3fe87bf8-1111-4000-8000-000000000001',
        location: 'Nellore, AP',
        price: 120.00,
        unit: 'kg',
        quantity: 2000,
        min_order: 20,
        grade: 'A+',
        certified: true,
        is_organic: true,
        certificate_id: 'CERT-AP-2025-4102',
        desc: 'Aged extra long grain Basmati with exquisite natural aroma, pearl white texture after cooking.',
        image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500'
      },
      {
        id: 'P-005',
        emoji: '🧅',
        name: 'Fresh Nashik Red Onions',
        category: 'vegetables',
        variety: 'Garwa Late Kharif',
        farmer: 'Meena Devi',
        farmer_id: 'F-003',
        location: 'Nashik, MH',
        price: 28.00,
        unit: 'kg',
        quantity: 800,
        min_order: 25,
        grade: 'A',
        certified: true,
        is_organic: false,
        certificate_id: 'CERT-MH-2025-3310',
        desc: 'Pungent crispy red onions with multi-layer skin, long shelf life and great culinary flavor.',
        image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=500'
      },
      {
        id: 'P-006',
        emoji: '🥭',
        name: 'Alfonso Mangoes (Export Box)',
        category: 'fruits',
        variety: 'Ratnagiri GI Tagged',
        farmer: 'NAIDU SANJAY KSHATRIYA',
        farmer_id: '4d28308a-2222-4000-8000-000000000002',
        location: 'Tirupati, AP',
        price: 450.00,
        unit: 'dozen',
        quantity: 150,
        min_order: 2,
        grade: 'A+',
        certified: true,
        is_organic: true,
        certificate_id: 'CERT-AP-2025-7719',
        desc: 'Hand-picked GI-tagged Alfonso mangoes with rich sweet saffron pulp and thin aromatic skin.',
        image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=500'
      },
      {
        id: 'P-007',
        emoji: '🥔',
        name: 'Kufri Jyoti Potatoes',
        category: 'vegetables',
        variety: 'Kufri Jyoti Certified',
        farmer: 'Suresh Patil',
        farmer_id: 'F-004',
        location: 'Shimla, HP',
        price: 35.00,
        unit: 'kg',
        quantity: 1200,
        min_order: 50,
        grade: 'A',
        certified: false,
        is_organic: false,
        certificate_id: null,
        desc: 'Firm oval potatoes with smooth skin, ideal for boiling, curries, and chips with low sugar content.',
        image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500'
      },
      {
        id: 'P-008',
        emoji: '🌽',
        name: 'Hybrid Sweet Corn',
        category: 'grains',
        variety: 'Sugar-75 Gold',
        farmer: 'Rahul Sharma',
        farmer_id: 'F-005',
        location: 'Ludhiana, PB',
        price: 22.00,
        unit: 'kg',
        quantity: 600,
        min_order: 20,
        grade: 'A',
        certified: true,
        is_organic: true,
        certificate_id: 'CERT-PB-2025-1109',
        desc: 'Golden juicy sweet corn cobs harvested early morning. Tender kernels bursting with sweetness.',
        image: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=500'
      },
      {
        id: 'P-009',
        emoji: '🍌',
        name: 'Robusta Cavendish Bananas',
        category: 'fruits',
        variety: 'Grand Naine Variety',
        farmer: 'Lakshmi Bai',
        farmer_id: 'F-006',
        location: 'Thanjavur, TN',
        price: 40.00,
        unit: 'dozen',
        quantity: 300,
        min_order: 5,
        grade: 'A',
        certified: true,
        is_organic: true,
        certificate_id: 'CERT-TN-2025-5591',
        desc: 'Clean naturally ripened bananas, uniform size, excellent sweetness and zero carbide chemicals.',
        image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500'
      },
      {
        id: 'P-010',
        emoji: '🥦',
        name: 'Ooty Exotic Broccoli',
        category: 'vegetables',
        variety: 'Green Magic High Elevation',
        farmer: 'Prabhavati',
        farmer_id: 'F-007',
        location: 'Ooty, TN',
        price: 80.00,
        unit: 'kg',
        quantity: 200,
        min_order: 5,
        grade: 'A+',
        certified: true,
        is_organic: true,
        certificate_id: 'CERT-TN-2025-8833',
        desc: 'Crisp dark-green heads grown in the misty Nilgiri hills, free from synthetic fertilizers.',
        image: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=500'
      },
      {
        id: 'P-011',
        emoji: '🫑',
        name: 'Tricolor Bell Peppers (Capsicum)',
        category: 'vegetables',
        variety: 'Indra Red & Yellow Hybrid',
        farmer: 'Ramu Kumar',
        farmer_id: 'eb7c8de9-3333-4000-8000-000000000003',
        location: 'Coimbatore, TN',
        price: 60.00,
        unit: 'kg',
        quantity: 150,
        min_order: 10,
        grade: 'A+',
        certified: true,
        is_organic: true,
        certificate_id: 'CERT-TN-2025-2244',
        desc: 'Greenhouse protected bell peppers with thick juicy walls, high crunch, and vibrant colors.',
        image: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=500'
      },
      {
        id: 'P-012',
        emoji: '🌱',
        name: 'Certified Heirloom Organic Seeds Pack',
        category: 'seeds',
        variety: '10 Indian Kitchen Garden Varieties',
        farmer: 'NAIDU SANJAY KSHATRIYA',
        farmer_id: '4d28308a-2222-4000-8000-000000000002',
        location: 'Tirupati, AP',
        price: 250.00,
        unit: 'pack',
        quantity: 100,
        min_order: 1,
        grade: 'A+',
        certified: true,
        is_organic: true,
        certificate_id: 'CERT-AP-2025-0012',
        desc: 'High-germination (>92%) heritage vegetable seeds untreated by chemical coatings. Pure vigor.',
        image: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=500'
      }
    ],

    certificates: [
      {
        id: 'ce111111-0000-4000-8000-000000000001',
        certId: 'CERT-TN-2025-8842',
        farmerName: 'Ramu Kumar',
        farmerId: 'eb7c8de9-3333-4000-8000-000000000003',
        farmName: "Ramu's Green Agro Farm",
        cropName: 'Organic Ponni Rice',
        cropVariety: 'TNJ-42 Traditional',
        harvestDate: '12 Nov 2026',
        grade: 'A+',
        healthScore: 96.5,
        diseaseStatus: 'Certified Pest-Free',
        aiConfidence: '98.2',
        temperature: '26°C – 32°C',
        blockchainId: '0x88f2c3104a9192b8cd091482019488cf4190ea47fbc102948291e10283b92c4a',
        expertName: 'Dr. Suresh Patel',
        expertTitle: 'Senior Agronomist, AgroSmartHub',
        status: 'certified'
      },
      {
        id: 'ce222222-0000-4000-8000-000000000002',
        certId: 'CERT-2025-TN-001842',
        farmerName: 'Ramu Kumar',
        farmerId: 'eb7c8de9-3333-4000-8000-000000000003',
        farmName: "Ramu's Green Agro Farm",
        cropName: 'Organic Tomato',
        cropVariety: 'Hybrid Shivam F1',
        harvestDate: '15 Nov 2026',
        grade: 'A',
        healthScore: 94.0,
        diseaseStatus: 'Certified Fit for Direct Sale',
        aiConfidence: '96.4',
        temperature: '28°C – 34°C',
        blockchainId: '0x4d3fe908a8c20184719284710294819284710294817203948172039481720394',
        expertName: 'Dr. Suresh Patel',
        expertTitle: 'Senior Agronomist, AgroSmartHub',
        status: 'certified'
      },
      {
        id: 'ce333333-0000-4000-8000-000000000003',
        certId: 'CERT-AP-2025-9921',
        farmerName: 'NAIDU SANJAY KSHATRIYA',
        farmerId: '4d28308a-2222-4000-8000-000000000002',
        farmName: 'Kshatriya Precision Agro',
        cropName: 'Organic Turmeric',
        cropVariety: 'Erode Salem Grade 1',
        harvestDate: '05 Nov 2026',
        grade: 'A+',
        healthScore: 98.0,
        diseaseStatus: 'Curcumin 5.4% Verified',
        aiConfidence: '99.1',
        temperature: '27°C – 33°C',
        blockchainId: '0x99a1b2c3d4e5f67890abcdef1234567890abcdef1234567890abcdef12345678',
        expertName: 'Dr. Suresh Patel',
        expertTitle: 'Senior Agronomist, AgroSmartHub',
        status: 'certified'
      }
    ],

    orders: [
      {
        id: 'ORD-20261101',
        order_id: 'ORD-20261101',
        product_name: 'Organic Tomatoes',
        farmer: 'Ramu Kumar',
        buyer: 'Priya Krishnaswamy',
        buyer_id: 'b1cf8b56-5555-4000-8000-000000000005',
        quantity: '100 kg',
        total_amount: 2572.50,
        status: 'in_transit',
        status_label: 'In Transit 🚛',
        date: '17 Nov 2026',
        payment: 'Paid (UPI)',
        delivery_address: 'FreshMart Organics Hub, 12th Main Indiranagar, Bangalore 560038'
      },
      {
        id: 'ORD-20261028',
        order_id: 'ORD-20261028',
        product_name: 'Organic Ponni Rice',
        farmer: 'Ramu Kumar',
        buyer: 'FreshMart Organics',
        buyer_id: 'b1cf8b56-5555-4000-8000-000000000005',
        quantity: '50 kg',
        total_amount: 3570.00,
        status: 'delivered',
        status_label: 'Delivered ✅',
        date: '14 Nov 2026',
        payment: 'Paid (Razorpay Card)',
        delivery_address: 'FreshMart Organics Hub, 12th Main Indiranagar, Bangalore 560038'
      },
      {
        id: 'ORD-20261015',
        order_id: 'ORD-20261015',
        product_name: 'Organic Turmeric Finger',
        farmer: 'NAIDU SANJAY KSHATRIYA',
        buyer: 'Priya Krishnaswamy',
        buyer_id: 'b1cf8b56-5555-4000-8000-000000000005',
        quantity: '25 kg',
        total_amount: 4725.00,
        status: 'confirmed',
        status_label: 'Packaging 📦',
        date: '16 Nov 2026',
        payment: 'Paid (NetBanking)',
        delivery_address: 'FreshMart Organics Hub, 12th Main Indiranagar, Bangalore 560038'
      }
    ],

    marketPrices: [
      { crop: 'Tomato', emoji: '🍅', price: 4500, change: +12.3, unit: 'per quintal', market: 'Coimbatore', state: 'Tamil Nadu', trend: 'up' },
      { crop: 'Onion', emoji: '🧅', price: 2800, change: -5.2, unit: 'per quintal', market: 'Nashik', state: 'Maharashtra', trend: 'down' },
      { crop: 'Potato', emoji: '🥔', price: 3500, change: +3.8, unit: 'per quintal', market: 'Agra', state: 'Uttar Pradesh', trend: 'up' },
      { crop: 'Rice / Paddy', emoji: '🌾', price: 12000, change: +1.5, unit: 'per quintal', market: 'Nellore', state: 'Andhra Pradesh', trend: 'up' },
      { crop: 'Wheat', emoji: '🌿', price: 2200, change: +0.8, unit: 'per quintal', market: 'Khanna', state: 'Punjab', trend: 'up' },
      { crop: 'Maize', emoji: '🌽', price: 2140, change: +3.2, unit: 'per quintal', market: 'Rajkot', state: 'Gujarat', trend: 'up' },
      { crop: 'Cotton', emoji: '☁️', price: 6800, change: -2.1, unit: 'per quintal', market: 'Nagpur', state: 'Maharashtra', trend: 'down' },
      { crop: 'Turmeric', emoji: '🟡', price: 18500, change: +6.4, unit: 'per quintal', market: 'Erode', state: 'Tamil Nadu', trend: 'up' },
      { crop: 'Banana', emoji: '🍌', price: 1800, change: +8.4, unit: 'per quintal', market: 'Jalgaon', state: 'Maharashtra', trend: 'up' },
      { crop: 'Mango (Alfonso)', emoji: '🥭', price: 38000, change: +4.5, unit: 'per quintal', market: 'Ratnagiri', state: 'Maharashtra', trend: 'up' }
    ]
  };

  // ─── UNIVERSAL CLIENT DB MANAGER ─────────────────────────────
  const ASH_DB = {
    version: DB_VERSION,
    listeners: {},

    // Initialize or recover store
    init: function() {
      console.log('🌾 Initializing AgroSmartHub Universal Database (ASH_DB)...');
      for (const table of Object.keys(RECOVERED_SEEDS)) {
        const key = DB_PREFIX + table;
        const existing = localStorage.getItem(key);
        if (!existing) {
          console.log(`  📦 Seeding recovered table [${table}] (${RECOVERED_SEEDS[table].length} records)`);
          localStorage.setItem(key, JSON.stringify(RECOVERED_SEEDS[table]));
        } else if (table === 'users') {
          // Merge demo user updates (ensure username and password fields exist)
          try {
            let currentUsers = JSON.parse(existing) || [];
            RECOVERED_SEEDS.users.forEach(seedUser => {
              const idx = currentUsers.findIndex(u => u.id === seedUser.id || u.email === seedUser.email);
              if (idx !== -1) {
                currentUsers[idx] = Object.assign({}, seedUser, currentUsers[idx]);
              } else {
                currentUsers.push(seedUser);
              }
            });
            // Merge custom registered users from ash_custom_users
            const customUsers = JSON.parse(localStorage.getItem('ash_custom_users') || '{}');
            Object.values(customUsers).forEach(cu => {
              if (cu && cu.id && !currentUsers.find(u => u.id === cu.id || u.email === cu.email)) {
                currentUsers.push(cu);
              }
            });
            localStorage.setItem(key, JSON.stringify(currentUsers));
          } catch (_) {}
        }
      }
      // Also sync into global ASH object for backward compatibility
      if (typeof window.ASH !== 'undefined') {
        window.ASH.products = this.getAll('products');
        window.ASH.marketPrices = this.getAll('marketPrices');
        window.ASH.certificates = this.getAll('certificates');
        window.ASH.orders = this.getAll('orders');
      }
      return this;
    },

    // Retrieve all records of a table
    getAll: function(table) {
      try {
        const raw = localStorage.getItem(DB_PREFIX + table);
        return raw ? JSON.parse(raw) : (RECOVERED_SEEDS[table] || []);
      } catch (e) {
        console.warn(`ASH_DB: Error reading table ${table}`, e);
        return RECOVERED_SEEDS[table] || [];
      }
    },

    // Query with filter predicate
    query: function(table, predicate) {
      const records = this.getAll(table);
      return typeof predicate === 'function' ? records.filter(predicate) : records;
    },

    // Get single record by ID
    getById: function(table, id) {
      const records = this.getAll(table);
      return records.find(r => r.id === id || r.order_id === id || r.certId === id) || null;
    },

    // Insert record
    insert: function(table, record) {
      const records = this.getAll(table);
      if (!record.id) {
        record.id = 'ID-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6);
      }
      record.created_at = new Date().toISOString();
      records.unshift(record);
      localStorage.setItem(DB_PREFIX + table, JSON.stringify(records));
      this.emit(table, { type: 'insert', record });
      this.syncTableToSupabase(table, record);
      return record;
    },

    // Update record
    update: function(table, id, patch) {
      const records = this.getAll(table);
      const idx = records.findIndex(r => r.id === id || r.order_id === id || r.certId === id);
      if (idx !== -1) {
        records[idx] = Object.assign({}, records[idx], patch, { updated_at: new Date().toISOString() });
        localStorage.setItem(DB_PREFIX + table, JSON.stringify(records));
        this.emit(table, { type: 'update', record: records[idx] });
        return records[idx];
      }
      return null;
    },

    // Delete record
    delete: function(table, id) {
      let records = this.getAll(table);
      const originalLength = records.length;
      records = records.filter(r => r.id !== id && r.order_id !== id && r.certId !== id);
      if (records.length !== originalLength) {
        localStorage.setItem(DB_PREFIX + table, JSON.stringify(records));
        this.emit(table, { type: 'delete', id });
        return true;
      }
      return false;
    },

    // Event listener subscription
    on: function(table, callback) {
      if (!this.listeners[table]) this.listeners[table] = [];
      this.listeners[table].push(callback);
    },

    emit: function(table, eventData) {
      if (this.listeners[table]) {
        this.listeners[table].forEach(cb => {
          try { cb(eventData); } catch (e) { console.error(e); }
        });
      }
    },

    // Reset local DB back to canonical recovered seeds
    resetToDefault: function() {
      for (const table of Object.keys(RECOVERED_SEEDS)) {
        localStorage.setItem(DB_PREFIX + table, JSON.stringify(RECOVERED_SEEDS[table]));
      }
      console.log('✅ ASH_DB: Reset to recovered canonical seed state.');
      return true;
    },

    // Export entire database snapshot as JSON string / file
    exportJSON: function() {
      const dump = {
        version: DB_VERSION,
        exported_at: new Date().toISOString(),
        tables: {}
      };
      for (const table of Object.keys(RECOVERED_SEEDS)) {
        dump.tables[table] = this.getAll(table);
      }
      return JSON.stringify(dump, null, 2);
    },

    // Import and restore from JSON
    importJSON: function(jsonString) {
      try {
        const parsed = JSON.parse(jsonString);
        if (parsed.tables) {
          for (const [table, rows] of Object.entries(parsed.tables)) {
            if (Array.isArray(rows)) {
              localStorage.setItem(DB_PREFIX + table, JSON.stringify(rows));
            }
          }
          return { success: true, count: Object.keys(parsed.tables).length };
        }
        return { success: false, error: 'Invalid database snapshot format.' };
      } catch (e) {
        return { success: false, error: e.message };
      }
    },

    // Get table counts & health
    getStats: function() {
      const stats = {};
      for (const table of Object.keys(RECOVERED_SEEDS)) {
        stats[table] = this.getAll(table).length;
      }
      return stats;
    },

    // Best-effort background sync to Supabase when client is online
    syncTableToSupabase: async function(table, record) {
      if (!window.supabaseClient || !navigator.onLine) return;
      try {
        const allowedTables = ['products', 'orders', 'certificates', 'ai_scans'];
        if (!allowedTables.includes(table)) return;
        
        // Map fields to Postgres column names
        const payload = Object.assign({}, record);
        delete payload.emoji;
        delete payload.status_label;
        
        const { error } = await window.supabaseClient.from(table).upsert([payload], { onConflict: 'id' });
        if (!error) {
          console.log(`  ☁️ Synced to Supabase: ${table}`, record.id || record.order_id);
        }
      } catch (err) {
        // Silent catch for offline or unauthenticated situations
      }
    }
  };

  // Expose globally
  window.ASH_DB = ASH_DB.init();

})();
