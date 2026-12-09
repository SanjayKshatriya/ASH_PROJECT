const fs = require('fs');
const path = require('path');

const bundlePath = path.resolve(__dirname, '..', 'AgroSmartHub_Mobile_App.html');
const content = fs.readFileSync(bundlePath, 'utf8');

console.log('Bundle file size:', (content.length / 1024).toFixed(1) + ' KB');
console.log('Contains Indian I18N:', content.includes('INDIAN_I18N'));
console.log('Contains Real Photo Handler:', content.includes('handleRealImageUpload'));
console.log('Contains Black & Reddish theme:', content.includes('#ef4444') && content.includes('#08080a'));
console.log('Contains Database Studio:', content.includes('renderDatabaseStudio'));
console.log('Contains QR Code Vendor:', content.includes('QRCode'));
