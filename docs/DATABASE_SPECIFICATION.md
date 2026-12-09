# 🗄️ AgroSmartHub 3.0 — Complete Database Specification & Architecture

This document specifies the database architecture for **AgroSmartHub 3.0**, covering **PostgreSQL (Supabase)**, **Offline Local Storage (IndexedDB/LocalStorage)**, and the **Unified Client Database Engine (`ASH_DB`)**.

---

## 1. System Architecture

AgroSmartHub utilizes a **Hybrid Dual-Store Architecture**:
1. **Primary Cloud Store**: Supabase Managed PostgreSQL 15 (`https://mekkljheshjekexwpnso.supabase.co`) with Realtime Websocket Pub/Sub.
2. **Offline-First Client Store**: Browser LocalStorage & IndexedDB with optimistic UI updates and auto-synchronization when connectivity is restored.
3. **Backend API Gateway**: Node.js Express server (`http://localhost:5000`) with Supabase Service-Role Admin client.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        USER CLIENTS                                    │
│  ┌─────────────────────────┐         ┌──────────────────────────────┐  │
│  │   Web App (app.html)    │         │ Mobile (AgroSmartHub_App)    │  │
│  └────────────┬────────────┘         └──────────────┬───────────────┘  │
│               │                                     │                  │
│               ▼                                     ▼                  │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │               ASH_DB Universal Storage Engine                    │  │
│  │  (Reactive Local State • Snapshot Export • Optimistic Cache)     │  │
│  └──────────────────┬───────────────────────────────┬───────────────┘  │
└─────────────────────┼───────────────────────────────┼──────────────────┘
                      │                               │
            Direct Browser Client             Express REST API
       (Supabase JS anon key + Realtime)   (Port 5000 / Service Role)
                      │                               │
                      ▼                               ▼
     ┌─────────────────────────────────────────────────────────────┐
     │             SUPABASE POSTGRESQL CLOUD DATABASE             │
     │      (users • farms • products • ai_scans • certificates)    │
     └─────────────────────────────────────────────────────────────┘
```

---

## 2. Table Specifications & Data Dictionaries

### 2.1 Table: `public.users`
Stores user identities, agricultural roles, state, contact details, and credentials.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY, DEFAULT gen_random_uuid()` | Unique user identifier |
| `farmer_id` | `VARCHAR(30)` | `UNIQUE` | Human-readable identity code (e.g. `F-20240001`) |
| `name` | `VARCHAR(150)` | `NOT NULL` | Full Name / Legal Name |
| `email` | `VARCHAR(255)` | `UNIQUE, NOT NULL` | Login email address |
| `mobile` | `VARCHAR(20)` | `UNIQUE` | Contact mobile number with country code |
| `password_hash`| `VARCHAR(255)`| `NULLABLE` | BCrypt password hash |
| `role` | `VARCHAR(30)` | `NOT NULL, CHECK (farmer,buyer,expert,admin,delivery)` | Platform operational role |
| `gender` | `VARCHAR(20)` | `NULLABLE` | Optional demographic info |
| `date_of_birth`| `DATE` | `NULLABLE` | Farmer age verification |
| `aadhaar` | `VARCHAR(20)` | `NULLABLE` | National ID for government subsidy verification |
| `state` | `VARCHAR(100)`| `NULLABLE` | Indian State (e.g., Tamil Nadu, Andhra Pradesh) |
| `district` | `VARCHAR(100)`| `NULLABLE` | District for hyper-local weather & mandi routing |
| `farm_name` | `VARCHAR(200)`| `NULLABLE` | Name of agriculture holding |
| `rating` | `DECIMAL(3,2)`| `DEFAULT 4.80` | Seller / farmer trust score (0.00 to 5.00) |
| `is_verified` | `BOOLEAN` | `DEFAULT TRUE` | KYC / Phone verification status |
| `is_active` | `BOOLEAN` | `DEFAULT TRUE` | Account active state |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Record creation timestamp |

