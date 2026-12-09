// ============================================================
// AGRI SMART HUB — Express Backend Server
// ============================================================

require('dotenv').config({ path: require('path').resolve(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
const os = require('os');

const app = express();
app.set('trust proxy', 1); // Trust Render / reverse-proxy headers for rate limiting & HTTPS detection
const PORT = process.env.PORT || 5000;

// ─── SECURITY MIDDLEWARE ───────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: '*',
  credentials: false,
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization']
}));
app.options('*', cors()); // Allow preflight requests

// Rate Limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200, message: { error: 'Too many requests' } });
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: process.env.NODE_ENV === 'production' ? 30 : 100, message: { error: 'Too many auth attempts' } });
app.use('/api/', limiter);
app.use('/api/auth/', authLimiter);

// ─── CORE MIDDLEWARE ───────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(compression());
app.use(morgan('combined'));

// Serve static frontend
app.use(express.static(path.join(__dirname, '..')));

// ─── API ROUTES ────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/farmers', require('./routes/farmer.routes'));
app.use('/api/products', require('./routes/product.routes'));
app.use('/api/orders', require('./routes/order.routes'));
app.use('/api/certificates', require('./routes/certificate.routes'));
app.use('/api/ai', require('./routes/ai.routes'));

// Stub routes
const { iotRouter, adminRouter, paymentRouter, communityRouter } = require('./routes/_stubs');
app.use('/api/iot', iotRouter);
app.use('/api/admin', adminRouter);
app.use('/api/payments', paymentRouter);
app.use('/api/community', communityRouter);

// ─── HEALTH CHECK ─────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'AGRI SMART HUB API',
    version: '3.0.0',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// ─── SUPABASE CONFIG STATUS (public, no secrets) ──────────
app.get('/api/supabase-config', (req, res) => {
  const url = process.env.SUPABASE_URL || '';
  const anonKey = process.env.SUPABASE_ANON_KEY || '';
  const isValidKey = (k) => typeof k === 'string' && k.startsWith('eyJ');
  res.json({
    url: url || null,
    anonKeyValid: isValidKey(anonKey),
    serviceKeyValid: isValidKey(process.env.SUPABASE_SERVICE_ROLE_KEY),
    configured: !!url && isValidKey(anonKey)
  });
});

