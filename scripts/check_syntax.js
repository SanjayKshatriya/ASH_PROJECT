const { execSync } = require('child_process');

const jsFiles = [
  'js/indian-i18n.js',
  'js/db-manager.js',
  'js/data.js',
  'js/auth.js',
  'js/ai-detection.js',
  'js/iot.js',
  'js/marketplace.js',
  'js/certificates.js',
  'js/app.js'
];

let allPassed = true;

jsFiles.forEach(file => {
  try {
    execSync(`"${process.execPath}" --check "${file}"`, { stdio: 'pipe' });
    console.log(`[PASS] ${file}`);
  } catch (err) {
    allPassed = false;
    console.error(`[FAIL] ${file}:\n${err.stderr.toString()}`);
  }
});

if (allPassed) {
  console.log('\nAll core JS files passed Node syntax check successfully!');
} else {
  process.exit(1);
}