---

### 2.2 Table: `public.farms`
Stores GPS boundaries, soil classifications, and irrigation systems for monitored farm holdings.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY, DEFAULT gen_random_uuid()` | Unique farm ID |
| `farmer_id` | `UUID` | `FOREIGN KEY (users.id) ON DELETE CASCADE` | Farm owner |
| `farm_name` | `VARCHAR(200)`| `NOT NULL` | Farm holding title |
| `total_land` | `DECIMAL(10,2)`| `NOT NULL, DEFAULT 5.0` | Acreage size |
| `land_unit` | `VARCHAR(20)` | `DEFAULT 'acres'` | Area measurement unit |
| `soil_type` | `VARCHAR(100)`| `DEFAULT 'Black Soil'` | Soil composition (Clay, Sandy, Loamy, Black) |
| `irrigation_type`| `VARCHAR(100)`| `DEFAULT 'Drip Irrigation'` | Drip, Sprinkler, Flood, Solar Drip |
| `water_source`| `VARCHAR(100)`| `DEFAULT 'Borewell & Canal'` | Water supply type |
| `primary_crop`| `VARCHAR(100)`| `DEFAULT 'Tomato'` | Primary cultivated crop |
| `farming_type`| `VARCHAR(50)` | `DEFAULT 'Organic'` | Organic, Traditional, Vedic, Hydroponic |
| `latitude` | `DECIMAL(10,8)`| `DEFAULT 11.0168` | GPS Latitude for telemetry & weather mapping |
| `longitude` | `DECIMAL(11,8)`| `DEFAULT 76.9558` | GPS Longitude for telemetry & weather mapping |
| `is_organic` | `BOOLEAN` | `DEFAULT TRUE` | Chemical-free certification eligibility |

---

### 2.3 Table: `public.products`
Inventory of crops harvested and listed on the direct farmer-to-buyer marketplace.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY, DEFAULT gen_random_uuid()` | Unique product SKU |
| `farmer_id` | `UUID` | `FOREIGN KEY (users.id) ON DELETE CASCADE` | Seller |
| `farm_id` | `UUID` | `FOREIGN KEY (farms.id) ON DELETE SET NULL` | Origin farm |
| `name` | `VARCHAR(200)`| `NOT NULL` | Produce name (e.g., Organic Ponni Rice) |
| `category` | `VARCHAR(50)` | `CHECK (vegetables, grains, fruits, spices, seeds)` | Product taxonomy |
| `variety` | `VARCHAR(100)`| `NULLABLE` | Botanical or market cultivar |
| `description` | `TEXT` | `NULLABLE` | Quality notes, harvest details |
| `price` | `DECIMAL(10,2)`| `NOT NULL` | Unit price in INR (₹) |
| `unit` | `VARCHAR(30)` | `DEFAULT 'kg'` | kg, dozen, quintal, pack |
| `quantity` | `DECIMAL(10,2)`| `NOT NULL` | Available stock in units |
| `quality_grade`| `VARCHAR(10)` | `DEFAULT 'A+'` | A+, A, B grade assigned by AI / lab |
| `is_certified` | `BOOLEAN` | `DEFAULT TRUE` | Digital certificate issued |
| `certificate_id`| `VARCHAR(50)` | `NULLABLE` | Associated certificate code |
| `harvest_date`| `DATE` | `DEFAULT CURRENT_DATE` | Date of crop reaping |
| `is_organic` | `BOOLEAN` | `DEFAULT TRUE` | Certified organic flag |
| `is_available` | `BOOLEAN` | `DEFAULT TRUE` | In-stock display status |

---

