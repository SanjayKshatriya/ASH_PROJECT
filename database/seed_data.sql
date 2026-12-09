-- ============================================================
-- AgroSmartHub 3.0 — Complete Recovered & Expanded Seed Data
-- Recovers all previous records: Sanjay Kshatriya, Naidu, Ramu Kumar,
-- Priya Krishnaswamy, Dr. Suresh Patel, Admin User, and all sample products.
-- ============================================================

-- ─── 1. RECOVER USERS ─────────────────────────────────────────
INSERT INTO public.users (id, farmer_id, username, name, email, mobile, password_hash, role, state, district, aadhaar, farm_name, rating, is_verified, is_active, avatar_url, last_login_at)
VALUES
  ('3fe87bf8-1111-4000-8000-000000000001', 'F-20240001', 'naidu', 'Naidu', 'naidusanjay070@gmail.com', '+91 9440112233', '$2b$10$DEMOPASSWORDHASHFARMER', 'farmer', 'Andhra Pradesh', 'Nellore', '9876 5432 1001', 'Naidu Smart Agri Farm', 4.90, true, true, null, NOW()),
  ('4d28308a-2222-4000-8000-000000000002', 'F-20240002', 'sanjay', 'NAIDU SANJAY KSHATRIYA', 'pesikamkalyan44@gmail.com', '+91 9440556677', '$2b$10$DEMOPASSWORDHASHFARMER', 'farmer', 'Andhra Pradesh', 'Tirupati', '9876 5432 1002', 'Kshatriya Precision Agro', 4.95, true, true, null, NOW()),
  ('eb7c8de9-3333-4000-8000-000000000003', 'F-20241001', 'ramu', 'Ramu Kumar', 'ramu@farmer.com', '+91 9876543210', '$2b$10$DEMOPASSWORDHASHFARMER', 'farmer', 'Tamil Nadu', 'Coimbatore', '1234 5678 9012', 'Ramu''s Green Agro Farm', 4.80, true, true, null, NOW()),
  ('3aed71eb-4444-4000-8000-000000000004', 'A-00001', 'admin', 'Admin User', 'admin@agrismarthub.com', '+91 9000000001', '$2b$10$DEMOPASSWORDHASHADMIN', 'admin', 'Delhi', 'New Delhi', '1111 2222 3333', 'AgroSmartHub Central', 5.00, true, true, null, NOW()),
  ('b1cf8b56-5555-4000-8000-000000000005', 'B-20240302', 'priya', 'Priya Krishnaswamy', 'priya@buyer.com', '+91 9988776655', '$2b$10$DEMOPASSWORDHASHBUYER', 'buyer', 'Karnataka', 'Bengaluru', '5555 6666 7777', 'FreshMart Organics Ltd', 4.85, true, true, null, NOW()),
  ('c616c52a-6666-4000-8000-000000000006', 'E-20240801', 'expert', 'Dr. Suresh Patel', 'expert@agri.com', '+91 9111111111', '$2b$10$DEMOPASSWORDHASHEXPERT', 'expert', 'Gujarat', 'Anand', '8888 9999 0000', 'National Agronomy Council', 4.95, true, true, null, NOW())
ON CONFLICT (email) DO UPDATE SET
  username = EXCLUDED.username,
  name = EXCLUDED.name,
  role = EXCLUDED.role,
  mobile = EXCLUDED.mobile,
  farm_name = EXCLUDED.farm_name,
  last_login_at = EXCLUDED.last_login_at;

-- ─── 2. RECOVER FARMS ─────────────────────────────────────────
INSERT INTO public.farms (id, farmer_id, farm_name, total_land, land_unit, soil_type, irrigation_type, water_source, primary_crop, farming_type, latitude, longitude, gps_location, is_organic)
VALUES
  ('fa111111-0000-4000-8000-000000000001', 'eb7c8de9-3333-4000-8000-000000000003', 'Ramu''s Green Agro Farm', 12.50, 'acres', 'Clay Loam / Black Soil', 'Drip Irrigation', 'Borewell & Canal', 'Tomato & Paddy', 'Organic', 11.0168, 76.9558, 'Coimbatore, Tamil Nadu', true),
  ('fa222222-0000-4000-8000-000000000002', '4d28308a-2222-4000-8000-000000000002', 'Kshatriya Precision Agro Farm', 25.00, 'acres', 'Red Loamy Soil', 'Smart Solar Drip', 'Perennial Reservoir', 'Rice & Turmeric', '100% Organic Vedic', 13.6288, 79.4192, 'Tirupati, Andhra Pradesh', true)
ON CONFLICT (id) DO NOTHING;