// ─── MOBILE & RENDER APP CONFIG ──────────────────────────
const ROOT_DIR = path.resolve(__dirname, '..');
const APK_PATH = path.join(ROOT_DIR, 'android', 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');
const BUNDLE_PATH = path.join(ROOT_DIR, 'AgroSmartHub_Mobile_App.html');

function getLanIp() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

app.get('/api/app-config', (req, res) => {
  const publicUrl = process.env.RENDER_EXTERNAL_URL || `${req.protocol}://${req.get('host')}`;
  const hasApk = fs.existsSync(APK_PATH);
  const hasBundle = fs.existsSync(BUNDLE_PATH);
  res.json({
    appName: 'AGRI SMART HUB',
    version: '3.0.0',
    environment: process.env.NODE_ENV || 'development',
    isRender: !!process.env.RENDER || !!process.env.RENDER_EXTERNAL_URL,
    publicUrl,
    apiUrl: `${publicUrl}/api`,
    webAppUrl: `${publicUrl}/app.html`,
    pwaManifestUrl: `${publicUrl}/manifest.json`,
    mobilePortalUrl: `${publicUrl}/mobile`,
    offlineBundleAvailable: hasBundle,
    offlineBundleUrl: hasBundle ? `${publicUrl}/AgroSmartHub_Mobile_App.html` : null,
    apkAvailable: hasApk,
    apkUrl: hasApk ? `${publicUrl}/AgroSmartHub.apk` : null,
    apkSizeBytes: hasApk ? fs.statSync(APK_PATH).size : 0
  });
});

app.get('/AgroSmartHub.apk', (req, res) => {
  if (!fs.existsSync(APK_PATH)) {
    return res.status(404).json({
      error: 'Compiled APK not present on server. Use /mobile to install the PWA or download AgroSmartHub_Mobile_App.html, or download the APK from GitHub Actions.'
    });
  }
  res.setHeader('Content-Type', 'application/vnd.android.package-archive');
  res.setHeader('Content-Disposition', 'attachment; filename="AgroSmartHub.apk"');
  return res.sendFile(APK_PATH);
});

app.get(['/mobile', '/download'], (req, res) => {
  const publicUrl = process.env.RENDER_EXTERNAL_URL || `${req.protocol}://${req.get('host')}`;
  const hasApk = fs.existsSync(APK_PATH);
  const hasBundle = fs.existsSync(BUNDLE_PATH);
  const apkSizeMb = hasApk ? (fs.statSync(APK_PATH).size / (1024 * 1024)).toFixed(2) : null;
  const bundleSizeKb = hasBundle ? Math.round(fs.statSync(BUNDLE_PATH).size / 1024) : null;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AGRI SMART HUB — Mobile App Download &amp; Render Portal</title>
  <link rel="manifest" href="/manifest.json">
  <meta name="theme-color" content="#059669">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, -apple-system, sans-serif; background: #0b1120; color: #f8fafc; min-height: 100vh; padding: 24px 16px; display: flex; justify-content: center; align-items: center; }
    .card { width: 100%; max-width: 520px; background: #111827; border: 1px solid #1f2937; border-radius: 18px; padding: 28px 22px; box-shadow: 0 20px 50px rgba(0,0,0,0.45); }
    .badge { display: inline-block; font-size: 12px; font-weight: 700; color: #34d399; background: rgba(16,185,129,0.14); border: 1px solid rgba(16,185,129,0.35); border-radius: 999px; padding: 4px 12px; margin-bottom: 12px; }
    h1 { font-size: 24px; margin-bottom: 8px; }
    p.sub { color: #94a3b8; font-size: 14px; line-height: 1.5; margin-bottom: 20px; }
    .btn { display: block; width: 100%; text-align: center; text-decoration: none; font-weight: 700; padding: 14px 16px; border-radius: 12px; margin-bottom: 12px; font-size: 15px; border: none; cursor: pointer; }
    .btn-primary { background: linear-gradient(135deg, #10b981, #059669); color: #fff; }
    .btn-secondary { background: #1e293b; color: #e2e8f0; border: 1px solid #334155; }
    .btn-apk { background: linear-gradient(135deg, #2563eb, #1d4ed8); color: #fff; }
    .box { background: #0f172a; border: 1px solid #1e293b; border-radius: 12px; padding: 14px; margin-top: 16px; font-size: 13px; color: #cbd5e1; line-height: 1.6; }
    code { background: #1e293b; padding: 2px 6px; border-radius: 6px; color: #34d399; word-break: break-all; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">Cloud &amp; Mobile Connected</span>
    <h1>AGRI SMART HUB 3.0 Mobile</h1>
    <p class="sub">Install the live Render-connected mobile app on Android or iOS, or download the offline bundle.</p>
    <a class="btn btn-primary" href="/app.html">Open Live App &amp; Install to Home Screen (PWA)</a>
    ${hasApk
      ? `<a class="btn btn-apk" href="/AgroSmartHub.apk" download="AgroSmartHub.apk">Download Android APK (${apkSizeMb} MB)</a>`
      : `<a class="btn btn-secondary" href="https://github.com/SanjayKshatriya/ASH_PROJECT/actions" target="_blank" rel="noopener">Get Android APK from GitHub Actions Build</a>`}
    ${hasBundle
      ? `<a class="btn btn-secondary" href="/AgroSmartHub_Mobile_App.html" download="AgroSmartHub_Mobile_App.html">Download Single-File Mobile App (${bundleSizeKb} KB)</a>`
      : ''}
    <div class="box">
      <strong>Server URL:</strong> <code>${publicUrl}</code><br>
      <strong>Android Install Tip:</strong> Open <code>${publicUrl}/app.html</code> in Chrome, tap <strong>Menu &#8942; &rarr; Install App / Add to Home Screen</strong> to install AGRI SMART HUB like a native app backed by Render.
    </div>
  </div>
</body>
</html>`);
});

// ─── 404 HANDLER ──────────────────────────────────────────
app.use('*', (req, res) => {
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(404).json({ error: 'API endpoint not found' });
  }
  res.sendFile(path.join(__dirname, '..', 'index.html'));
});

// ─── ERROR HANDLER ────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message
  });
});

// ─── START SERVER ─────────────────────────────────────────
app.listen(PORT, '0.0.0.0', async () => {
  const lanIp = getLanIp();
  const publicUrl = process.env.RENDER_EXTERNAL_URL || `http://${lanIp}:${PORT}`;
  console.log(`\n🌾 AGRI SMART HUB Backend v3.0.0`);
  console.log(`🚀 Local PC: http://localhost:${PORT}`);
  console.log(`📡 Mobile Access: ${publicUrl}/mobile`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}\n`);

  // ── Verify Supabase connection on startup ──
  console.log('🔌 Testing Supabase connection...');
  try {
    const { testConnection } = require('./database/supabase');
    const ok = await testConnection();
    if (!ok) {
      console.warn('\n⚠️  Supabase is NOT connected. Login/registration will fail.');
      console.warn('   → Open backend/.env and set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY');
      console.warn('   → Keys must start with eyJ... (get them from Supabase Dashboard → Settings → API)\n');
    }
  } catch (e) {
    console.error('❌ Supabase startup check failed:', e.message);
  }
});

module.exports = app;
