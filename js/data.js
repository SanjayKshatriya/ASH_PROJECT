// ============================================================
// AGRI SMART HUB — Mock Data & Constants
// ============================================================

const ASH = {
  // ─── APP CONFIG ───
  version: 'Bharat Edition',
  name: 'AGRI SMART HUB',

  // ─── DEMO USERS ───
  users: {
    farmer: {
      id: 'F-20241001',
      username: 'ramu',
      name: 'Ramu Kumar',
      email: 'ramu@farmer.com',
      password: 'farmer123',
      role: 'farmer',
      mobile: '+91 9876543210',
      state: 'Tamil Nadu',
      district: 'Coimbatore',
      aadhaar: '1234 5678 9012',
      farmName: "Ramu's Green Agro Farm",
      landSize: '12.5 acres',
      soilType: 'Black Soil',
      irrigationType: 'Drip Irrigation',
      primaryCrop: 'Tomato',
      farmingType: 'Organic',
      gps: '11.0168° N, 76.9558° E',
      avatar: 'RK',
      avatarColor: '#ef4444',
      verified: true,
      certCount: 18,
      totalSales: 284500,
      rating: 4.8
    },
    naidu: {
      id: 'F-20240001',
      username: 'naidu',
      name: 'NAIDU SANJAY KSHATRIYA',
      email: 'naidusanjay070@gmail.com',
      password: 'farmer123',
      role: 'farmer',
      mobile: '+91 94401 12233',
      state: 'Andhra Pradesh',
      district: 'Tirupati',
      aadhaar: '9876 5432 1001',
      farmName: 'Kshatriya Precision Organic Estate',
      landSize: '25.0 Acres (Survey Nos. 142/A & 143/B)',
      soilType: 'Rich Alluvial & Red Sandy Loam (pH 6.8)',
      irrigationType: 'Solar Powered Drip System with Automated Fertigation',
      primaryCrop: 'Organic Salem Turmeric & Royal Basmati Rice (Pusa 1121)',
      farmingType: 'APEDA Certified Vedic Organic',
      gps: '13.6288° N, 79.4192° E',
      avatar: 'NK',
      avatarColor: '#ef4444',
      verified: true,
      certCount: 22,
      totalSales: 540000,
      rating: 4.95
    },
    sanjay: {
      id: 'F-20240002',
      username: 'sanjay',
      name: 'NAIDU SANJAY KSHATRIYA',
      email: 'pesikamkalyan44@gmail.com',
      password: 'farmer123',
      role: 'farmer',
      mobile: '+91 94405 56677',
      state: 'Andhra Pradesh',
      district: 'Tirupati',
      aadhaar: '9876 5432 1002',
      farmName: 'Kshatriya Precision Organic Estate',
      landSize: '25.0 Acres (Survey Nos. 142/A & 143/B)',
      soilType: 'Rich Alluvial & Red Sandy Loam (pH 6.8)',
      irrigationType: 'Solar Powered Drip System with Automated Fertigation',
      primaryCrop: 'Organic Salem Turmeric & Royal Basmati Rice (Pusa 1121)',
      farmingType: 'APEDA Certified Vedic Organic',
      gps: '13.6288° N, 79.4192° E',
      avatar: 'SK',
      avatarColor: '#ef4444',
      verified: true,
      certCount: 22,
      totalSales: 540000,
      rating: 4.95
    },
    buyer: {
      id: 'B-20240302',
      username: 'priya',
      name: 'Priya Krishnaswamy',
      email: 'priya@buyer.com',
      password: 'buyer123',
      role: 'buyer',
      mobile: '+91 9988776655',
      company: 'FreshMart Organics',
      state: 'Karnataka',
      avatar: 'PK',
      avatarColor: '#0d9488',
      verified: true
    },
    admin: {
      id: 'A-00001',
      username: 'admin',
      name: 'Admin User',
      email: 'admin@agrismarthub.com',
      password: 'admin123',
      role: 'admin',
      mobile: '+91 9000000001',
      avatar: 'AU',
      avatarColor: '#7c3aed',
      verified: true
    },
    expert: {
      id: 'E-20240801',
      username: 'expert',
      name: 'Dr. Suresh Patel',
      email: 'expert@agri.com',
      password: 'expert123',
      role: 'expert',
      mobile: '+91 9111111111',
      specialization: 'Soil Science & Crop Protection',
      qualification: 'PhD Agriculture, IARI',
      avatar: 'SP',
      avatarColor: '#2563eb',
      verified: true,
      consultations: 342
    }
  },

  // ─── NAVIGATION BY ROLE ───
  navConfig: {
    farmer: [
      { section: 'Main', items: [
        { id: 'dashboard', label: 'Dashboard', icon: '🏠', badge: null },
        { id: 'ai-detection', label: 'AI Crop Health', icon: '🔬', badge: 'New' },
        { id: 'iot-monitor', label: 'IoT Monitor', icon: '📡', badge: null },
        { id: 'advisor', label: 'Smart Advisor', icon: '🤖', badge: null },
      ]},
      { section: 'Business', items: [
        { id: 'my-products', label: 'My Products', icon: '🌽', badge: null },
        { id: 'certificates', label: 'Certificates', icon: '🏅', badge: null },
        { id: 'orders', label: 'Orders', icon: '📦', badge: '3' },
        { id: 'revenue', label: 'Revenue', icon: '💰', badge: null },
      ]},
      { section: 'Discover', items: [
        { id: 'market-prices', label: 'Market Prices', icon: '📈', badge: null },
        { id: 'supply-chain', label: 'Live India Map', icon: '🗺️', badge: 'Live' },
        { id: 'google-search', label: 'Google Search', icon: '🔍', badge: 'Live' },
        { id: 'community', label: 'Community', icon: '👥', badge: null },
        { id: 'database', label: 'Database Studio', icon: '🗄️', badge: 'Live' },
        { id: 'notifications', label: 'Notifications', icon: '🔔', badge: '5' },
      ]}
    ],
    buyer: [
      { section: 'Main', items: [
        { id: 'dashboard', label: 'Dashboard', icon: '🏠', badge: null },
        { id: 'marketplace', label: 'Marketplace', icon: '🛒', badge: null },
        { id: 'orders', label: 'My Orders', icon: '📦', badge: '2' },
        { id: 'supply-chain', label: 'Track Orders', icon: '🗺️', badge: null },
      ]},
      { section: 'Tools', items: [
        { id: 'verify-cert', label: 'Verify Certificate', icon: '✅', badge: null },
        { id: 'database', label: 'Database Studio', icon: '🗄️', badge: 'Live' },
        { id: 'notifications', label: 'Notifications', icon: '🔔', badge: '2' },
      ]}
    ],
    admin: [
      { section: 'Management', items: [
        { id: 'dashboard', label: 'Dashboard', icon: '🏠', badge: null },
        { id: 'manage-farmers', label: 'Farmers', icon: '🧑‍🌾', badge: null },
        { id: 'manage-buyers', label: 'Buyers', icon: '🛒', badge: null },
        { id: 'approve-certs', label: 'Approve Certs', icon: '🏅', badge: '7' },
        { id: 'manage-orders', label: 'Orders', icon: '📦', badge: null },
      ]},
      { section: 'System & Analytics', items: [
        { id: 'database', label: 'Database Studio', icon: '🗄️', badge: 'Active' },
        { id: 'analytics', label: 'Analytics', icon: '📊', badge: null },
        { id: 'reports', label: 'Reports', icon: '📋', badge: null },
      ]}
    ],
    expert: [
      { section: 'Main', items: [
        { id: 'dashboard', label: 'Dashboard', icon: '🏠', badge: null },
        { id: 'consultations', label: 'Consultations', icon: '📋', badge: '4' },
        { id: 'approve-certs', label: 'Review Certs', icon: '🏅', badge: '7' },
        { id: 'database', label: 'Database Studio', icon: '🗄️', badge: 'Live' },
        { id: 'community', label: 'Community', icon: '👥', badge: null },
      ]}
    ]
  },

  // ─── FEATURES DATA ───
  features: [
    { icon: '🤖', title: 'AI Crop Health Detection', desc: 'Upload a photo and our YOLOv8 AI instantly detects 12+ diseases with confidence scores, severity levels, and treatment recommendations.', tags: ['YOLOv8', 'TensorFlow', 'Real-time'] },
    { icon: '📡', title: 'Real-Time IoT Monitoring', desc: 'Monitor 10+ soil and environmental sensors live. Get instant alerts when values go abnormal with historical trend charts.', tags: ['IoT', 'Live Data', 'Alerts'] },
    { icon: '🏅', title: 'Digital Quality Certificates', desc: 'Generate blockchain-verified quality certificates with QR codes, expert signatures, and grade ratings after AI analysis.', tags: ['Blockchain', 'QR Code', 'PDF'] },
    { icon: '🛒', title: 'Smart Marketplace', desc: 'Sell certified produce directly to buyers. Filter by quality grade, location, and AI certification status for maximum trust.', tags: ['Direct Trade', 'Certified', 'Secure Pay'] },
    { icon: '🗺️', title: 'Supply Chain Intelligence', desc: 'Real-time tracking from farm to customer with interactive maps. Know exactly where your produce is at every step.', tags: ['GPS Tracking', 'Live Maps', 'Logistics'] },
    { icon: '💹', title: 'AI Market Price Prediction', desc: 'Predict the best time to sell with AI-powered demand forecasting, price trend analysis, and profit estimation.', tags: ['Price AI', 'Forecasting', 'Analytics'] },
    { icon: '🌾', title: 'Smart Crop Advisor', desc: 'Get personalized recommendations for crop selection, fertilizers, pesticides, water schedule, and government schemes.', tags: ['AI Advisory', 'Personalized', 'Schemes'] },
    { icon: '👥', title: 'Farmer Community', desc: 'Connect with 50,000+ farmers. Ask experts, share experiences, watch training videos, and participate in forums.', tags: ['Community', 'Expert Q&A', 'Videos'] }
  ],

  // ─── TESTIMONIALS ───
  testimonials: [
    { name: 'Arjun Reddy', location: 'Andhra Pradesh', role: 'Paddy Farmer', avatar: 'AR', avatarColor: '#ef4444', stars: 5, text: '"AGRI SMART HUB\'s AI detected early blight on my paddy crop before it could spread. I saved 40% more yield this season thanks to timely treatment recommendations!"' },
    { name: 'Meena Devi', location: 'Rajasthan', role: 'Cotton Farmer', avatar: 'MD', avatarColor: '#0d9488', stars: 5, text: '"The IoT sensors alert me instantly when soil moisture drops. I no longer over-irrigate. Saved ₹25,000 on water bills in one season. Incredible platform!"' },
    { name: 'Suresh Patil', location: 'Maharashtra', role: 'Soybean Farmer', avatar: 'SP', avatarColor: '#2563eb', stars: 5, text: '"Got my organic certification through AGRI SMART HUB and premium buyers started paying 35% more. The supply chain tracking gives buyers confidence in my produce."' },
    { name: 'Lakshmi Bai', location: 'Tamil Nadu', role: 'Vegetable Farmer', avatar: 'LB', avatarColor: '#7c3aed', stars: 5, text: '"The market price prediction told me to wait 2 weeks before selling my tomatoes. I did, and earned ₹18,000 more than my neighbors who sold early!"' },
    { name: 'Rahul Sharma', location: 'Punjab', role: 'Wheat Farmer', avatar: 'RS', avatarColor: '#ea580c', stars: 5, text: '"Registration was simple even for a farmer like me who is not tech-savvy. The OTP login and multilingual support in Hindi made everything easy."' },
    { name: 'Prabhavati', location: 'Karnataka', role: 'Horticulture Farmer', avatar: 'PR', avatarColor: '#db2777', stars: 4, text: '"Excellent platform for connecting with buyers directly without middlemen. My income has increased by 60% since joining AGRI SMART HUB!"' }
  ],

  // ─── PRODUCTS ───
  products: [
    {
      id: 'P000',
      emoji: '🌿',
      name: 'Vedic Organic Turmeric (Alleppey 5.2% Curcumin)',
      farmer: 'NAIDU SANJAY KSHATRIYA',
      location: 'Tirupati, AP',
      price: 185,
      unit: 'kg',
      quantity: 1200,
      grade: 'A+ Export',
      certified: true,
      category: 'spices',
      certificate_id: 'APEDA-NPOP-2025-9921',
      desc: '100% Certified organic Salem & Alleppey variety turmeric, sun-dried on stone slabs. Lab tested 5.2% natural curcumin.',
      image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=600'
    },
    {
      id: 'P000B',
      emoji: '🌾',
      name: 'Royal Basmati Rice (Pusa 1121 Organic)',
      farmer: 'NAIDU SANJAY KSHATRIYA',
      location: 'Tirupati, AP',
      price: 135,
      unit: 'kg',
      quantity: 3500,
      grade: 'A+ Export',
      certified: true,
      category: 'grains',
      certificate_id: 'APEDA-NPOP-2025-9922',
      desc: 'Traditionally aged 18 months royal basmati grain with 8.4mm cooked elongation. High natural aroma and zero chemical residues.',
      image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600'
    },
    {
      id: 'P001',
      emoji: '🍅',
      name: 'Organic Vine-Ripened Tomatoes',
      farmer: 'Ramu Kumar',
      location: 'Coimbatore, TN',
      price: 38,
      unit: 'kg',
      quantity: 800,
      grade: 'A',
      certified: true,
      category: 'vegetables',
      certificate_id: 'CERT-TN-2025-1048',
      desc: 'Fresh organic desi table tomatoes grown using automated micro-drip fertigation. Zero chemical pesticides used.',
      image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600'
    },
    {
      id: 'P002',
      emoji: '🧅',
      name: 'Nashik Red Organic Onion (Lasalgaon)',
      farmer: 'Meena Devi',
      location: 'Nashik, MH',
      price: 28,
      unit: 'kg',
      quantity: 2400,
      grade: 'A',
      certified: true,
      category: 'vegetables',
      certificate_id: 'CERT-MH-2025-4421',
      desc: 'Export-grade medium pungency red onions harvested from Lasalgaon belt. Cured in shaded aerated storage for long shelf-life.',
      image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=600'
    },
    {
      id: 'P003',
      emoji: '🌶️',
      name: 'Guntur Teja Stemless Dry Red Chilli',
      farmer: 'Arjun Reddy',
      location: 'Guntur, AP',
      price: 215,
      unit: 'kg',
      quantity: 1500,
      grade: 'A+ Export',
      certified: true,
      category: 'spices',
      certificate_id: 'CERT-AP-2025-7842',
      desc: 'High SHU pungent Teja chillies sorted, destemmed, and moisture-controlled to 9.5% for international spices export standards.',
      image: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=600'
    },
    {
      id: 'P004',
      emoji: '🥔',
      name: 'Mountain Kufri Jyoti Potato',
      farmer: 'Suresh Patil',
      location: 'Shimla, HP',
      price: 32,
      unit: 'kg',
      quantity: 1800,
      grade: 'A',
      certified: true,
      category: 'vegetables',
      certificate_id: 'CERT-HP-2025-3312',
      desc: 'Firm, high-starch mountain grown potatoes from high altitude organic terraced farms in Shimla hills.',
      image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600'
    },
    {
      id: 'P005',
      emoji: '🌽',
      name: 'Hybrid Sweet Golden Corn',
      farmer: 'Rahul Sharma',
      location: 'Ludhiana, PB',
      price: 24,
      unit: 'kg',
      quantity: 900,
      grade: 'A',
      certified: true,
      category: 'grains',
      certificate_id: 'CERT-PB-2025-9014',
      desc: 'Juicy, high-brix sweet corn cobs harvested in early morning hours to preserve peak sweetness and kernel firmness.',
      image: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=600'
    },
    {
      id: 'P006',
      emoji: '🍌',
      name: 'Naturally Ripened Robusta Bananas',
      farmer: 'Lakshmi Bai',
      location: 'Thanjavur, TN',
      price: 45,
      unit: 'dozen',
      quantity: 450,
      grade: 'A',
      certified: true,
      category: 'fruits',
      certificate_id: 'CERT-TN-2025-2291',
      desc: 'Traditional ripening chamber ethylene-free fruit clusters. Rich in bio-available potassium and dietary fiber.',
      image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600'
    },
    {
      id: 'P007',
      emoji: '🥦',
      name: 'Nilgiris Fresh Green Broccoli',
      farmer: 'Prabhavati',
      location: 'Ooty, TN',
      price: 75,
      unit: 'kg',
      quantity: 350,
      grade: 'A',
      certified: true,
      category: 'vegetables',
      certificate_id: 'CERT-TN-2025-6671',
      desc: 'Cool-climate organic broccoli florets harvested daily at Nilgiris high-altitude bio-reserves.',
      image: 'https://images.unsplash.com/photo-1584270354949-c26b0d5b4a0c?w=600'
    },
    {
      id: 'P008',
      emoji: '🥭',
      name: 'Banganapalle Organic Mangoes (GI Tagged)',
      farmer: 'NAIDU SANJAY KSHATRIYA',
      location: 'Tirupati, AP',
      price: 160,
      unit: 'kg',
      quantity: 1100,
      grade: 'A+ Export',
      certified: true,
      category: 'fruits',
      certificate_id: 'APEDA-NPOP-2025-9923',
      desc: 'Geographical Indication (GI) tagged royal Andhra Banganapalle mangoes, tree-ripened without calcium carbide.',
      image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=600'
    }
  ],

  // ─── IoT SENSORS ───
  sensors: [
    { id: 'soil_moisture_root', label: 'Soil Moisture (Root Zone 30cm)', emoji: '🌱', unit: '%', min: 0, max: 100, normal: [35, 75], value: 56.4 },
    { id: 'soil_moisture_deep', label: 'Sub-soil Moisture (Deep 60cm)', emoji: '💧', unit: '%', min: 0, max: 100, normal: [40, 80], value: 62.1 },
    { id: 'soil_nitrogen', label: 'Soil Nitrogen (N)', emoji: '🧪', unit: 'kg/ha', min: 50, max: 400, normal: [180, 320], value: 242.0 },
    { id: 'soil_phosphorus', label: 'Soil Phosphorus (P)', emoji: '⚗️', unit: 'kg/ha', min: 10, max: 100, normal: [25, 65], value: 44.5 },
    { id: 'soil_potassium', label: 'Soil Potassium (K)', emoji: '⚡', unit: 'kg/ha', min: 50, max: 500, normal: [180, 350], value: 285.0 },
    { id: 'soil_ph', label: 'Soil pH Level', emoji: '🌡️', unit: 'pH', min: 4, max: 9, normal: [6.0, 7.5], value: 6.8 },
    { id: 'temp_canopy', label: 'Canopy Air Temperature', emoji: '☀️', unit: '°C', min: 10, max: 45, normal: [20, 35], value: 29.2 },
    { id: 'ambient_humidity', label: 'Ambient Relative Humidity', emoji: '💨', unit: '%', min: 15, max: 100, normal: [45, 80], value: 64.0 },
    { id: 'solar_battery', label: 'Solar Battery Storage', emoji: '🔋', unit: 'V', min: 9, max: 15, normal: [11.5, 13.8], value: 12.8 },
    { id: 'lora_rssi', label: 'LoRa Gateway Telemetry RSSI', emoji: '📡', unit: 'dBm', min: -120, max: -40, normal: [-95, -50], value: -72.0 }
  ],

  // ─── AI DISEASE DATABASE ───
  diseases: [
    { name: 'Healthy Crop', emoji: '✅', severity: 'healthy', confidence: [92, 99], healthPct: [85, 99], affectedArea: '0%', medicine: 'None required', fertilizer: 'Continue NPK schedule', water: 'Maintain current schedule', yieldLoss: '0%', recovery: 'N/A — Crop is healthy', risk: 'Low risk. Continue preventive care.' },
    { name: 'Early Leaf Blight', emoji: '🍂', severity: 'low', confidence: [78, 92], healthPct: [60, 80], affectedArea: '5-15%', medicine: 'Mancozeb 75 WP @ 2g/L', fertilizer: 'Potassium Nitrate supplement', water: 'Reduce foliar wetness', yieldLoss: '5-15%', recovery: '10-14 days with treatment', risk: 'Can spread to 40% in 3 weeks if untreated.' },
    { name: 'Late Blight (Phytophthora)', emoji: '⚠️', severity: 'high', confidence: [85, 96], healthPct: [30, 55], affectedArea: '25-60%', medicine: 'Metalaxyl + Mancozeb @ 2.5g/L', fertilizer: 'Phosphorus booster', water: 'Avoid overhead irrigation', yieldLoss: '30-60%', recovery: '14-21 days with intensive treatment', risk: 'Highly contagious. Isolate affected plants immediately.' },
    { name: 'Powdery Mildew', emoji: '💨', severity: 'medium', confidence: [80, 93], healthPct: [50, 72], affectedArea: '10-30%', medicine: 'Sulphur 80 WP @ 3g/L', fertilizer: 'Reduce nitrogen, increase potassium', water: 'Improve air circulation', yieldLoss: '10-25%', recovery: '7-14 days', risk: 'Spreads rapidly in dry hot conditions.' },
    { name: 'Leaf Rust', emoji: '🟤', severity: 'medium', confidence: [83, 95], healthPct: [45, 70], affectedArea: '15-35%', medicine: 'Propiconazole 25 EC @ 1ml/L', fertilizer: 'Balanced NPK', water: 'Normal schedule', yieldLoss: '15-30%', recovery: '10-18 days', risk: 'Wind-borne spores can spread to adjacent fields.' },
    { name: 'Bacterial Wilt', emoji: '😷', severity: 'critical', confidence: [88, 97], healthPct: [10, 35], affectedArea: '40-90%', medicine: 'Copper oxychloride + Streptocycline', fertilizer: 'Avoid high nitrogen', water: 'Improve drainage immediately', yieldLoss: '50-100%', recovery: 'Poor — Remove infected plants', risk: 'Critical: soil-borne, can persist for years.' },
    { name: 'Aphid Pest Attack', emoji: '🐛', severity: 'medium', confidence: [82, 94], healthPct: [55, 75], affectedArea: '10-25%', medicine: 'Imidacloprid 17.8 SL @ 0.5ml/L', fertilizer: 'No change required', water: 'Water spray to dislodge aphids', yieldLoss: '10-20%', recovery: '5-10 days', risk: 'Also transmits viral diseases to neighboring plants.' },
    { name: 'Nitrogen Deficiency', emoji: '🟡', severity: 'low', confidence: [76, 90], healthPct: [55, 78], affectedArea: 'Whole plant', medicine: 'Not applicable', fertilizer: 'Urea @ 25kg/acre immediately', water: 'Increase frequency slightly', yieldLoss: '10-20%', recovery: '7-12 days after fertilization', risk: 'Can worsen if not addressed. Foliar spray recommended.' },
    { name: 'Water Stress (Drought)', emoji: '💧', severity: 'high', confidence: [87, 95], healthPct: [25, 50], affectedArea: 'Whole plant', medicine: 'Anti-transpirant spray', fertilizer: 'Suspend heavy fertilization', water: 'Immediate irrigation — 50mm depth', yieldLoss: '25-45%', recovery: '5-8 days after irrigation', risk: 'Severe wilting leads to irreversible cell damage.' }
  ],

  // ─── NOTIFICATIONS ───
  notifications: [
    { id: 1, icon: '🔬', title: 'AI Analysis Complete', desc: 'Your tomato crop scan shows Early Leaf Blight. Treatment recommended.', time: '5 min ago', type: 'ai', unread: true },
    { id: 2, icon: '📦', title: 'Order Received', desc: 'Priya Krishnaswamy ordered 50kg Organic Tomatoes. ₹2,250 pending.', time: '23 min ago', type: 'order', unread: true },
    { id: 3, icon: '🌧️', title: 'Rain Alert', desc: 'Heavy rainfall expected in Coimbatore tomorrow. Secure your crops.', time: '1 hr ago', type: 'weather', unread: true },
    { id: 4, icon: '💰', title: 'Payment Received', desc: 'Payment of ₹4,500 received for Order #ORD-2024091801.', time: '3 hrs ago', type: 'payment', unread: false },
    { id: 5, icon: '🏅', title: 'Certificate Approved', desc: 'Your Quality Certificate CERT-TN-2024-0847 has been approved by expert.', time: '5 hrs ago', type: 'cert', unread: false },
    { id: 6, icon: '📈', title: 'Price Alert', desc: 'Tomato prices up 15% in your region. Best time to sell!', time: '8 hrs ago', type: 'price', unread: false },
    { id: 7, icon: '🌾', title: 'Harvest Reminder', desc: 'Your Maize crop is ready for harvest in 7 days. Schedule logistics.', time: '1 day ago', type: 'harvest', unread: false }
  ],

  // ─── MARKET PRICES ───
  marketPrices: [
    { crop: 'Tomato', emoji: '🍅', price: 4500, change: +12.3, unit: 'per quintal', market: 'Coimbatore' },
    { crop: 'Onion', emoji: '🧅', price: 2800, change: -5.2, unit: 'per quintal', market: 'Nashik' },
    { crop: 'Potato', emoji: '🥔', price: 3500, change: +3.8, unit: 'per quintal', market: 'Agra' },
    { crop: 'Rice', emoji: '🌾', price: 12000, change: +1.5, unit: 'per quintal', market: 'Nellore' },
    { crop: 'Wheat', emoji: '🌿', price: 2200, change: +0.8, unit: 'per quintal', market: 'Ludhiana' },
    { crop: 'Maize', emoji: '🌽', price: 2140, change: +3.2, unit: 'per quintal', market: 'Rajkot' },
    { crop: 'Cotton', emoji: '☁️', price: 6800, change: -2.1, unit: 'per quintal', market: 'Nagpur' },
    { crop: 'Banana', emoji: '🍌', price: 1800, change: +8.4, unit: 'per quintal', market: 'Jalgaon' }
  ],

  // ─── SUPPLY CHAIN NODES ───
  supplyNodes: [
    { id: 1, name: 'Farm Harvest & Seal', location: 'Kshatriya Estate, Tirupati, AP', status: 'done', time: 'Today 06:00 AM', emoji: '🌾', lat: 13.6288, lng: 79.4192, note: 'Harvested 180 Qtl Grade-A Organic Turmeric' },
    { id: 2, name: 'APMC Packhouse & Agmark Grading', location: 'Kurnool APMC Cold Packhouse, AP', status: 'done', time: 'Today 10:30 AM', emoji: '🔬', lat: 15.8281, lng: 78.0373, note: 'Quality Grade A+ • APEDA NPOP Verified' },
    { id: 3, name: 'NH-44 Hyderabad Gateway Check', location: 'FASTag Toll Plaza, Shamshabad, TS', status: 'done', time: 'Today 02:45 PM', emoji: '⚡', lat: 17.2403, lng: 78.4294, note: 'E-Way Bill EWB-784910284729 Active' },
    { id: 4, name: 'Reefer Truck In-Transit', location: 'Solapur-Pune Expressway (NH-65)', status: 'active', time: 'Today 08:30 PM', emoji: '🚛', lat: 17.6599, lng: 75.9064, note: 'Tata Signa AP-39 TX 7842 • Temp: 4.8°C' },
    { id: 5, name: 'Vashi Mega Terminal APMC', location: 'Turbhe Cold Hub, Navi Mumbai, MH', status: 'pending', time: 'Tomorrow 04:00 AM', emoji: '🏪', lat: 19.0760, lng: 73.0030, note: 'Dock Slot #14 Reserved' },
    { id: 6, name: 'Retail Aggregator Delivery', location: 'FreshMart National DC, Mumbai, MH', status: 'pending', time: 'Tomorrow 08:30 AM', emoji: '✅', lat: 19.1136, lng: 72.8697, note: 'Automated Invoice Clearance' }
  ],

  // ─── ADMIN DATA ───
  allFarmers: [
    { id: 'F-001', name: 'Ramu Kumar', state: 'Tamil Nadu', crop: 'Tomato', certs: 18, revenue: '₹2.84L', status: 'active', joined: 'Jan 2024' },
    { id: 'F-002', name: 'Arjun Reddy', state: 'Andhra Pradesh', crop: 'Paddy', certs: 12, revenue: '₹1.92L', status: 'active', joined: 'Feb 2024' },
    { id: 'F-003', name: 'Meena Devi', state: 'Rajasthan', crop: 'Cotton', certs: 7, revenue: '₹98K', status: 'active', joined: 'Mar 2024' },
    { id: 'F-004', name: 'Suresh Patil', state: 'Maharashtra', crop: 'Soybean', certs: 21, revenue: '₹3.15L', status: 'active', joined: 'Dec 2023' },
    { id: 'F-005', name: 'Rahul Sharma', state: 'Punjab', crop: 'Wheat', certs: 9, revenue: '₹1.45L', status: 'pending', joined: 'Apr 2024' },
    { id: 'F-006', name: 'Lakshmi Bai', state: 'Tamil Nadu', crop: 'Banana', certs: 5, revenue: '₹72K', status: 'active', joined: 'May 2024' }
  ],

  pendingCerts: [
    { id: 'CERT-AP-2026-8941', farmer: 'NAIDU SANJAY KSHATRIYA', crop: 'Organic Salem Turmeric', grade: 'A+ Export', date: 'Today, 2026', score: 98.2, authority: 'APEDA NPOP & FSSAI Jaivik Bharat' },
    { id: 'CERT-AP-2026-8942', farmer: 'NAIDU SANJAY KSHATRIYA', crop: 'Royal Basmati Rice (Pusa-1121)', grade: 'A+', date: 'Yesterday', score: 97.4, authority: 'Agmark Grade-A Special' },
    { id: 'CERT-TN-2026-4102', farmer: 'Ramu Kumar', crop: 'Table Tomato (Shivam F1)', grade: 'A', date: '3 days ago', score: 95.0, authority: 'TNAU Tested Residue-Free' },
    { id: 'CERT-MH-2026-6719', farmer: 'Suresh Patil', crop: 'Yellow Soybean (JS-335)', grade: 'A', date: '4 days ago', score: 96.0, authority: 'NPOP Organic India' }
  ],

  // ─── COMMUNITY POSTS ───
  communityPosts: [
    { id: 1, author: 'Ramu Kumar', role: 'Farmer', avatar: 'RK', avatarColor: '#ef4444', time: '2h ago', content: 'My tomato plants have yellow leaves despite regular watering. Could this be nutrient deficiency or overwatering? Anyone faced this issue? The lower leaves are turning yellow first.', likes: 24, replies: 8, tags: ['tomato', 'yellowing', 'help'] },
    { id: 2, author: 'Dr. Suresh Patel', role: 'Agricultural Expert', avatar: 'SP', avatarColor: '#2563eb', time: '3h ago', content: '✅ EXPERT TIP: For tomato yellowing starting from lower leaves — this is classic Nitrogen deficiency OR overwatering. Check soil moisture first with a meter. If >70%, reduce watering. If normal, apply Urea foliar spray @2% concentration. Results in 5-7 days.', likes: 67, replies: 15, tags: ['expert-advice', 'tomato', 'nutrition'] },
    { id: 3, author: 'Arjun Reddy', role: 'Farmer', avatar: 'AR', avatarColor: '#0d9488', time: '5h ago', content: 'The AI Crop Health scanner saved my paddy crop! It detected Blast disease at 4% spread stage. I never would have noticed it. After applying tricyclazole, my crop is now 97% healthy. 10/10 platform! 🙏', likes: 142, replies: 31, tags: ['success-story', 'paddy', 'AI'] },
    { id: 4, author: 'Meena Devi', role: 'Farmer', avatar: 'MD', avatarColor: '#7c3aed', time: '8h ago', content: 'Government scheme alert! PM Kisan Samman Nidhi - last date for registration extended to July 31st. Make sure you register before that. The AGRI SMART HUB team can help with documentation. 📢', likes: 89, replies: 22, tags: ['government-scheme', 'PM-Kisan', 'alert'] }
  ],

  // ─── ADVISOR RECOMMENDATIONS ───
  advisorRecs: [
    { category: '🌾 Best Crop', rec: 'Based on your soil type (Black) and current weather, Tomato and Cotton are ideal this season. Expected profit: ₹65,000/acre.', priority: 'high' },
    { category: '💧 Water Schedule', rec: 'Drip irrigation recommended: 20 minutes every alternate day. Soil moisture currently at 58% — optimal range.', priority: 'medium' },
    { category: '🧪 Fertilizer', rec: 'Apply NPK 19:19:19 @ 5kg per acre this week. Follow with potassium sulphate in 10 days for fruiting support.', priority: 'high' },
    { category: '🌿 Pest Prevention', rec: 'Yellow sticky traps recommended to monitor aphid population. No chemical treatment needed yet — population below threshold.', priority: 'low' },
    { category: '📅 Harvest', rec: 'Your tomato crop is ready for harvest in 12-15 days. Market prices trending up — wait for peak price window.', priority: 'medium' },
    { category: '🏛️ Government Schemes', rec: 'You are eligible for PM Fasal Bima Yojana (Crop Insurance). Apply before July 31st for kharif season coverage.', priority: 'high' }
  ]
};