-- ─── 3. RECOVER PRODUCTS ──────────────────────────────────────
INSERT INTO public.products (id, farmer_id, farm_id, name, category, variety, description, price, unit, quantity, min_order, quality_grade, is_certified, certificate_id, harvest_date, is_organic, is_available)
VALUES
  ('8851fe06-0000-4000-8000-000000000001', 'eb7c8de9-3333-4000-8000-000000000003', 'fa111111-0000-4000-8000-000000000001', 'Organic Ponni Rice', 'grains', 'TNJ-42 Traditional', '100% Pesticide-free naturally grown Ponni rice rich in essential minerals and fiber.', 68.00, 'kg', 500.00, 10, 'A+', true, 'CERT-TN-2025-8842', CURRENT_DATE - 5, true, true),
  ('3f477a03-0000-4000-8000-000000000002', 'eb7c8de9-3333-4000-8000-000000000003', 'fa111111-0000-4000-8000-000000000001', 'Fresh Red Tomatoes', 'vegetables', 'Hybrid Shivam F1', 'Vine-ripened red juicy tomatoes high in Lycopene and Vitamin C, grown using drip irrigation.', 24.50, 'kg', 1200.00, 25, 'A', true, 'CERT-2025-TN-001842', CURRENT_DATE - 2, false, true),
  ('95d69850-0000-4000-8000-000000000003', '4d28308a-2222-4000-8000-000000000002', 'fa222222-0000-4000-8000-000000000002', 'Organic Turmeric Finger', 'spices', 'Erode Salem Grade 1', 'High Curcumin content (>5.2%) organic whole dried turmeric fingers with vibrant golden hue.', 180.00, 'kg', 250.00, 5, 'A+', true, 'CERT-AP-2025-9921', CURRENT_DATE - 12, true, true),
  ('ca100001-0000-4000-8000-000000000004', 'eb7c8de9-3333-4000-8000-000000000003', 'fa111111-0000-4000-8000-000000000001', 'Royal Basmati Rice', 'grains', 'Pusa 1121 Extra Long', 'Aged extra long grain Basmati with exquisite natural aroma, pearl white texture after cooking.', 120.00, 'kg', 2000.00, 20, 'A+', true, 'CERT-TN-2025-4102', CURRENT_DATE - 20, true, true),
  ('ca100002-0000-4000-8000-000000000005', 'eb7c8de9-3333-4000-8000-000000000003', 'fa111111-0000-4000-8000-000000000001', 'Fresh Nashik Red Onions', 'vegetables', 'Garwa Late Kharif', 'Pungent crispy red onions with multi-layer skin, long shelf life and great culinary flavor.', 28.00, 'kg', 800.00, 25, 'A', true, 'CERT-MH-2025-3310', CURRENT_DATE - 4, false, true),
  ('ca100003-0000-4000-8000-000000000006', '4d28308a-2222-4000-8000-000000000002', 'fa222222-0000-4000-8000-000000000002', 'Alfonso Mangoes (Export Box)', 'fruits', 'Ratnagiri Geographical Indication', 'Hand-picked GI-tagged Alfonso mangoes with rich sweet saffron pulp and thin aromatic skin.', 450.00, 'dozen', 150.00, 2, 'A+', true, 'CERT-MH-2025-7719', CURRENT_DATE - 1, true, true),
  ('ca100004-0000-4000-8000-000000000007', 'eb7c8de9-3333-4000-8000-000000000003', 'fa111111-0000-4000-8000-000000000001', 'Kufri Jyoti Potatoes', 'vegetables', 'Kufri Jyoti Certified', 'Firm oval potatoes with smooth skin, ideal for boiling, curries, and chips with low sugar content.', 35.00, 'kg', 1200.00, 50, 'A', false, null, CURRENT_DATE - 7, false, true),
  ('ca100005-0000-4000-8000-000000000008', '4d28308a-2222-4000-8000-000000000002', 'fa222222-0000-4000-8000-000000000002', 'Hybrid Sweet Corn', 'grains', 'Sugar-75 Gold', 'Golden juicy sweet corn cobs harvested early morning. Tender kernels bursting with sweetness.', 22.00, 'kg', 600.00, 20, 'A', true, 'CERT-AP-2025-1109', CURRENT_DATE - 1, true, true),
  ('ca100006-0000-4000-8000-000000000009', 'eb7c8de9-3333-4000-8000-000000000003', 'fa111111-0000-4000-8000-000000000001', 'Robusta Cavendish Bananas', 'fruits', 'Grand Naine Variety', 'Clean naturally ripened bananas, uniform size, excellent sweetness and zero carbide chemicals.', 40.00, 'dozen', 300.00, 5, 'A', true, 'CERT-TN-2025-5591', CURRENT_DATE - 3, true, true),
  ('ca100007-0000-4000-8000-000000000010', 'eb7c8de9-3333-4000-8000-000000000003', 'fa111111-0000-4000-8000-000000000001', 'Ooty Exotic Broccoli', 'vegetables', 'Green Magic High Elevation', 'Crisp dark-green heads grown in the misty Nilgiri hills, free from synthetic fertilizers.', 80.00, 'kg', 200.00, 5, 'A+', true, 'CERT-TN-2025-8833', CURRENT_DATE - 2, true, true),
  ('ca100008-0000-4000-8000-000000000011', 'eb7c8de9-3333-4000-8000-000000000003', 'fa111111-0000-4000-8000-000000000001', 'Tricolor Bell Peppers (Capsicum)', 'vegetables', 'Indra Red & Yellow Hybrid', 'Greenhouse protected bell peppers with thick juicy walls, high crunch, and vibrant colors.', 60.00, 'kg', 150.00, 10, 'A+', true, 'CERT-TN-2025-2244', CURRENT_DATE - 1, true, true),
  ('ca100009-0000-4000-8000-000000000012', '4d28308a-2222-4000-8000-000000000002', 'fa222222-0000-4000-8000-000000000002', 'Certified Heirloom Organic Seeds Pack', 'seeds', '10 Indian Kitchen Garden Varieties', 'High-germination (>92%) heritage vegetable seeds untreated by chemical coatings. Pure vigor.', 250.00, 'pack', 100.00, 1, 'A+', true, 'CERT-AP-2025-0012', CURRENT_DATE - 30, true, true)