### 2.4 Table: `public.ai_scans`
Detailed crop health diagnostics generated by the YOLOv8-based neural vision system.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY, DEFAULT gen_random_uuid()` | Diagnostic run ID |
| `farmer_id` | `UUID` | `FOREIGN KEY (users.id) ON DELETE CASCADE` | Farmer requesting diagnosis |
| `crop_name` | `VARCHAR(100)`| `DEFAULT 'Tomato'` | Scanned crop family |
| `image_url` | `TEXT` | `NULLABLE` | Leaf image reference |
| `disease_name`| `VARCHAR(150)`| `NOT NULL` | Identified condition or 'Healthy Crop' |
| `pathogen` | `VARCHAR(100)`| `DEFAULT 'Fungal'` | Pathogen category (Fungal, Viral, Bacterial, Pest) |
| `confidence` | `DECIMAL(5,2)`| `NOT NULL` | Neural model confidence score (e.g. 96.4%) |
| `health_score`| `DECIMAL(5,2)`| `NOT NULL` | Overall plant vitality index (0-100%) |
| `severity` | `VARCHAR(30)` | `CHECK (healthy, low, medium, high, critical)` | Pathological severity |
| `affected_area`| `VARCHAR(50)` | `DEFAULT '5-15%'` | Percentage of leaf surface diseased |
| `medicine` | `TEXT` | `NULLABLE` | Recommended biological or chemical fungicide |
| `fertilizer` | `TEXT` | `NULLABLE` | Corrective nutritional amendments (NPK) |
| `water_req` | `TEXT` | `NULLABLE` | Irrigation management recommendations |
| `yield_loss` | `VARCHAR(50)` | `DEFAULT '5-10%'` | Projected crop loss if untreated |
| `recovery_time`| `VARCHAR(100)`| `DEFAULT '7-14 days'` | Expected recovery timeline with treatment |

---

### 2.5 Table: `public.certificates`
Tamper-proof quality certifications verified with SHA-256 cryptographic hashes and scannable QR codes.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY, DEFAULT gen_random_uuid()` | Unique certificate ID |
| `cert_id` | `VARCHAR(50)` | `UNIQUE, NOT NULL` | Public identifier (e.g. `CERT-TN-2025-8842`) |
| `farmer_id` | `UUID` | `FOREIGN KEY (users.id) ON DELETE CASCADE` | Certified producer |
| `crop_name` | `VARCHAR(100)`| `NOT NULL` | Produce certified |
| `quality_grade`| `VARCHAR(10)` | `DEFAULT 'A+'` | Official grade rating |
| `health_score`| `DECIMAL(5,2)`| `DEFAULT 95.0` | Vitality and purity index |
| `expert_name` | `VARCHAR(150)`| `DEFAULT 'Dr. Suresh Patel'` | Signing Agronomist / Officer |
| `blockchain_id`| `VARCHAR(128)`| `UNIQUE, NOT NULL` | 64-char SHA-256 cryptographic hash |
| `status` | `VARCHAR(30)` | `CHECK (pending, certified, rejected)` | Official validation status |
| `issued_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Date of issuance |
| `expires_at` | `TIMESTAMPTZ` | `DEFAULT (NOW() + 90 DAYS)` | Certificate expiry |

---

### 2.6 Table: `public.orders`
End-to-end commerce transactions between buyers and farmers with delivery tracking.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY, DEFAULT gen_random_uuid()` | Order record ID |
| `order_id` | `VARCHAR(50)` | `UNIQUE, NOT NULL` | Tracking code (e.g. `ORD-2025071001`) |
| `buyer_id` | `UUID` | `FOREIGN KEY (users.id)` | Purchasing buyer |
| `farmer_id` | `UUID` | `FOREIGN KEY (users.id)` | Supplying farmer |
| `product_name`| `VARCHAR(200)`| `NOT NULL` | Description of purchased batch |
| `quantity` | `DECIMAL(10,2)`| `NOT NULL` | Order volume |
| `unit_price` | `DECIMAL(10,2)`| `NOT NULL` | Base price per unit |
| `total_amount`| `DECIMAL(12,2)`| `NOT NULL` | Total inclusive of GST & delivery |
| `delivery_type`| `VARCHAR(50)` | `DEFAULT 'Cold Chain Express'` | Logistics classification |
| `payment_status`| `VARCHAR(30)`| `CHECK (pending, paid, failed, refunded)` | Razorpay / UPI status |
| `order_status` | `VARCHAR(50)` | `CHECK (placed, confirmed, in_transit, delivered)` | Fulfillment state |

