const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const vendorDir = path.resolve(__dirname, '..', 'js', 'vendor');
if (!fs.existsSync(vendorDir)) {
    fs.mkdirSync(vendorDir, { recursive: true });
}

const files = [
    { url: 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js', file: 'supabase.js' },
    { url: 'https://cdn.jsdelivr.net/npm/chart.js@4.4.2/dist/chart.umd.min.js', file: 'chart.umd.min.js' },
    { url: 'https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js', file: 'qrcode.min.js' }
];

function downloadFile(url, dest) {
    return new Promise((resolve, reject) => {
        const proto = url.startsWith('https') ? https : http;
        proto.get(url, (res) => {
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                return downloadFile(res.headers.location, dest).then(resolve).catch(reject);
            }
            if (res.statusCode !== 200) {
                return reject(new Error(`Failed to download ${url}: status code ${res.statusCode}`));
            }
            const fileStream = fs.createWriteStream(dest);
            res.pipe(fileStream);
            fileStream.on('finish', () => {
                fileStream.close();
                console.log(`Saved: ${dest}`);
                resolve();
            });
        }).on('error', (err) => {
            reject(err);
        });
    });
}

async function run() {
    for (const f of files) {
        const dest = path.join(vendorDir, f.file);
        console.log(`Downloading ${f.file}...`);
        try {
            await downloadFile(f.url, dest);
        } catch (err) {
            console.error(`Error downloading ${f.file}:`, err.message);
        }
    }
    console.log('Vendor assets download completed!');
}

run();
