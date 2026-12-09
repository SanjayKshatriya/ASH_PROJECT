# 🌾 AgroSmartHub 3.0 — AI-Powered Smart Agriculture Platform

AgroSmartHub 3.0 is a modern, enterprise-grade, realistic smart agriculture web platform and mobile application. It features a complete relational database specification, offline-first client storage (`ASH_DB`), AI crop disease diagnosis with YOLOv8 neural analysis, IoT smart irrigation telemetry, a farmer marketplace with slide-over cart and UPI checkout, and blockchain-verified quality certificates.

---

## 🗄️ Database Architecture & Specifications

AgroSmartHub 3.0 implements a **Hybrid Dual-Store Architecture**:
1. **Cloud Database (Supabase PostgreSQL 15)**: Hosted on Supabase with Row-Level Security (RLS) policies, foreign keys, triggers, and WebSocket Realtime streaming.
2. **Universal Client Database (`ASH_DB` in `js/db-manager.js`)**: An offline-first local database engine that persists all 9 core tables in browser storage, operates with zero latency, auto-syncs to Supabase when connected, and supports 1-click JSON snapshot backup and restore.
3. **Database Studio**: A built-in dashboard tab (`app.html`) that allows farmers and admins to inspect live table counts, browse and filter records, and export/import database backups.

### 📋 Core Tables

| Table | Description | Primary Key |
|-------|-------------|-------------|
| `users` | User credentials, roles (`farmer`, `buyer`, `expert`, `admin`), Aadhaar, contact details | `id` (UUID) |
| `farms` | Farm profile, acreage, soil classification, irrigation type, GPS coordinates | `id` (UUID) |
| `products` | Produce catalog, variety, quality grade, quantity, pricing, organic status | `id` (UUID) |
| `ai_scans` | Neural crop disease diagnoses, pathogen names, confidence %, treatment plans | `id` (UUID) |
| `certificates` | Tamper-proof blockchain quality certificates, SHA-256 hashes, QR codes | `id` (UUID) |
| `orders` | Direct trade marketplace orders, cold-chain logistics, UPI/Razorpay payment tracking | `id` (UUID) |
| `iot_readings` | Real-time sensor metrics (soil moisture, temperature, humidity, pH, NPK, solar) | `id` (UUID) |
| `market_prices` | Live APMC Mandi rates across Indian commodity markets with price forecasting | `id` (UUID) |
| `community_posts` | Peer-to-peer farmer discussions, agronomy Q&A, expert advisory threads | `id` (UUID) |

> Full DDL schema and documentation:
> - [`database/schema.sql`](database/schema.sql) — PostgreSQL 15 DDL with RLS & indexes
> - [`database/seed_data.sql`](database/seed_data.sql) — Canonical SQL seed file
> - [`docs/DATABASE_SPECIFICATION.md`](docs/DATABASE_SPECIFICATION.md) — Comprehensive architecture specification

---

## ♻️ Recovered Accounts & Historical Data

All historical accounts, farms, and produce listings have been recovered and unified:

### Recovered User Accounts
| Name | Email | Role | Farm / Location | Password |
|------|-------|------|-----------------|----------|
| **Naidu** | `naidusanjay070@gmail.com` | Farmer | Naidu Smart Agri Farm, Nellore, AP | `farmer123` |
| **NAIDU SANJAY KSHATRIYA** | `pesikamkalyan44@gmail.com` | Farmer | Kshatriya Precision Agro, Tirupati, AP | `farmer123` |
| **Ramu Kumar** | `ramu@farmer.com` | Farmer | Ramu's Green Agro Farm, Coimbatore, TN | `farmer123` |
| **Priya Krishnaswamy** | `priya@buyer.com` | Buyer | FreshMart Organics, Bengaluru, KA | `buyer123` |
| **Dr. Suresh Patel** | `expert@agri.com` | Expert | IARI Accredited Agronomist, Anand, GJ | `expert123` |
| **Admin User** | `admin@agrismarthub.com` | Admin | Central System Administration, New Delhi | `admin123` |

