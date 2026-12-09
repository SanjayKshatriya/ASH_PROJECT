// ============================================================
// AGRI SMART HUB — In-Memory Verification Test Suite
// Zero-Network Socket Required (Pure in-memory Express testing)
// ============================================================

const path = require('path');
const http = require('http');
const EventEmitter = require('events');

console.log('🌾 Starting AgroSmartHub In-Memory Verification...');

function mockRequest(app, method, url, body = {}, headers = {}) {
  return new Promise((resolve) => {
    const socket = new EventEmitter();
    socket.encrypted = false;
    socket.remoteAddress = '127.0.0.1';
    socket.destroy = () => {};

    const req = new http.IncomingMessage(socket);
    req.method = method.toUpperCase();
    req.url = url;
    req.headers = { 'content-type': 'application/json', ...headers };
    req.body = body;
    req.socket = socket;

    const res = new http.ServerResponse(req);
    let resBody = '';

    const origWrite = res.write.bind(res);
    res.write = function(chunk, encoding, callback) {
      if (chunk) resBody += chunk.toString();
      return true;
    };

    const origEnd = res.end.bind(res);
    res.end = function(chunk, encoding, callback) {
      if (chunk) resBody += chunk.toString();
      try {
        res.body = JSON.parse(resBody);
      } catch (_) {
        res.body = resBody;
      }
      resolve(res);
    };

    app.handle(req, res);
  });
}

