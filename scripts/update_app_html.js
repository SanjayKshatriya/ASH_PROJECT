const fs = require('fs');
const path = require('path');

const appPath = path.resolve(__dirname, '..', 'app.html');
let html = fs.readFileSync(appPath, 'utf8');

// 1. Update Title and Theme Color
html = html.replace(
  /<title>.*?<\/title>/i,
  '<title>AgroSmartHub India 🇮🇳 (प्रोजेक्ट ASH) — Dashboard</title>'
);

// 2. Add Indian i18n script import in <head>
if (!html.includes('js/indian-i18n.js')) {
  html = html.replace(
    /<script src="js\/supabase-client\.js"><\/script>/i,
    '<script src="js/supabase-client.js"></script>\n  <script src="js/indian-i18n.js"></script>'
  );
  html = html.replace(
    /<script src="js\/data\.js"><\/script>/i,
    '<script src="js/indian-i18n.js"></script>\n  <script src="js/data.js"></script>'
  );
}

// 3. Update loading screen to Black and Reddish
html = html.replace(
  /background:\s*linear-gradient\(135deg,\s*#030a05,\s*#071a0c,\s*#0d2b16\);/i,
  'background: linear-gradient(135deg, #09090b, #120507, #1f070b);'
);
html = html.replace(
  /background:\s*linear-gradient\(135deg,\s*#16a34a,\s*#0d9488\);/g,
  'background: linear-gradient(135deg, #ef4444, #b91c1c);'
);
html = html.replace(
  /box-shadow:\s*0 0 40px rgba\(22,\s*163,\s*74,\s*\.5\);/g,
  'box-shadow: 0 0 40px rgba(239, 68, 68, .5);'
);
html = html.replace(
  /background:\s*linear-gradient\(135deg,\s*#4ade80,\s*#2dd4bf\);/g,
  'background: linear-gradient(135deg, #f87171, #ff3366);'
);
html = html.replace(
  /background:\s*linear-gradient\(90deg,\s*#16a34a,\s*#2dd4bf\);/g,
  'background: linear-gradient(90deg, #ef4444, #ff3366);'
);

// 4. Update Sidebar styling in app.html
html = html.replace(
  /background:\s*rgba\(7,\s*26,\s*12,\s*0\.85\);/g,
  'background: rgba(10, 10, 15, 0.96);'
);
html = html.replace(
  /background:\s*rgba\(7,\s*26,\s*12,\s*\.7\);/g,
  'background: rgba(10, 10, 15, 0.9);'
);

// 5. Replace any remaining green-tinted colors in inline styles
html = html.replaceAll('rgba(34, 197, 94,', 'rgba(239, 68, 68,');
html = html.replaceAll('rgba(34,197,94,', 'rgba(239, 68, 68,');
html = html.replaceAll('rgba(22, 163, 74,', 'rgba(239, 68, 68,');
html = html.replaceAll('rgba(22,163,74,', 'rgba(239, 68, 68,');
html = html.replaceAll('#16a34a', '#ef4444');
html = html.replaceAll('#4ade80', '#f87171');
html = html.replaceAll('#22c55e', '#ef4444');
html = html.replaceAll('#15803d', '#dc2626');
html = html.replaceAll('#166534', '#b91c1c');

// 6. Add Indian Language Switcher & Kisan Hotline to Topbar
const topbarRightSearch = `<div class="topbar-search" onclick="openSearchModal()" id="topbarSearch">`;
const indianTopbarControls = `
        <!-- Indian Language Selector Bar -->
        <div style="display:flex;align-items:center;gap:3px;background:rgba(0,0,0,0.4);border:1px solid rgba(239,68,68,0.25);padding:3px 6px;border-radius:99px" id="topbarLangBar">
          <button class="lang-btn" data-lang="en" onclick="switchLanguage('en')" style="border:none;background:linear-gradient(135deg,#ef4444,#b91c1c);color:#fff;padding:2px 7px;border-radius:99px;font-size:.65rem;font-weight:700;cursor:pointer">EN</button>
          <button class="lang-btn" data-lang="hi" onclick="switchLanguage('hi')" style="border:1px solid rgba(239,68,68,0.2);background:rgba(239,68,68,0.08);color:#f87171;padding:2px 7px;border-radius:99px;font-size:.65rem;font-weight:700;cursor:pointer">हिंदी</button>
          <button class="lang-btn" data-lang="te" onclick="switchLanguage('te')" style="border:1px solid rgba(239,68,68,0.2);background:rgba(239,68,68,0.08);color:#f87171;padding:2px 7px;border-radius:99px;font-size:.65rem;font-weight:700;cursor:pointer">తెలుగు</button>
          <button class="lang-btn" data-lang="ta" onclick="switchLanguage('ta')" style="border:1px solid rgba(239,68,68,0.2);background:rgba(239,68,68,0.08);color:#f87171;padding:2px 7px;border-radius:99px;font-size:.65rem;font-weight:700;cursor:pointer">தமிழ்</button>
          <button class="lang-btn" data-lang="mr" onclick="switchLanguage('mr')" style="border:1px solid rgba(239,68,68,0.2);background:rgba(239,68,68,0.08);color:#f87171;padding:2px 7px;border-radius:99px;font-size:.65rem;font-weight:700;cursor:pointer">मराठी</button>
          <button class="lang-btn" data-lang="kn" onclick="switchLanguage('kn')" style="border:1px solid rgba(239,68,68,0.2);background:rgba(239,68,68,0.08);color:#f87171;padding:2px 7px;border-radius:99px;font-size:.65rem;font-weight:700;cursor:pointer">ಕನ್ನಡ</button>
        </div>

        <!-- Kisan Call Centre Toll-Free Pill -->
        <a href="tel:1551" style="text-decoration:none;display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:99px;background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.3);color:#f87171;font-size:.7rem;font-weight:700">
          <span>📞</span> 1551 (Kisan Helpline)
        </a>
`;

if (!html.includes('id="topbarLangBar"')) {
  html = html.replace(topbarRightSearch, indianTopbarControls + '\n        ' + topbarRightSearch);
}

fs.writeFileSync(appPath, html, 'utf8');
console.log('✅ app.html updated successfully with Black & Reddish theme and Indian controls!');
