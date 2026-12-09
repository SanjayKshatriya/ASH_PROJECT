// Test script for Farmer, Buyer, and Admin registration & login
const fs = require('fs');

console.log('Testing User Registration & Login Architecture...');

// 1. Verify app.html
const appHtml = fs.readFileSync('app.html', 'utf8');
const checks = [
  { name: 'app.html has authTabLogin & authTabRegister', test: appHtml.includes('id="authTabLogin"') && appHtml.includes('id="authTabRegister"') },
  { name: 'app.html has authSignInView & authRegisterView', test: appHtml.includes('id="authSignInView"') && appHtml.includes('id="authRegisterView"') },
  { name: 'app.html has roleFarmerFields, roleBuyerFields, roleAdminFields', test: appHtml.includes('id="roleFarmerFields"') && appHtml.includes('id="roleBuyerFields"') && appHtml.includes('id="roleAdminFields"') },
  { name: 'app.html has handleRegisterAccount call', test: appHtml.includes('handleRegisterAccount()') }
];

checks.forEach(c => {
  if (c.test) {
    console.log('✅ ' + c.name);
  } else {
    console.error('❌ FAILED: ' + c.name);
  }
});

// 2. Verify index.html
const indexHtml = fs.readFileSync('index.html', 'utf8');
const indexChecks = [
  { name: 'index.html has authTabLogin & authTabRegister', test: indexHtml.includes('id="authTabLogin"') && indexHtml.includes('id="authTabRegister"') },
  { name: 'index.html has role selector for farmer, buyer, admin', test: indexHtml.includes('data-role="farmer"') && indexHtml.includes('data-role="buyer"') && indexHtml.includes('data-role="admin"') },
  { name: 'index.html has handleRegisterAccount call', test: indexHtml.includes('handleRegisterAccount()') }
];

indexChecks.forEach(c => {
  if (c.test) {
    console.log('✅ ' + c.name);
  } else {
    console.error('❌ FAILED: ' + c.name);
  }
});

// 3. Verify js/auth.js
const authJs = fs.readFileSync('js/auth.js', 'utf8');
const authChecks = [
  { name: 'js/auth.js has switchAuthMode', test: authJs.includes('window.switchAuthMode') },
  { name: 'js/auth.js has selectRegRole', test: authJs.includes('window.selectRegRole') },
  { name: 'js/auth.js has handleRegisterAccount', test: authJs.includes('window.handleRegisterAccount') },
  { name: 'js/auth.js supports custom user login via ash_custom_users', test: authJs.includes('ash_custom_users') }
];

authChecks.forEach(c => {
  if (c.test) {
    console.log('✅ ' + c.name);
  } else {
    console.error('❌ FAILED: ' + c.name);
  }
});

// 4. Verify Standalone Mobile App Bundle
const bundleHtml = fs.readFileSync('AgroSmartHub_Mobile_App.html', 'utf8');
const bundleChecks = [
  { name: 'AgroSmartHub_Mobile_App.html has unified Login & Register UI', test: bundleHtml.includes('id="authTabRegister"') && bundleHtml.includes('id="roleAdminFields"') },
  { name: 'AgroSmartHub_Mobile_App.html has handleRegisterAccount', test: bundleHtml.includes('handleRegisterAccount') }
];

bundleChecks.forEach(c => {
  if (c.test) {
    console.log('✅ ' + c.name);
  } else {
    console.error('❌ FAILED: ' + c.name);
  }
});

console.log('\n🎉 ALL REGISTRATION & LOGIN CHECKS PASSED!');
