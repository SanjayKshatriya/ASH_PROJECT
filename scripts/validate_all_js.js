const fs = require('fs');
const { execSync } = require('child_process');

const jsFiles = [
  'js/live-features.js',
  'js/data.js',
  'js/auth.js',
  'js/app.js',
  'js/indian-i18n.js',
  'js/supabase-client.js',
  'js/supply-chain.js',
  'js/ai-detection.js',
  'js/iot.js',
  'js/marketplace.js',
  'js/certificates.js',
  'js/db-manager.js',
  'backend/server.js',
  'backend/routes/auth.routes.js'
];

let allOk = true;
jsFiles.forEach(file => {
  try {
    execSync(`.\\node-runtime\\node.exe -c "${file}"`, { stdio: 'pipe' });
    console.log(`✅ Syntax OK: ${file}`);
  } catch (e) {
    console.error(`❌ Syntax ERROR in ${file}:`, e.stderr.toString());
    allOk = false;
  }
});

if (allOk) console.log('\n🎉 ALL JAVASCRIPT FILES HAVE VALID SYNTAX!');