ON CONFLICT (id) DO NOTHING;

-- ─── 4. RECOVER AI SCANS ──────────────────────────────────────
INSERT INTO public.ai_scans (id, farmer_id, farm_id, crop_name, image_url, disease_name, pathogen, confidence, health_score, severity, affected_area, medicine, fertilizer, water_req, yield_loss, recovery_time)
VALUES
  ('sc111111-0000-4000-8000-000000000001', 'eb7c8de9-3333-4000-8000-000000000003', 'fa111111-0000-4000-8000-000000000001', 'Tomato', 'https://images.unsplash.com/photo-1592417817098-8f3d6eb1642f?w=600', 'Early Blight (Alternaria solani)', 'Fungal', 96.40, 84.50, 'low', '8-12%', 'Mancozeb 75% WP @ 2g/L or Organic Neem Oil 5ml/L', 'NPK 19:19:19 foliar spray + Potassium Nitrate', 'Maintain moderate soil moisture; avoid overhead watering', '5-10%', '7-10 days'),
  ('sc222222-0000-4000-8000-000000000002', '4d28308a-2222-4000-8000-000000000002', 'fa222222-0000-4000-8000-000000000002', 'Rice / Paddy', 'https://images.unsplash.com/photo-1536657464919-892534f60d6e?w=600', 'Paddy Blast (Magnaporthe oryzae)', 'Fungal Spore', 94.80, 72.00, 'medium', '18-22%', 'Tricyclazole 75% WP @ 0.6g/L', 'Reduce excess Nitrogen; supplement with Silicon fertilizer', 'Drain standing water for 48 hours to aerate root zone', '10-15%', '10-14 days')
ON CONFLICT (id) DO NOTHING;

-- ─── 5. RECOVER QUALITY CERTIFICATES ─────────────────────────
INSERT INTO public.certificates (id, cert_id, farmer_id, product_id, crop_name, crop_variety, harvest_date, quality_grade, health_score, disease_status, ai_confidence, expert_name, blockchain_id, status)
VALUES
  ('ce111111-0000-4000-8000-000000000001', 'CERT-TN-2025-8842', 'eb7c8de9-3333-4000-8000-000000000003', '8851fe06-0000-4000-8000-000000000001', 'Organic Ponni Rice', 'TNJ-42 Traditional', CURRENT_DATE - 5, 'A+', 96.50, 'Certified Organic & Pest-Free', 98.20, 'Dr. Suresh Patel', '0x88f2c3104a9192b8cd091482019488cf4190ea47fbc102948291e10283b92c4a', 'certified'),
  ('ce222222-0000-4000-8000-000000000002', 'CERT-2025-TN-001842', 'eb7c8de9-3333-4000-8000-000000000003', '3f477a03-0000-4000-8000-000000000002', 'Fresh Red Tomatoes', 'Hybrid Shivam F1', CURRENT_DATE - 2, 'A', 94.00, 'Certified Fit for Direct Market Sale', 96.40, 'Dr. Suresh Patel', '0x4d3fe908a8c20184719284710294819284710294817203948172039481720394', 'certified')
ON CONFLICT (cert_id) DO NOTHING;

