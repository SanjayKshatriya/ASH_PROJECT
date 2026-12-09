const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

function getLocalIp() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal && !iface.address.startsWith('169.254.')) {
        return iface.address;
      }
    }
  }
  return '127.0.0.1';
}

const apkPath = path.join(__dirname, 'android', 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');
const mobileHtmlPath = path.join(__dirname, 'AgroSmartHub_Mobile_App.html');
const ip = getLocalIp();

const server = http.createServer((req, res) => {
  if (req.url === '/app-debug.apk') {
    if (!fs.existsSync(apkPath)) {
      res.writeHead(404);
      res.end('APK not found. Please build it first via build_apk.bat.');
      return;
    }
    res.writeHead(200, {
      'Content-Type': 'application/vnd.android.package-archive',
      'Content-Disposition': 'attachment; filename="AgroSmartHub.apk"',
      'Content-Length': fs.statSync(apkPath).size
    });
    fs.createReadStream(apkPath).pipe(res);
  } else if (req.url === '/AgroSmartHub_Mobile_App.html') {
    if (!fs.existsSync(mobileHtmlPath)) {
      res.writeHead(404);
      res.end('AgroSmartHub_Mobile_App.html not found. Run scripts/build_bundle.js.');
      return;
    }
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Disposition': 'attachment; filename="AgroSmartHub_Mobile_App.html"',
      'Content-Length': fs.statSync(mobileHtmlPath).size
    });
    fs.createReadStream(mobileHtmlPath).pipe(res);
  } else {
    const apkExists = fs.existsSync(apkPath);
    const apkStat = apkExists ? fs.statSync(apkPath) : null;
    const apkSizeMb = apkStat ? (apkStat.size / (1024 * 1024)).toFixed(1) : '0';
    const apkDate = apkStat ? apkStat.mtime.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Not Built';

    const bundleExists = fs.existsSync(mobileHtmlPath);
    const bundleStat = bundleExists ? fs.statSync(mobileHtmlPath) : null;
    const bundleSizeKb = bundleStat ? (bundleStat.size / 1024).toFixed(0) : '0';

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AGRI SMART HUB — Download on Phone</title>
  <style>
    body { margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; background:#07070c; color:#f8fafc; padding:24px 16px; }
    .wrap { max-width:480px; margin:0 auto; }
    .card { background:#10101a; border:1px solid rgba(239,68,68,0.28); border-radius:20px; padding:22px; margin-bottom:16px; box-shadow:0 16px 40px rgba(0,0,0,0.5); }
    h1 { font-size:1.35rem; margin:0 0 6px; color:#fff; }
    .sub { font-size:0.85rem; color:#94a3b8; margin:0 0 18px; line-height:1.45; }
    .btn { display:block; text-align:center; padding:14px 18px; border-radius:12px; font-weight:800; font-size:0.95rem; text-decoration:none; margin-bottom:10px; }
    .btn-primary { background:linear-gradient(135deg,#ef4444,#b91c1c); color:#fff; box-shadow:0 6px 20px rgba(239,68,68,0.4); }
    .btn-blue { background:linear-gradient(135deg,#0284c7,#0369a1); color:#fff; }
    .btn-muted { background:#1e293b; color:#e2e8f0; border:1px solid rgba(148,163,184,0.25); }
    .tag { display:inline-block; padding:3px 9px; border-radius:99px; font-size:0.7rem; font-weight:800; margin-bottom:10px; }
    .tag-new { background:rgba(34,197,94,0.16); color:#4ade80; border:1px solid rgba(34,197,94,0.35); }
    .tag-old { background:rgba(245,158,11,0.16); color:#fbbf24; border:1px solid rgba(245,158,11,0.35); }
    .note { font-size:0.76rem; color:#94a3b8; line-height:1.45; margin-top:6px; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="card">
      <span class="tag tag-new">LATEST VERSION • ALL FIXES INCLUDED</span>
      <h1>🌾 AGRI SMART HUB Mobile</h1>
      <p class="sub">Includes Google Sign-In, Real Interactive India Map, and Fixed Bar Graphs.</p>
      <a class="btn btn-primary" href="http://${ip}:5000/app.html">📱 Open Live App on Phone</a>
      <a class="btn btn-blue" href="/AgroSmartHub_Mobile_App.html">⬇️ Download Offline App (${bundleSizeKb} KB HTML)</a>
      <p class="note">Tip: In Chrome on Android, tap <strong>⋮ → Add to Home screen / Install app</strong> after opening Live App to save it on your home screen like a native app.</p>
    </div>

    <div class="card">
      <span class="tag tag-old">PREVIOUS ANDROID APK BUILD (${apkDate})</span>
      <h2 style="font-size:1.05rem;margin:0 0 6px;color:#fff">📦 Android Installer (.apk)</h2>
      <p class="sub">Direct APK installer (${apkSizeMb} MB). Note: this pre-built APK was compiled on ${apkDate} before today&apos;s updates (Android SDK is needed on PC to recompile a new .apk).</p>
      ${apkExists ? '<a class="btn btn-muted" href="/app-debug.apk">⬇️ Download AgroSmartHub.apk</a>' : '<div class="note">APK file not built yet.</div>'}
    </div>
  </div>
</body>
</html>`);
  }
});

server.listen(8080, '0.0.0.0', () => {
  console.log('\n======================================================');
  console.log('   PHONE DOWNLOAD PORTAL READY');
  console.log('======================================================');
  console.log(`   Download Portal : http://${ip}:8080/`);
  console.log(`   Live App (Phone): http://${ip}:5000/`);
  console.log(`   Direct APK Link : http://${ip}:8080/app-debug.apk`);
  console.log(`   Offline App Link: http://${ip}:8080/AgroSmartHub_Mobile_App.html`);
  console.log('======================================================\n');
});
