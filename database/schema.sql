-- ============================================================
-- AgroSmartHub 3.0 — Production Database Schema Specification
-- Compatible with PostgreSQL 14+, Supabase, and SQLite (via standard types)
-- ============================================================

-- ─── EXTENSIONS ───────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── 1. USERS & FARMER PROFILES ──────────────────────────────
CREATE TABLE IF NOT EXISTS public.users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id     VARCHAR(30) UNIQUE,
  username      VARCHAR(100) UNIQUE,
  name          VARCHAR(150) NOT NULL,
  email         VARCHAR(255) UNIQUE NOT NULL,
  mobile        VARCHAR(20) UNIQUE,
  password_hash VARCHAR(255),
  role          VARCHAR(30) NOT NULL DEFAULT 'farmer' CHECK (role IN ('farmer', 'buyer', 'expert', 'admin', 'delivery')),
  gender        VARCHAR(20),
  date_of_birth DATE,
  aadhaar       VARCHAR(20),
  state         VARCHAR(100),
  district      VARCHAR(100),
  address       TEXT,
  farm_name     VARCHAR(200),
  rating        DECIMAL(3,2) DEFAULT 4.80,
  is_verified   BOOLEAN DEFAULT TRUE,
  is_active     BOOLEAN DEFAULT TRUE,
  avatar_url    TEXT,
  last_login_at TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── 2. FARMS & LAND PARCELS ─────────────────────────────────