---

### 2.7 Table: `public.iot_readings`
High-frequency sensor telemetry stream for real-time monitoring and irrigation automation.

| Column | Type | Description |
|---|---|---|
| `id` | `UUID` | Reading telemetry identifier |
| `farm_id` | `UUID` | Monitored farm parcel |
| `sensor_type` | `VARCHAR(50)` | `soil_moisture`, `temperature`, `humidity`, `soil_ph`, `npk_nitrogen`, `light_lux` |
| `value` | `DECIMAL(10,2)` | Numeric sensor measurement |
| `unit` | `VARCHAR(20)` | Engineering unit (`%`, `°C`, `pH`, `mg/kg`, `lux`) |
| `status` | `VARCHAR(30)` | `optimal`, `normal`, `warning`, `critical` |
| `created_at` | `TIMESTAMPTZ` | Reading timestamp |

---

## 3. Data Recovery & Restored Records

All historical project data has been retained and unified across both database files (`database/schema.sql`, `database/seed_data.sql`) and the client storage engine (`js/db-manager.js`):

### Recovered User Accounts
1. **Naidu** (`naidusanjay070@gmail.com`) — Role: Farmer, State: Andhra Pradesh (Nellore).
2. **NAIDU SANJAY KSHATRIYA** (`pesikamkalyan44@gmail.com`) — Role: Farmer, State: Andhra Pradesh (Tirupati).
3. **Ramu Kumar** (`ramu@farmer.com`) — Role: Farmer, State: Tamil Nadu (Coimbatore).
4. **Priya Krishnaswamy** (`priya@buyer.com`) — Role: Buyer, Company: FreshMart Organics Bengaluru.
5. **Dr. Suresh Patel** (`expert@agri.com`) — Role: Agricultural Expert, IARI Accredited.
6. **Admin User** (`admin@agrismarthub.com`) — Role: System Administrator.

### Recovered Produce Listings
- Organic Ponni Rice (500 kg @ ₹68/kg)
- Fresh Red Tomatoes (1200 kg @ ₹24.50/kg)
- Organic Turmeric Finger (250 kg @ ₹180/kg)
- Royal Basmati Rice (2000 kg @ ₹120/kg)
- Fresh Nashik Red Onions (800 kg @ ₹28/kg)
- Alfonso Mangoes (150 dozen @ ₹450/dozen)
- Kufri Jyoti Potatoes (1200 kg @ ₹35/kg)
- Hybrid Sweet Corn (600 kg @ ₹22/kg)
- Robusta Cavendish Bananas (300 dozen @ ₹40/dozen)
- Ooty Exotic Broccoli (200 kg @ ₹80/kg)
- Tricolor Bell Peppers (150 kg @ ₹60/kg)
- Certified Heirloom Organic Seeds Pack (100 packs @ ₹250/pack)

---

## 4. How to Apply the Schema & Migrations

### In Supabase Dashboard
1. Open your Supabase Dashboard: `https://supabase.com/dashboard/project/mekkljheshjekexwpnso`
2. Navigate to **SQL Editor** in the left sidebar.
3. Paste and run the contents of [`database/schema.sql`](file:///c:/Users/hp%20admin/Downloads/PROJECT-ASH/database/schema.sql).
4. Paste and run the contents of [`database/seed_data.sql`](file:///c:/Users/hp%20admin/Downloads/PROJECT-ASH/database/seed_data.sql).

### Offline / Local Mode
The application automatically seeds and queries all 9 tables using `ASH_DB` inside [`js/db-manager.js`](file:///c:/Users/hp%20admin/Downloads/PROJECT-ASH/js/db-manager.js) when running without a live database connection.