async function runTests() {
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      if (process.env.GITHUB_ACTIONS) {
        console.log(`::error::VERIFY_FAIL: ${message}`);
      }
      failed++;
    }
  }

  try {
    const app = require('../backend/server');

    console.log('\n[TEST GROUP 1: API & Health Status]');
    const healthRes = await mockRequest(app, 'GET', '/api/health');
    assert(healthRes.statusCode === 200, `Health check HTTP 200 (Got ${healthRes.statusCode})`);
    assert(healthRes.body && healthRes.body.status === 'OK', `Service status is OK (${healthRes.body?.service})`);

    console.log('\n[TEST GROUP 2: Authentication & Login]');
    // Login with Demo Farmer (Username)
    const loginUserRes = await mockRequest(app, 'POST', '/api/auth/login', { email: 'naidu', password: 'farmer123' });
    assert(loginUserRes.statusCode === 200, `Login with username 'naidu' succeeds (HTTP 200)`);
    assert(loginUserRes.body && loginUserRes.body.success === true, `Login returns success: true`);
    assert(!!loginUserRes.body?.token, `Login returns valid JWT token`);
    assert(loginUserRes.body?.user?.role === 'farmer', `User role is farmer`);
    const farmerToken = loginUserRes.body?.token;
    const farmerId = loginUserRes.body?.user?.id;

    // Login with Demo Admin
    const loginAdminRes = await mockRequest(app, 'POST', '/api/auth/login', { email: 'admin@agrismarthub.com', password: 'admin123' });
    assert(loginAdminRes.statusCode === 200, `Login with email 'admin@agrismarthub.com' succeeds (HTTP 200)`);
    assert(loginAdminRes.body?.user?.role === 'admin', `Admin user role is admin`);
    const adminToken = loginAdminRes.body?.token;

    // Login with Incorrect Password
    const loginFailRes = await mockRequest(app, 'POST', '/api/auth/login', { email: 'naidu', password: 'wrongpassword' });
    assert(loginFailRes.statusCode === 401, `Invalid password rejected with HTTP 401 (Got ${loginFailRes.statusCode})`);
    assert(!loginFailRes.body?.token, `No token issued on invalid password`);

    console.log('\n[TEST GROUP 3: User Registration & Dynamic Login]');
    const testUsername = 'test_farmer_' + Date.now().toString(36);
    const testEmail = `${testUsername}@example.com`;
    const regRes = await mockRequest(app, 'POST', '/api/auth/register', {
      name: 'Kalyan Test Farmer',
      username: testUsername,
      email: testEmail,
      password: 'securePass123',
      mobile: '+91 9440199999',
      state: 'Andhra Pradesh',
      role: 'farmer',
      farmName: 'Kalyan Test Estate'
    });
    assert(regRes.statusCode === 201, `Registration succeeds with HTTP 201 (Got ${regRes.statusCode})`);
    assert(regRes.body && regRes.body.success === true, `Registration returned success: true`);
    assert(regRes.body?.user?.username === testUsername, `Registered username saved correctly: ${testUsername}`);
    assert(!!regRes.body?.token, `Registration automatically issued valid session token`);

    // Test Login with newly registered user by username
    const regLoginUserRes = await mockRequest(app, 'POST', '/api/auth/login', { email: testUsername, password: 'securePass123' });
    assert(regLoginUserRes.statusCode === 200, `New user can log in by username (HTTP 200)`);
    assert(regLoginUserRes.body?.user?.email === testEmail, `User email matches registered email`);

    // Test Login with newly registered user by email
    const regLoginEmailRes = await mockRequest(app, 'POST', '/api/auth/login', { email: testEmail, password: 'securePass123' });
    assert(regLoginEmailRes.statusCode === 200, `New user can log in by email (HTTP 200)`);

    console.log('\n[TEST GROUP 4: Database Security & RBAC / IDOR Protection]');
    // 1. Non-admin blocked from admin stats (RBAC Privilege Escalation protection)
    const adminStatsBlocked = await mockRequest(app, 'GET', '/api/admin/stats', {}, {
      authorization: `Bearer ${farmerToken}`
    });
    assert(adminStatsBlocked.statusCode === 403, `Farmer blocked from /api/admin/stats (HTTP 403 Got ${adminStatsBlocked.statusCode})`);

    // 2. Admin allowed into admin stats
    const adminStatsAllowed = await mockRequest(app, 'GET', '/api/admin/stats', {}, {
      authorization: `Bearer ${adminToken}`
    });
    assert(adminStatsAllowed.statusCode === 200, `Admin allowed into /api/admin/stats (HTTP 200)`);

    // 3. IDOR Protection: Farmer cannot modify someone else's profile
    const idorRes = await mockRequest(app, 'PUT', '/api/farmers/another-farmer-id-1234', { name: 'Hacked Farmer Name' }, {
      authorization: `Bearer ${farmerToken}`
    });
    assert(idorRes.statusCode === 403, `IDOR prevented on /api/farmers/:id (HTTP 403 Got ${idorRes.statusCode})`);

    // 4. PostgREST Filter Injection Protection
    const injOrderRes = await mockRequest(app, 'GET', '/api/orders/invalid%20id%20injection!@#$', {}, {
      authorization: `Bearer ${farmerToken}`
    });
    assert(injOrderRes.statusCode === 400, `Invalid order ID format rejected with HTTP 400 (Got ${injOrderRes.statusCode})`);

    const injCertRes = await mockRequest(app, 'GET', '/api/certificates/invalid%20id%20injection!@#$');
    assert(injCertRes.statusCode === 400, `Invalid cert ID format rejected with HTTP 400 (Got ${injCertRes.statusCode})`);

    console.log('\n[TEST GROUP 5: Graph & Chart Functions Verification]');
    const fs = require('fs');
    const chartsJsContent = fs.readFileSync(path.join(__dirname, '../js/charts.js'), 'utf8');
    assert(chartsJsContent.includes('safeDestroyChart'), `charts.js exports safeDestroyChart lifecycle manager`);
    assert(chartsJsContent.includes('renderRevenueChart'), `charts.js provides renderRevenueChart`);
    assert(chartsJsContent.includes('renderHealthTrendChart'), `charts.js provides renderHealthTrendChart`);
    assert(chartsJsContent.includes('renderMonthlyChart'), `charts.js provides renderMonthlyChart`);
    assert(chartsJsContent.includes('renderCropPieChart'), `charts.js provides renderCropPieChart`);
    assert(chartsJsContent.includes('renderPriceTrendChart'), `charts.js provides renderPriceTrendChart with APMC data`);
    assert(chartsJsContent.includes('renderDemandChart'), `charts.js provides renderDemandChart with e-NAM 7-day forecast`);
    assert(chartsJsContent.includes('renderAdminCharts'), `charts.js provides renderAdminCharts`);
    assert(chartsJsContent.includes('renderAnalyticsCharts'), `charts.js provides renderAnalyticsCharts`);
    assert(chartsJsContent.includes('renderIoTCharts'), `charts.js provides renderIoTCharts`);
    assert(chartsJsContent.includes('ensureCanvasContainer'), `charts.js wraps chart canvases in fixed-height containers`);
    assert(!chartsJsContent.includes('suggestedMin: 50'), `demandChart bar graph starts at 0 instead of 50`);

    const appHtmlForCharts = fs.readFileSync(path.join(__dirname, '../app.html'), 'utf8');
    const supplyJsForCharts = fs.readFileSync(path.join(__dirname, '../js/supply-chain.js'), 'utf8');
    const dashboardCssContent = fs.readFileSync(path.join(__dirname, '../css/dashboard.css'), 'utf8');
    assert(!appHtmlForCharts.includes('function renderDemandChart'), `app.html does NOT shadow renderDemandChart from charts.js`);
    assert(!appHtmlForCharts.includes('function renderMonthlyChart'), `app.html does NOT shadow renderMonthlyChart from charts.js`);
    assert(!appHtmlForCharts.includes('function renderAnalyticsCharts'), `app.html does NOT shadow renderAnalyticsCharts from charts.js`);
    assert(!appHtmlForCharts.includes('function makeChart'), `app.html does NOT shadow makeChart from charts.js`);
    assert(!supplyJsForCharts.includes('function renderDemandChart'), `supply-chain.js does NOT duplicate renderDemandChart`);
    assert(!supplyJsForCharts.includes('function renderMonthlyChart'), `supply-chain.js does NOT duplicate renderMonthlyChart`);
    assert(dashboardCssContent.includes('.chart-canvas-wrap'), `dashboard.css defines .chart-canvas-wrap bounded height`);

    console.log('\n[TEST GROUP 6: Role Registration & Default Account Removal Verification]');
    // 1. Buyer Registration
    const testBuyerUsername = 'test_buyer_' + Date.now().toString(36);
    const testBuyerEmail = `${testBuyerUsername}@buyer.com`;
    const regBuyerRes = await mockRequest(app, 'POST', '/api/auth/register', {
      name: 'Priya Buyer Corp',
      username: testBuyerUsername,
      email: testBuyerEmail,
      password: 'buyerPass123',
      mobile: '+91 9988776655',
      state: 'Maharashtra',
      district: 'Mumbai',
      role: 'buyer',
      companyName: 'Vashi APMC Wholesale Corp'
    });
    assert(regBuyerRes.statusCode === 201, `Buyer registration succeeds with HTTP 201 (Got ${regBuyerRes.statusCode})`);
    assert(regBuyerRes.body?.user?.role === 'buyer', `Registered role is correctly set to 'buyer'`);
    assert(regBuyerRes.body?.user?.companyName === 'Vashi APMC Wholesale Corp', `Buyer company name saved correctly`);

    // 2. Buyer Login
    const loginBuyerRes = await mockRequest(app, 'POST', '/api/auth/login', {
      email: testBuyerUsername,
      password: 'buyerPass123'
    });
    assert(loginBuyerRes.statusCode === 200, `Registered buyer can log in (HTTP 200)`);
    assert(loginBuyerRes.body?.user?.role === 'buyer', `Logged in user role is 'buyer'`);

    // 3. Unregistered user rejection (No default account fallback)
    const unregRes = await mockRequest(app, 'POST', '/api/auth/login', {
      email: 'non_existent_user_' + Date.now().toString(36),
      password: 'anyPassword123'
    });
    assert(unregRes.statusCode === 401 || unregRes.statusCode === 404, `Unregistered user rejected without fallback (Got ${unregRes.statusCode})`);

    // 4. Client Files Auth Hardening Verification
    const authJsContent = fs.readFileSync(path.join(__dirname, '../js/auth.js'), 'utf8');
    const appJsContent = fs.readFileSync(path.join(__dirname, '../js/app.js'), 'utf8');
    const appHtmlContent = fs.readFileSync(path.join(__dirname, '../app.html'), 'utf8');
    const indexHtmlContent = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');

    assert(!authJsContent.includes("setTimeout(() => loginSuccess(googleDemoUser)"), `Google auth does NOT fake auto-login as Sanjay`);
    assert(!appJsContent.includes("currentUser = (ashData.users && (ashData.users.sanjay"), `bootApp does NOT auto-login to default Sanjay`);
    assert(!appHtmlContent.includes("user = users.sanjay || users.farmer;"), `app.html does NOT fall back to Sanjay on empty input`);
    assert(!indexHtmlContent.includes("user = users.sanjay || users.farmer;"), `index.html does NOT fall back to Sanjay on empty input`);
    assert(authJsContent.includes("window.switchAuthMode = switchAuthMode;"), `switchAuthMode is globally exported`);
    assert(authJsContent.includes("window.selectRegRole = selectRegRole;"), `selectRegRole is globally exported`);
    assert(authJsContent.includes("window.handleRegisterAccount = handleRegisterAccount;"), `handleRegisterAccount is globally exported`);

    console.log('\n[TEST GROUP 7: Google Authentication Verification]');
    const supabaseClientJsContent = fs.readFileSync(path.join(__dirname, '../js/supabase-client.js'), 'utf8');

    assert(authJsContent.includes("ensureGoogleAuthModal"), `auth.js includes ensureGoogleAuthModal`);
    assert(authJsContent.includes("openGoogleAuthModal"), `auth.js includes openGoogleAuthModal`);
    assert(authJsContent.includes("completeGoogleSignIn"), `auth.js includes completeGoogleSignIn`);
    assert(authJsContent.includes("setGoogleRole"), `auth.js includes setGoogleRole`);
    assert(authJsContent.includes("ash_google_accounts"), `auth.js supports saved Google accounts persistence (ash_google_accounts)`);
    assert(authJsContent.includes("checkSupabaseGoogleProviderEnabled"), `auth.js verifies Supabase Google provider status before redirecting`);
    assert(authJsContent.includes("window.openGoogleAuthModal = openGoogleAuthModal;"), `openGoogleAuthModal is globally exported`);
    assert(authJsContent.includes("window.completeGoogleSignIn = completeGoogleSignIn;"), `completeGoogleSignIn is globally exported`);
    assert(appJsContent.includes("isOAuthRedirect"), `app.js detects OAuth redirects in initAppSession`);
    assert(supabaseClientJsContent.includes("ash_google_accounts"), `supabase-client.js updates ash_google_accounts`);
    assert(supabaseClientJsContent.includes("loginSuccess(formattedUser)"), `supabase-client.js triggers loginSuccess on SIGNED_IN`);
    assert(!indexHtmlContent.includes("function handleGoogleLogin"), `index.html does NOT shadow handleGoogleLogin from js/auth.js`);
    assert(indexHtmlContent.includes('onclick="handleGoogleLogin'), `index.html triggers handleGoogleLogin directly`);
    assert((appHtmlContent.match(/src="js\/auth\.js"/g) || []).length === 1, `app.html loads js/auth.js exactly once without duplicates`);
    assert(!appHtmlContent.includes("let toastContainer"), `app.html does NOT redeclare toastContainer`);

    // Verify Google User sync via Express /api/auth/google-sync
    const testGoogleEmail = 'google_farmer_' + Date.now().toString(36) + '@gmail.com';
    const testGoogleUsername = testGoogleEmail.split('@')[0];
    const googleSyncRes = await mockRequest(app, 'POST', '/api/auth/google-sync', {
      id: '11111111-2222-4333-8444-555555555555',
      name: 'Ramesh Google Farmer',
      username: testGoogleUsername,
      email: testGoogleEmail,
      role: 'buyer',
      mobile: '+91 9440199999',
      state: 'Andhra Pradesh',
      district: 'Tirupati',
      companyName: 'Ramesh Agro Exports'
    });
    assert(googleSyncRes.statusCode === 200, `Google sync endpoint succeeds with HTTP 200 (Got ${googleSyncRes.statusCode})`);
    assert(googleSyncRes.body?.success === true, `Google sync returns success: true`);
    assert(googleSyncRes.body?.user?.email === testGoogleEmail, `Google user email synced: ${testGoogleEmail}`);
    assert(googleSyncRes.body?.user?.role === 'buyer', `Google user role preserved: buyer`);
    assert(!!googleSyncRes.body?.token, `Google sync endpoint issued valid JWT session token`);

    const badGoogleSyncRes = await mockRequest(app, 'POST', '/api/auth/google-sync', { name: 'Missing Email' });
    assert(badGoogleSyncRes.statusCode === 400, `Google sync rejects missing/invalid email with HTTP 400 (Got ${badGoogleSyncRes.statusCode})`);

    console.log('\n[TEST GROUP 8: Real Map Tiles Verification (No API Key Required)]');
    const liveFeaturesContent = fs.readFileSync(path.join(__dirname, '../js/live-features.js'), 'utf8');
    const mobileBundleContent = fs.readFileSync(path.join(__dirname, '../AgroSmartHub_Mobile_App.html'), 'utf8');

    assert(!liveFeaturesContent.includes('basemaps.cartocdn.com'), `live-features.js no longer uses CartoDB API-key-gated tiles`);
    assert(!liveFeaturesContent.includes('tile.openstreetmap.org'), `live-features.js no longer uses Referer-blocked tile.openstreetmap.org`);
    assert(!mobileBundleContent.includes('basemaps.cartocdn.com'), `AgroSmartHub_Mobile_App.html no longer uses CartoDB API-key-gated tiles`);
    assert(!mobileBundleContent.includes('tile.openstreetmap.org'), `AgroSmartHub_Mobile_App.html no longer uses Referer-blocked tile.openstreetmap.org`);
    assert(liveFeaturesContent.includes('server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map'), `live-features.js uses keyless Esri World Street Map tiles`);
    assert(liveFeaturesContent.includes('server.arcgisonline.com/ArcGIS/rest/services/World_Imagery'), `live-features.js includes keyless Esri Satellite imagery`);
    assert(liveFeaturesContent.includes('ash-map-style-bar'), `live-features.js provides Dark / Street / Satellite switcher`);
    assert(liveFeaturesContent.includes('renderOfflineIndiaMap'), `live-features.js preserves offline SVG fallback on tileerror`);
    assert(liveFeaturesContent.includes('Solapur-Pune Expressway'), `live-features.js renders active Supply Chain consignment route`);

    console.log('\n[TEST GROUP 9: Render Cloud & Mobile App Delivery Verification]');
    const renderYamlContent = fs.readFileSync(path.join(__dirname, '../render.yaml'), 'utf8');
    const rootPkgJson = JSON.parse(fs.readFileSync(path.join(__dirname, '../package.json'), 'utf8'));
    const navGraphContent = fs.readFileSync(path.join(__dirname, '../android/app/src/main/java/com/agrismarthub/app/ui/navigation/NavGraph.kt'), 'utf8');
    const gradleContent = fs.readFileSync(path.join(__dirname, '../android/app/build.gradle.kts'), 'utf8');
    const workflowContent = fs.readFileSync(path.join(__dirname, '../.github/workflows/android-build.yml'), 'utf8');

    assert(renderYamlContent.includes('healthCheckPath: /api/health'), `render.yaml configures /api/health check`);
    assert(renderYamlContent.includes('node scripts/build_bundle.js'), `render.yaml builds mobile bundle on deploy`);
    assert(rootPkgJson.scripts && rootPkgJson.scripts.start && rootPkgJson.scripts.build, `root package.json defines start and build scripts for Render`);
    assert(supabaseClientJsContent.includes('resolveAshBackendUrl'), `supabase-client.js exposes resolveAshBackendUrl helper`);
    assert(supabaseClientJsContent.includes('https://agrismarthub.onrender.com'), `supabase-client.js targets Render cloud URL`);
    assert(authJsContent.includes('resolveAshBackendUrl'), `auth.js uses resolveAshBackendUrl without hardcoding :5000 on HTTPS`);
    assert(appHtmlContent.includes('resolveAshBackendUrl'), `app.html uses resolveAshBackendUrl for Render/mobile`);
    assert(mobileBundleContent.includes('https://agrismarthub.onrender.com'), `AgroSmartHub_Mobile_App.html includes Render cloud backend URL`);
    assert(navGraphContent.includes('https://agrismarthub.onrender.com/app.html'), `Android NavGraph.kt connects WebView to Render`);
    assert(gradleContent.includes('https://agrismarthub.onrender.com/api/'), `Android build.gradle.kts targets Render API`);
    assert(workflowContent.includes('node scripts/build_bundle.js'), `GitHub Actions workflow rebuilds mobile assets before APK`);

    const appConfigRes = await mockRequest(app, 'GET', '/api/app-config', {}, { host: 'agrismarthub.onrender.com' });
    assert(appConfigRes.statusCode === 200, `/api/app-config returns HTTP 200 (Got ${appConfigRes.statusCode})`);
    assert(appConfigRes.body?.offlineBundleAvailable === true, `/api/app-config reports offline bundle available`);
    assert(appConfigRes.body?.webAppUrl?.includes('/app.html'), `/api/app-config provides webAppUrl (${appConfigRes.body?.webAppUrl})`);

    const mobilePortalRes = await mockRequest(app, 'GET', '/mobile', {}, { host: 'agrismarthub.onrender.com' });
    assert(mobilePortalRes.statusCode === 200, `/mobile portal returns HTTP 200 (Got ${mobilePortalRes.statusCode})`);
    assert(typeof mobilePortalRes.body === 'string' && mobilePortalRes.body.includes('/AgroSmartHub_Mobile_App.html'), `/mobile portal includes offline mobile app download link`);

    console.log(`\n==============================================`);
    console.log(`TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
    console.log(`==============================================`);

    process.exit(failed > 0 ? 1 : 0);

  } catch (err) {
    console.error('Test suite error:', err);
    if (process.env.GITHUB_ACTIONS) {
      console.log(`::error::VERIFY_ERR: ${err && err.message ? err.message : String(err)}`);
    }
    process.exit(1);
  }
}

runTests();