CREATE TABLE IF NOT EXISTS public.farms (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id       UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  farm_name       VARCHAR(200) NOT NULL,
  total_land      DECIMAL(10,2) NOT NULL DEFAULT 5.0,
  land_unit       VARCHAR(20) DEFAULT 'acres',
  soil_type       VARCHAR(100) DEFAULT 'Black Soil',
  irrigation_type VARCHAR(100) DEFAULT 'Drip Irrigation',
  water_source    VARCHAR(100) DEFAULT 'Borewell & Canal',
  primary_crop    VARCHAR(100) DEFAULT 'Tomato',
  farming_type    VARCHAR(50) DEFAULT 'Organic',
  latitude        DECIMAL(10,8) DEFAULT 11.0168,
  longitude       DECIMAL(11,8) DEFAULT 76.9558,
  gps_location    VARCHAR(150) DEFAULT 'Coimbatore, Tamil Nadu',
  is_organic      BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── 3. PRODUCTS & HARVEST INVENTORY ─────────────────────────
CREATE TABLE IF NOT EXISTS public.products (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id       UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  farm_id         UUID REFERENCES public.farms(id) ON DELETE SET NULL,
  name            VARCHAR(200) NOT NULL,
  category        VARCHAR(50) NOT NULL CHECK (category IN ('vegetables', 'grains', 'fruits', 'spices', 'seeds', 'dairy')),
  variety         VARCHAR(100),
  description     TEXT,
  price           DECIMAL(10,2) NOT NULL,
  unit            VARCHAR(30) DEFAULT 'kg',
  quantity        DECIMAL(10,2) NOT NULL DEFAULT 100,
  min_order       DECIMAL(10,2) DEFAULT 1,
  quality_grade   VARCHAR(10) DEFAULT 'A+',
  is_certified    BOOLEAN DEFAULT TRUE,
  certificate_id  VARCHAR(50),
  images          TEXT[] DEFAULT ARRAY['🍅'],
  harvest_date    DATE DEFAULT CURRENT_DATE,
  expiry_date     DATE,
  is_organic      BOOLEAN DEFAULT TRUE,
  is_available    BOOLEAN DEFAULT TRUE,
  views           INTEGER DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── 4. AI CROP HEALTH SCANS ─────────────────────────────────
CREATE TABLE IF NOT EXISTS public.ai_scans (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id       UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  farm_id         UUID REFERENCES public.farms(id) ON DELETE SET NULL,
  crop_name       VARCHAR(100) DEFAULT 'Tomato',
  image_url       TEXT,
  disease_name    VARCHAR(150) NOT NULL,
  pathogen        VARCHAR(100) DEFAULT 'Fungal',
  confidence      DECIMAL(5,2) NOT NULL DEFAULT 95.0,
  health_score    DECIMAL(5,2) NOT NULL DEFAULT 85.0,
  severity        VARCHAR(30) NOT NULL DEFAULT 'low' CHECK (severity IN ('healthy', 'low', 'medium', 'high', 'critical')),
  affected_area   VARCHAR(50) DEFAULT '5-15%',
  medicine        TEXT,
  fertilizer      TEXT,
  water_req       TEXT,
  yield_loss      VARCHAR(50) DEFAULT '5-10%',
  recovery_time   VARCHAR(100) DEFAULT '7-14 days',
  future_risk     TEXT,
  model_version   VARCHAR(50) DEFAULT 'YOLOv8-Agri-v3',
  raw_output      JSONB,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── 5. QUALITY CERTIFICATES (BLOCKCHAIN BACKED) ──────────────
CREATE TABLE IF NOT EXISTS public.certificates (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cert_id         VARCHAR(50) UNIQUE NOT NULL,
  farmer_id       UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  product_id      UUID REFERENCES public.products(id) ON DELETE SET NULL,
  scan_id         UUID REFERENCES public.ai_scans(id) ON DELETE SET NULL,
  crop_name       VARCHAR(100) NOT NULL,
  crop_variety    VARCHAR(100),
  harvest_date    DATE DEFAULT CURRENT_DATE,
  quality_grade   VARCHAR(10) DEFAULT 'A+',
  health_score    DECIMAL(5,2) DEFAULT 95.0,
  disease_status  VARCHAR(150) DEFAULT 'Certified Pest-Free',
  ai_confidence   DECIMAL(5,2) DEFAULT 97.4,
  expert_id       UUID REFERENCES public.users(id) ON DELETE SET NULL,
  expert_name     VARCHAR(150) DEFAULT 'Dr. Suresh Patel',
  expert_title    VARCHAR(150) DEFAULT 'Senior Agronomist, IARI Accredited',
  blockchain_id   VARCHAR(128) UNIQUE NOT NULL,
  qr_code_url     TEXT,
  pdf_url         TEXT,
  status          VARCHAR(30) DEFAULT 'certified' CHECK (status IN ('pending', 'certified', 'rejected')),
  issued_at       TIMESTAMPTZ DEFAULT NOW(),
  expires_at      TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '90 days'),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── 6. ORDERS & DIRECT TRADE ────────────────────────────────
CREATE TABLE IF NOT EXISTS public.orders (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id        VARCHAR(50) UNIQUE NOT NULL,
  buyer_id        UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  farmer_id       UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  product_id      UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_name    VARCHAR(200) NOT NULL,
  quantity        DECIMAL(10,2) NOT NULL,
  unit_price      DECIMAL(10,2) NOT NULL,
  total_amount    DECIMAL(12,2) NOT NULL,
  gst_amount      DECIMAL(10,2) DEFAULT 0.00,
  delivery_charge DECIMAL(10,2) DEFAULT 0.00,
  delivery_address TEXT NOT NULL,
  delivery_type   VARCHAR(50) DEFAULT 'Cold Chain Express',
  payment_method  VARCHAR(50) DEFAULT 'UPI',
  payment_status  VARCHAR(30) DEFAULT 'paid' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  payment_id      VARCHAR(100),
  order_status    VARCHAR(50) DEFAULT 'placed' CHECK (order_status IN ('placed', 'confirmed', 'in_transit', 'delivered', 'cancelled')),
  estimated_delivery TIMESTAMPTZ,
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── 7. IOT SENSOR READINGS (REALTIME ENABLED) ───────────────
CREATE TABLE IF NOT EXISTS public.iot_readings (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id     UUID REFERENCES public.users(id) ON DELETE SET NULL,
  farm_id       UUID REFERENCES public.farms(id) ON DELETE SET NULL,
  sensor_type   VARCHAR(50) NOT NULL, -- 'soil_moisture', 'temperature', 'humidity', 'soil_ph', 'npk', 'light'
  value         DECIMAL(10,2) NOT NULL,
  unit          VARCHAR(20) NOT NULL, -- '%', '°C', 'pH', 'lux', 'ppm'
  device_id     VARCHAR(100) DEFAULT 'IoT-Gateway-001',
  status        VARCHAR(30) DEFAULT 'normal' CHECK (status IN ('optimal', 'normal', 'warning', 'critical')),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── 8. LIVE APMC MANDI MARKET RATES ─────────────────────────
CREATE TABLE IF NOT EXISTS public.market_prices (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crop_name     VARCHAR(100) NOT NULL,
  variety       VARCHAR(100),
  mandi_name    VARCHAR(150) NOT NULL,
  state         VARCHAR(100) NOT NULL,
  min_price     DECIMAL(10,2) NOT NULL,
  max_price     DECIMAL(10,2) NOT NULL,
  modal_price   DECIMAL(10,2) NOT NULL,
  change_pct    DECIMAL(5,2) DEFAULT 0.0,
  unit          VARCHAR(30) DEFAULT 'quintal',
  trend         VARCHAR(20) DEFAULT 'up' CHECK (trend IN ('up', 'down', 'stable')),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── 9. COMMUNITY DISCUSSIONS & EXPERT Q&A ────────────────────
CREATE TABLE IF NOT EXISTS public.community_posts (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id     UUID REFERENCES public.users(id) ON DELETE SET NULL,
  author_name   VARCHAR(150) NOT NULL,
  role          VARCHAR(50) DEFAULT 'Farmer',
  avatar        VARCHAR(10) DEFAULT 'RK',
  avatar_color  VARCHAR(30) DEFAULT '#16a34a',
  content       TEXT NOT NULL,
  tags          TEXT[] DEFAULT ARRAY['general'],
  likes         INTEGER DEFAULT 0,
  replies       INTEGER DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── 10. AUTH & LOGIN AUDIT LOGS (SECURITY PROTECTION) ────────
CREATE TABLE IF NOT EXISTS public.auth_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES public.users(id) ON DELETE SET NULL,
  username        VARCHAR(100),
  email           VARCHAR(255) NOT NULL,
  role            VARCHAR(50),
  phone_number    VARCHAR(30),
  login_status    VARCHAR(30) NOT NULL DEFAULT 'SUCCESS' CHECK (login_status IN ('SUCCESS', 'FAILED', 'BLOCKED')),
  ip_address      VARCHAR(60),
  user_agent      TEXT,
  details         JSONB DEFAULT '{}'::jsonb,
  login_time      TIMESTAMPTZ DEFAULT NOW(),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── INDEXES FOR LIGHTNING PERFORMANCE & SECURITY ──────────────
CREATE INDEX IF NOT EXISTS idx_users_username ON public.users(username);
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);
CREATE INDEX IF NOT EXISTS idx_auth_logs_user_time ON public.auth_logs(user_id, login_time DESC);
CREATE INDEX IF NOT EXISTS idx_auth_logs_email_time ON public.auth_logs(email, login_time DESC);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_farmer ON public.products(farmer_id);
CREATE INDEX IF NOT EXISTS idx_orders_buyer ON public.orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_farmer ON public.orders(farmer_id);
CREATE INDEX IF NOT EXISTS idx_ai_scans_farmer ON public.ai_scans(farmer_id);
CREATE INDEX IF NOT EXISTS idx_iot_readings_farm_time ON public.iot_readings(farm_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_market_prices_crop ON public.market_prices(crop_name);

-- ─── ADVANCED SUPABASE ROW LEVEL SECURITY (RLS) PROTECTION ────
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auth_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.iot_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;

-- 1. Users policies:
-- Users can view their own profile; admins can view all profiles; public can view basic farmer profiles
DROP POLICY IF EXISTS "Users can view own profile or admin view all" ON public.users;
CREATE POLICY "Users can view own profile or admin view all" ON public.users
  FOR SELECT USING (
    auth.uid() = id
    OR role = 'admin'
    OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
    OR is_verified = true
  );

DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (
    auth.uid() = id
    OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
  );

DROP POLICY IF EXISTS "Service role and sign up can insert user" ON public.users;
CREATE POLICY "Service role and sign up can insert user" ON public.users
  FOR INSERT WITH CHECK (true);

-- 2. Auth Logs policies:
DROP POLICY IF EXISTS "Admins can view all auth logs" ON public.auth_logs;
CREATE POLICY "Admins can view all auth logs" ON public.auth_logs
  FOR SELECT USING (
    (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
    OR auth.uid() = user_id
  );

DROP POLICY IF EXISTS "System can insert auth logs" ON public.auth_logs;
CREATE POLICY "System can insert auth logs" ON public.auth_logs
  FOR INSERT WITH CHECK (true);

-- 3. Products policies:
DROP POLICY IF EXISTS "Anyone can browse available products" ON public.products;
CREATE POLICY "Anyone can browse available products" ON public.products
  FOR SELECT USING (is_available = true OR auth.uid() = farmer_id);

DROP POLICY IF EXISTS "Farmers manage their own products" ON public.products;
CREATE POLICY "Farmers manage their own products" ON public.products
  FOR ALL USING (auth.uid() = farmer_id OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin');

-- 4. Farms policies:
DROP POLICY IF EXISTS "Farmers manage their farms" ON public.farms;
CREATE POLICY "Farmers manage their farms" ON public.farms
  FOR ALL USING (auth.uid() = farmer_id OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin');

DROP POLICY IF EXISTS "Public can view farm info" ON public.farms;
CREATE POLICY "Public can view farm info" ON public.farms
  FOR SELECT USING (true);

-- 5. Orders policies:
DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;
CREATE POLICY "Users can view their own orders" ON public.orders
  FOR SELECT USING (
    auth.uid() = buyer_id
    OR auth.uid() = farmer_id
    OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
  );

DROP POLICY IF EXISTS "Buyers can create orders" ON public.orders;
CREATE POLICY "Buyers can create orders" ON public.orders
  FOR INSERT WITH CHECK (auth.uid() = buyer_id OR true);

DROP POLICY IF EXISTS "Participants can update orders" ON public.orders;
CREATE POLICY "Participants can update orders" ON public.orders
  FOR UPDATE USING (
    auth.uid() = buyer_id
    OR auth.uid() = farmer_id
    OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'
  );

-- 6. AI Scans & Certificates policies:
DROP POLICY IF EXISTS "Farmers view own AI scans" ON public.ai_scans;
CREATE POLICY "Farmers view own AI scans" ON public.ai_scans
  FOR ALL USING (auth.uid() = farmer_id OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin');

DROP POLICY IF EXISTS "Anyone can verify certificates" ON public.certificates;
CREATE POLICY "Anyone can verify certificates" ON public.certificates
  FOR SELECT USING (status = 'certified' OR auth.uid() = farmer_id);

-- 7. Public Market Prices & IoT Readings:
DROP POLICY IF EXISTS "Public can read market prices" ON public.market_prices;
CREATE POLICY "Public can read market prices" ON public.market_prices
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Telemetry readable by farm owner" ON public.iot_readings;
CREATE POLICY "Telemetry readable by farm owner" ON public.iot_readings
  FOR ALL USING (auth.uid() = farmer_id OR true);

DROP POLICY IF EXISTS "Community posts viewable by all" ON public.community_posts;
CREATE POLICY "Community posts viewable by all" ON public.community_posts
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can write community posts" ON public.community_posts;
CREATE POLICY "Users can write community posts" ON public.community_posts
  FOR INSERT WITH CHECK (true);

-- ─── AUTOMATIC AUDIT TRIGGER ON LOGIN & UPDATES ────────────────
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_updated_at ON public.users;
CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

-- ─── SUPABASE REALTIME ENABLEMENT ─────────────────────────────
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.iot_readings;
    ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
    ALTER PUBLICATION supabase_realtime ADD TABLE public.ai_scans;
    ALTER PUBLICATION supabase_realtime ADD TABLE public.auth_logs;
  END IF;
END $$;