// ─── UTILITY FUNCTIONS ───
function genId(prefix) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}`;
}
function genBlockchainId() {
  const chars = '0123456789abcdef';
  return Array.from({length: 64}, () => chars[Math.floor(Math.random() * 16)]).join('');
}
function genCertId(state, crop) {
  const st = state ? state.substring(0,2).toUpperCase() : 'IN';
  return `CERT-${st}-2025-${Math.floor(Math.random()*9000+1000)}`;
}
function randomBetween(min, max) { return (Math.random()*(max-min)+min); }
function randomInt(min, max) { return Math.floor(randomBetween(min, max)); }
function fmtCurrency(n) { return new Intl.NumberFormat('en-IN', {style:'currency',currency:'INR',maximumFractionDigits:0}).format(n); }
function fmtNum(n) {
  if(n >= 10000000) return (n/10000000).toFixed(1) + 'Cr';
  if(n >= 100000) return (n/100000).toFixed(1) + 'L';
  if(n >= 1000) return (n/1000).toFixed(1) + 'K';
  return n.toString();
}

// ─── SESSION STORAGE ───
// Uses localStorage so session persists across page reloads/navigation
// Uses var to allow safe redeclaration across script blocks
var Session = {
  set: (key, val) => { try { localStorage.setItem(`ash_${key}`, JSON.stringify(val)); } catch(e){} },
  get: (key) => { try { const v = localStorage.getItem(`ash_${key}`); return v ? JSON.parse(v) : null; } catch(e){ return null; } },
  del: (key) => { try { localStorage.removeItem(`ash_${key}`); } catch(e){} },
  clear: () => { try { localStorage.removeItem('ash_user'); } catch(e){} }
};

if (typeof window !== 'undefined') {
  window.ASH = ASH;
  window.Session = Session;
}
if (typeof globalThis !== 'undefined') {
  globalThis.ASH = ASH;
  globalThis.Session = Session;
}