### Recovered Produce Listings
- 🌾 **Organic Ponni Rice** (500 kg @ ₹68/kg, Grade A+)
- 🍅 **Fresh Red Tomatoes** (1200 kg @ ₹24.50/kg, Grade A)
- 🌿 **Organic Turmeric Finger** (250 kg @ ₹180/kg, Grade A+)
- 🍚 **Royal Basmati Rice Pusa 1121** (2000 kg @ ₹120/kg, Grade A+)
- 🧅 **Fresh Nashik Red Onions** (800 kg @ ₹28/kg, Grade A)
- 🥭 **Alphonso Mangoes** (150 dozen @ ₹450/dozen, Grade A+)
- 🥔 **Kufri Jyoti Potatoes** (1200 kg @ ₹35/kg, Grade A)
- 🌽 **Hybrid Sweet Corn** (600 kg @ ₹22/kg, Grade A)
- 🍌 **Robusta Cavendish Bananas** (300 dozen @ ₹40/dozen, Grade A)
- 🥦 **Ooty Exotic Broccoli** (200 kg @ ₹80/kg, Grade A+)
- 🫑 **Tricolor Bell Peppers** (150 kg @ ₹60/kg, Grade A+)
- 🌱 **Heirloom Organic Seeds Pack** (100 packs @ ₹250/pack, Grade A+)

---

## 🌟 Interactive Features & Upgrades

1. **YOLOv8 AI Crop Disease Clinic**:
   - 8 real high-resolution crop photo samples (Tomato Early Blight, Potato Late Blight, Rice Blast, Wheat Rust, Cotton Leaf Curl, Corn Blight, Healthy Leaf, Apple Scab).
   - Animated laser HUD scanning reticle with bounding boxes.
   - Comprehensive organic and chemical prescriptions, NPK adjustment guidance, and printable medical reports.
2. **IoT Smart Irrigation & Automated Valve Controller**:
   - 10 live environmental dials with real-time fluctuation loop.
   - Interactive motorized drip irrigation pump switch (45 L/min flow rate, water dispensed accumulator, threshold alarms).
3. **Direct Farmer Marketplace**:
   - Live APMC Mandi price ticker banner.
   - Slide-over shopping cart with GST & cold-chain logistics breakdown.
   - Dynamic UPI QR code generator (`QRCode.js`) for instant mobile checkout.
   - Farmer produce listing modal connected to `ASH_DB`.
4. **Blockchain Quality Certificates**:
   - Cryptographic SHA-256 verification hash.
   - Real scannable QR code generator for field verification.
   - Instant certificate lookup by ID.
5. **Standalone Mobile Web App**:
   - Single-file 577 KB bundle (`AgroSmartHub_Mobile_App.html`) with embedded styles, scripts, and offline storage.
   - Runs offline on any mobile browser or WebView.
   - Pre-synced to Android assets (`android/app/src/main/assets/`).

---

## 🚀 Quick Launch Guide

### 1. Web Platform
- **Option A**: Double-click `START.bat`
- **Option B**: Open `index.html` directly in your browser.
- **Option C**: Run via Node server:
  ```bash
  .\node-runtime\node.exe backend/server.js
  # Open http://localhost:5000
  ```

### 2. Standalone Mobile App
- Open `AgroSmartHub_Mobile_App.html` directly in your phone or browser.

### 3. Build Native Android APK
- Run `build_apk.bat` or `build_for_mobile.bat`.

---

## 🧪 Automated E2E Testing

This project uses **Appium + WebdriverIO** to run end-to-end tests on Android (Chrome mobile browser) via GitHub Actions.

### 📊 Live Test Report