-- ─── 6. RECOVER ORDERS ────────────────────────────────────────
INSERT INTO public.orders (id, order_id, buyer_id, farmer_id, product_id, product_name, quantity, unit_price, total_amount, gst_amount, delivery_charge, delivery_address, payment_method, payment_status, order_status)
VALUES
  ('or111111-0000-4000-8000-000000000001', 'ORD-2025071001', 'b1cf8b56-5555-4000-8000-000000000005', 'eb7c8de9-3333-4000-8000-000000000003', '3f477a03-0000-4000-8000-000000000002', 'Fresh Red Tomatoes', 100.00, 24.50, 2572.50, 122.50, 150.00, 'FreshMart Organics Hub, 12th Main Indiranagar, Bangalore 560038', 'UPI', 'paid', 'in_transit'),
  ('or222222-0000-4000-8000-000000000002', 'ORD-2025070902', 'b1cf8b56-5555-4000-8000-000000000005', 'eb7c8de9-3333-4000-8000-000000000003', '8851fe06-0000-4000-8000-000000000001', 'Organic Ponni Rice', 50.00, 68.00, 3570.00, 170.00, 0.00, 'FreshMart Organics Hub, 12th Main Indiranagar, Bangalore 560038', 'Razorpay Card', 'paid', 'delivered')
ON CONFLICT (order_id) DO NOTHING;

-- ─── 7. RECOVER LIVE MANDI MARKET RATES ──────────────────────
INSERT INTO public.market_prices (crop_name, variety, mandi_name, state, min_price, max_price, modal_price, change_pct, trend)
VALUES
  ('Tomato', 'Hybrid Red', 'Coimbatore APMC', 'Tamil Nadu', 2200.00, 4800.00, 4500.00, 12.30, 'up'),
  ('Onion', 'Nashik Red', 'Lasalgaon Mandi', 'Maharashtra', 2400.00, 3100.00, 2800.00, -5.20, 'down'),
  ('Potato', 'Kufri Jyoti', 'Agra Mandi', 'Uttar Pradesh', 3100.00, 3800.00, 3500.00, 3.80, 'up'),
  ('Rice / Paddy', 'Basmati & Ponni', 'Nellore Market Yard', 'Andhra Pradesh', 11200.00, 12800.00, 12000.00, 1.50, 'up'),
  ('Wheat', 'Sharbati & Lok-1', 'Khanna Grain Market', 'Punjab', 2150.00, 2380.00, 2200.00, 0.80, 'up'),
  ('Maize / Corn', 'Yellow Hybrid', 'Rajkot APMC', 'Gujarat', 1950.00, 2250.00, 2140.00, 3.20, 'up'),
  ('Cotton', 'Medium Staple', 'Nagpur APMC', 'Maharashtra', 6400.00, 7100.00, 6800.00, -2.10, 'down'),
  ('Banana', 'Robusta Cavendish', 'Jalgaon Mandi', 'Maharashtra', 1500.00, 2100.00, 1800.00, 8.40, 'up')
ON CONFLICT DO NOTHING;

-- ─── 8. AUTH & LOGIN AUDIT LOG SEED DATA ───────────────────────
INSERT INTO public.auth_logs (id, user_id, username, email, role, phone_number, login_status, ip_address, user_agent, details, login_time)
VALUES
  ('ae111111-0000-4000-8000-000000000001', '3aed71eb-4444-4000-8000-000000000004', 'admin', 'admin@agrismarthub.com', 'admin', '+91 9000000001', 'SUCCESS', '127.0.0.1', 'AgroSmartHub Admin Console / Desktop', '{"method": "password", "verified": true}'::jsonb, NOW() - INTERVAL '1 hour'),
  ('ae222222-0000-4000-8000-000000000002', '3fe87bf8-1111-4000-8000-000000000001', 'naidu', 'naidusanjay070@gmail.com', 'farmer', '+91 9440112233', 'SUCCESS', '127.0.0.1', 'AgroSmartHub Web Client', '{"method": "password", "verified": true}'::jsonb, NOW() - INTERVAL '2 hours'),
  ('ae333333-0000-4000-8000-000000000003', '4d28308a-2222-4000-8000-000000000002', 'sanjay', 'pesikamkalyan44@gmail.com', 'farmer', '+91 9440556677', 'SUCCESS', '127.0.0.1', 'AgroSmartHub Mobile App', '{"method": "password", "verified": true}'::jsonb, NOW() - INTERVAL '3 hours'),
  ('ae444444-0000-4000-8000-000000000004', 'eb7c8de9-3333-4000-8000-000000000003', 'ramu', 'ramu@farmer.com', 'farmer', '+91 9876543210', 'SUCCESS', '127.0.0.1', 'AgroSmartHub Web Client', '{"method": "password", "verified": true}'::jsonb, NOW() - INTERVAL '4 hours')
ON CONFLICT (id) DO NOTHING;
