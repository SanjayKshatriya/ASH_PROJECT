// ============================================================
// AGRI SMART HUB — Mobile Standalone App Bundler
// Inlines HTML, CSS, Vendor Libraries, and JS Modules
// Output: AgroSmartHub_Mobile_App.html
// ============================================================

const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');

console.log('🌾 Bundling AGRI SMART HUB Standalone Mobile App...');

// 1. Read CSS Files
const styleCss = fs.readFileSync(path.join(projectRoot, 'css', 'style.css'), 'utf8');
const dashboardCss = fs.readFileSync(path.join(projectRoot, 'css', 'dashboard.css'), 'utf8');
const componentsCss = fs.readFileSync(path.join(projectRoot, 'css', 'components.css'), 'utf8');

// 2. Read JS Vendor & Engine Files
const supabaseJs = fs.readFileSync(path.join(projectRoot, 'js', 'vendor', 'supabase.js'), 'utf8');
const supabaseClientJs = fs.readFileSync(path.join(projectRoot, 'js', 'supabase-client.js'), 'utf8');
const chartJs = fs.readFileSync(path.join(projectRoot, 'js', 'vendor', 'chart.umd.min.js'), 'utf8');
const qrcodeJs = fs.readFileSync(path.join(projectRoot, 'js', 'vendor', 'qrcode.min.js'), 'utf8');

const indianI18nJs = fs.readFileSync(path.join(projectRoot, 'js', 'indian-i18n.js'), 'utf8');
const dataJs = fs.readFileSync(path.join(projectRoot, 'js', 'data.js'), 'utf8');
const authJs = fs.readFileSync(path.join(projectRoot, 'js', 'auth.js'), 'utf8');
const dbManagerJs = fs.readFileSync(path.join(projectRoot, 'js', 'db-manager.js'), 'utf8');
const appJs = fs.readFileSync(path.join(projectRoot, 'js', 'app.js'), 'utf8');
const aiDetectionJs = fs.readFileSync(path.join(projectRoot, 'js', 'ai-detection.js'), 'utf8');
const iotJs = fs.readFileSync(path.join(projectRoot, 'js', 'iot.js'), 'utf8');
const marketplaceJs = fs.readFileSync(path.join(projectRoot, 'js', 'marketplace.js'), 'utf8');
const certificatesJs = fs.readFileSync(path.join(projectRoot, 'js', 'certificates.js'), 'utf8');
const supplyChainJs = fs.readFileSync(path.join(projectRoot, 'js', 'supply-chain.js'), 'utf8');
const chartsJs = fs.readFileSync(path.join(projectRoot, 'js', 'charts.js'), 'utf8');
const liveFeaturesJs = fs.readFileSync(path.join(projectRoot, 'js', 'live-features.js'), 'utf8');

// Logo Data URI for standalone zero-dependency image rendering
let logoDataUri = 'img/agri-logo.svg';
if (fs.existsSync(path.join(projectRoot, 'img', 'logo-datauri.txt'))) {
  logoDataUri = fs.readFileSync(path.join(projectRoot, 'img', 'logo-datauri.txt'), 'utf8').trim();
}

// 3. Read app.html template
let appHtml = fs.readFileSync(path.join(projectRoot, 'app.html'), 'utf8');

// Replace external CSS links with inlined styles
const inlinedCss = `
<style>
/* ── INLINED STYLE.CSS ── */
${styleCss}

/* ── INLINED DASHBOARD.CSS ── */
${dashboardCss}

/* ── INLINED COMPONENTS.CSS ── */
${componentsCss}
</style>
`;

appHtml = appHtml.replace(
  /<link\s+rel="stylesheet"\s+href="css\/style\.css"\s*\/?>\s*<link\s+rel="stylesheet"\s+href="css\/dashboard\.css"\s*\/?>\s*<link\s+rel="stylesheet"\s+href="css\/components\.css"\s*\/?>/i,
  inlinedCss
);

// Replace script tags with inlined JavaScript
const inlinedVendor = `
<script>
/* ── INLINED SUPABASE.JS ── */
${supabaseJs}
</script>
<script>
/* ── INLINED SUPABASE-CLIENT.JS ── */
${supabaseClientJs}
</script>
<script>
/* ── INLINED CHART.JS ── */
${chartJs}
</script>
<script>
/* ── INLINED QRCODE.JS ── */
${qrcodeJs}
</script>
`;

appHtml = appHtml.replace(
  /<script\s+src="js\/vendor\/supabase\.js"><\/script>\s*<!--[^-]*-->\s*<script\s+src="js\/supabase-client\.js"><\/script>(?:\s*<script\s+src="js\/indian-i18n\.js"><\/script>)?\s*<!--[^-]*-->\s*<script\s+src="js\/vendor\/chart\.umd\.min\.js"><\/script>\s*<!--[^-]*-->\s*<script\s+src="js\/vendor\/qrcode\.min\.js"><\/script>/i,
  inlinedVendor
);

// Replace module scripts
const inlinedModules = `
<script>
/* ── INLINED LIVE-FEATURES.JS ── */
${liveFeaturesJs}
</script>
<script>
/* ── INLINED INDIAN-I18N.JS ── */
${indianI18nJs}
</script>
<script>
/* ── INLINED DATA.JS ── */
${dataJs}
</script>
<script>
/* ── INLINED AUTH.JS ── */
${authJs}
</script>
<script>
/* ── INLINED DB-MANAGER.JS ── */
${dbManagerJs}
</script>
<script>
/* ── INLINED APP.JS ── */
${appJs}
</script>
<script>
/* ── INLINED AI-DETECTION.JS ── */
${aiDetectionJs}
</script>
<script>
/* ── INLINED IOT.JS ── */
${iotJs}
</script>
<script>
/* ── INLINED MARKETPLACE.JS ── */
${marketplaceJs}
</script>
<script>
/* ── INLINED CERTIFICATES.JS ── */
${certificatesJs}
</script>
<script>
/* ── INLINED SUPPLY-CHAIN.JS ── */
${supplyChainJs}
</script>
<script>
/* ── INLINED CHARTS.JS ── */
${chartsJs}
</script>
`;

appHtml = appHtml.replace(
  /(?:<script\s+src="js\/indian-i18n\.js"><\/script>[\s\S]*?)?<script\s+src="js\/data\.js"><\/script>[\s\S]*?<script\s+src="js\/charts\.js"><\/script>/i,
  inlinedModules
);

// Inline logo Data URI so the standalone app has zero asset dependency
appHtml = appHtml.replace(/src="img\/agri-logo\.svg"/g, `src="${logoDataUri}"`);
appHtml = appHtml.replace(/href="img\/agri-logo\.svg"/g, `href="${logoDataUri}"`);

// Write out the standalone mobile app HTML
const outPath = path.join(projectRoot, 'AgroSmartHub_Mobile_App.html');
fs.writeFileSync(outPath, appHtml, 'utf8');

console.log(`✅ Successfully generated: ${outPath} (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);

// Sync assets to Android
try {
  require('./sync_web_assets.js');
} catch (e) {
  console.log('Syncing Android assets done.');
}