> **[View Latest Test Report →](https://YOUR_USERNAME.github.io/YOUR_REPO/reports/latest/execution-report.html)**

Reports are automatically published to GitHub Pages on every push to `main`.

---

## 📁 Project Structure

```
PROJECT-ASH/
├── .github/
│   └── workflows/
│       ├── android-e2e.yml        # Main CI/CD: test → report → deploy
│       └── deploy-reports.yml     # Manual re-deploy workflow
│
├── e2e/                           # Appium test framework
│   ├── package.json
│   ├── wdio.conf.js               # WebdriverIO configuration
│   ├── .gitignore
│   ├── test/
│   │   └── specs/
│   │       ├── 01_landing.spec.js       # Landing page tests
│   │       ├── 02_auth.spec.js          # Authentication tests
│   │       ├── 03_dashboard.spec.js     # Dashboard tests
│   │       ├── 04_ai_detection.spec.js  # AI detection tests
│   │       └── 05_marketplace.spec.js   # Marketplace tests
│   └── scripts/
│       ├── generate-html-report.js    # Rich HTML report generator
│       ├── generate-excel-report.js   # Excel report generator (3 sheets)
│       └── generate-summary.js        # GitHub Actions Job Summary
│
├── Test Results/                  # Generated reports (gitignored in CI)
│   ├── HTML/
│   │   └── execution-report.html
│   ├── Excel/
│   │   └── Automation_Test_Report.xlsx
│   ├── Screenshots/               # Failure screenshots
│   ├── Logs/                      # Appium & backend logs
│   └── Summary/
│       └── summary.md
│
├── backend/                       # Express.js API server
├── css/                           # Vanilla CSS styles
├── js/                            # Frontend JavaScript
└── index.html                     # Main frontend entry point
```

### GitHub Pages Report Structure

```
https://YOUR_USERNAME.github.io/YOUR_REPO/
│
reports/
├── latest/                        # Always latest run
│   ├── execution-report.html
│   ├── summary.md
│   ├── screenshots/
│   └── logs/
└── history/
    ├── build-001/
    ├── build-002/
    └── build-NNN/
```

---

## 🚀 Getting Started

### Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 18.x |
| Java (JDK) | 17 |
| Android Studio | Latest (with SDK) |
| Appium | 2.x |
| Android Emulator | API 33 |

### Local E2E Setup

```bash
# 1. Install e2e dependencies
cd e2e
npm install

# 2. Install Appium globally
npm install -g appium@latest

# 3. Install UiAutomator2 driver
appium driver install uiautomator2

# 4. Start backend
cd ../backend
npm install
npm start   # Runs on http://localhost:5000

# 5. Create & start Android emulator (in Android Studio or via CLI)
avdmanager create avd --name test-avd \
  --abi google_apis/x86_64 \
  --package "system-images;android-33;google_apis;x86_64"

emulator -avd test-avd -no-snapshot &

# 6. Run tests
cd ../e2e
npm test

# 7. Generate reports
npm run report:all
```

### Report Locations After Running

| Report | Path |
|--------|------|
| HTML Report | `Test Results/HTML/execution-report.html` |
| Excel Report | `Test Results/Excel/Automation_Test_Report.xlsx` |
| Summary | `Test Results/Summary/summary.md` |
| Screenshots | `Test Results/Screenshots/` |
| Logs | `Test Results/Logs/` |

---

## ⚙️ GitHub Actions CI/CD

### Workflow: `android-e2e.yml`

**Triggers:** Push to `main`/`master`/`develop`, Pull Requests to `main`, Manual dispatch.

**Steps:**
1. Checkout code
2. Enable KVM acceleration
3. Setup Java 17
4. Setup Android SDK
5. Create & start Android emulator (API 33)
6. Start backend server
7. Install E2E dependencies
8. Install Appium + UiAutomator2 driver
9. Start Appium server
10. Run WebdriverIO tests
11. Generate HTML report
12. Generate Excel report
13. Generate summary + GitHub Actions Job Summary
14. Upload artifacts (retained 30 days)
15. Deploy to GitHub Pages
16. Comment report URL on PR

### Enabling GitHub Pages

1. Push code to GitHub
2. Go to **Settings → Pages**
3. Set Source to **"GitHub Actions"** (or **Deploy from branch: `gh-pages`**)
4. After the first successful workflow run, your report will be live at:
   ```
   https://YOUR_USERNAME.github.io/YOUR_REPO/reports/latest/execution-report.html
   ```

### Optional Secrets

| Secret | Purpose |
|--------|---------|
| `TEST_USER_EMAIL` | Demo login email for successful auth test |
| `TEST_USER_PASSWORD` | Demo login password for successful auth test |

---

## 📊 Test Suites

| Suite | File | Tests | Coverage |
|-------|------|-------|----------|
| Landing Page | `01_landing.spec.js` | 10 | Nav, logo, hero, CTA, performance |
| Authentication | `02_auth.spec.js` | 8 | Login form, validation, error states |
| Dashboard | `03_dashboard.spec.js` | 9 | Sections, responsive, meta tags |
| AI Detection | `04_ai_detection.spec.js` | 8 | File upload, API health, results UI |
| Marketplace | `05_marketplace.spec.js` | 9 | Products, search, filter, journey |
| **Total** | | **44** | |

---

## 🏗 Backend API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | User registration |
| POST | `/api/auth/login` | User login |
| POST | `/api/ai/detect` | Crop disease detection |
| GET | `/api/products` | List products |
| GET | `/api/certificates` | List certificates |

---

## 📄 License

MIT License — AgroSmartHub 3.0 Team
