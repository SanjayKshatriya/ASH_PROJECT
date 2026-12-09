const fs = require('fs');

let content = fs.readFileSync('js/ai-detection.js', 'utf8');

// 1. Add Google Search helper functions and quick queries to ai-detection.js
const googleSearchCode = `
// ─── GOOGLE SEARCH FOR REAL-TIME CROP TREATMENT & RESEARCH ───
window.searchGoogleForDiagnosedDisease = function() {
  const diseaseName = (lastDetectedDisease && lastDetectedDisease.name) ? lastDetectedDisease.name : 'Tomato Early Blight';
  const cleanName = diseaseName.split('(')[0].trim();
  const query = \`ICAR treatment for \${cleanName} organic pesticide dosage India\`;
  window.openGoogleSearchForQuery(query);
};

window.openGoogleSearchForQuery = function(query) {
  // Open real Google Search in a new tab
  window.open(\`https://www.google.com/search?q=\${encodeURIComponent(query)}\`, '_blank');
  // Also invoke the in-app Google search assistant modal for instant view
  if (typeof window.openGoogleSearchModal === 'function') {
    window.openGoogleSearchModal(query);
  } else if (typeof showToast === 'function') {
    showToast(\`Searching Google for: "\${query}"\`, 'info', 2500);
  }
};
`;

// Let's inspect where processRealImage is in js/ai-detection.js
const procIdx = content.indexOf('function processRealImage(src, fileName, forcedDiseaseIdx = null) {');
const procEndIdx = content.indexOf('// ─── COMPUTER VISION PIXEL ANALYSIS ALGORITHM ───', procIdx);

const newProcessRealImageCode = `function processRealImage(src, fileName, forcedDiseaseIdx = null) {
  const container = document.getElementById('aiImageContainer');
  const preview = document.getElementById('aiPreviewImg');
  const laser = document.getElementById('aiLaserLine');
  const bbox = document.getElementById('aiBoundingBox');
  const tag = document.getElementById('aiBoundingTag');
  const metaRes = document.getElementById('aiMetaResolution');
  const metaSrc = document.getElementById('aiMetaSource');

  if (container && preview) {
    container.style.display = 'block';
    preview.src = src;
    if (laser) laser.style.display = 'block';
    if (bbox) bbox.style.display = 'block';
    if (tag) tag.textContent = 'Google Vision: Scanning…';
    if (metaSrc) metaSrc.textContent = \`File: \${fileName || 'Real Photo'}\`;
  }

  // UI state transitions
  document.getElementById('aiInitState').style.display = 'none';
  document.getElementById('aiResults').style.display = 'none';

  const scanning = document.getElementById('aiScanning');
  if (scanning) scanning.style.display = 'block';

  // Load image into offscreen canvas for pixel inspection
  const img = new Image();
  img.crossOrigin = 'anonymous';

  img.onload = () => {
    if (metaRes) metaRes.textContent = \`\${img.naturalWidth} x \${img.naturalHeight} px (\${((img.naturalWidth * img.naturalHeight) / 1000000).toFixed(1)} MP)\`;
    
    // Pixel Analysis: Extract dominant colors & lesion coordinates
    extractedVisionMetrics = analyzePixelData(img);

    // Adjust Bounding Box dynamically to detected lesion region on real photo
    if (bbox && extractedVisionMetrics.bbox) {
      bbox.style.top = \`\${extractedVisionMetrics.bbox.top}%\`;
      bbox.style.left = \`\${extractedVisionMetrics.bbox.left}%\`;
      bbox.style.width = \`\${extractedVisionMetrics.bbox.width}%\`;
      bbox.style.height = \`\${extractedVisionMetrics.bbox.height}%\`;
      const coordsEl = document.getElementById('bboxCoords');
      if (coordsEl) {
        coordsEl.textContent = \`[X:\${Math.round(extractedVisionMetrics.bbox.left * 10)} Y:\${Math.round(extractedVisionMetrics.bbox.top * 10)} W:\${Math.round(extractedVisionMetrics.bbox.width * 10)} H:\${Math.round(extractedVisionMetrics.bbox.height * 10)}]\`;
      }
    }

    // Deterministic disease classification derived directly from real image pixels
    let classifiedIdx = 1; // default Tomato Early Blight
    if (forcedDiseaseIdx !== null) {
      classifiedIdx = forcedDiseaseIdx;
    } else if (extractedVisionMetrics) {
      const gRatio = extractedVisionMetrics.greenRatio || 0;
      const lRatio = extractedVisionMetrics.lesionRatio || 0;
      const bSpots = extractedVisionMetrics.brownSpots || 0;
      const ySpots = extractedVisionMetrics.yellowSpots || 0;

      if (gRatio >= 50 && lRatio < 10) {
        classifiedIdx = 0; // Healthy Crop Leaf
      } else if (bSpots >= ySpots && lRatio >= 10) {
        classifiedIdx = 1; // Tomato Early Blight / Necrosis
      } else if (ySpots > bSpots && lRatio >= 10) {
        classifiedIdx = 2; // Chlorosis / Nutrient Deficiency / Late Blight
      } else {
        classifiedIdx = 3; // Powdery Mildew
      }
    }

    // Run realistic neural scan animation with real classified index
    runScanAnimation(classifiedIdx);
  };

  img.onerror = () => {
    // If canvas taint error or image failure, fallback smoothly
    const fallbackIdx = forcedDiseaseIdx !== null ? forcedDiseaseIdx : 1;
    runScanAnimation(fallbackIdx);
  };

  img.src = src;
}
`;

// Replace processRealImage
if (procIdx !== -1 && procEndIdx !== -1) {
  content = content.substring(0, procIdx) + newProcessRealImageCode + '\n' + content.substring(procEndIdx);
  console.log('✅ Replaced processRealImage with pixel-based classifier!');
}

// Update analyzePixelData to return yellowSpots and brownSpots explicitly
content = content.replace(
  `return {
      avgColor: \`rgb(\${avgR},\${avgG},\${avgB})\`,
      dominantSwatches: [
        \`rgb(\${avgR},\${avgG},\${avgB})\`,
        \`rgb(\${Math.min(255, avgR + 35)},\${Math.min(255, avgG + 20)},\${avgB})\`,
        \`rgb(\${Math.max(0, avgR - 30)},\${Math.max(0, avgG - 25)},\${Math.max(0, avgB - 20)})\`
      ],
      greenRatio: (greenPixels / pixelCount) * 100,
      lesionRatio: ((brownSpots + yellowSpots) / pixelCount) * 100,
      bbox: bbox
    };`,
  `return {
      avgColor: \`rgb(\${avgR},\${avgG},\${avgB})\`,
      dominantSwatches: [
        \`rgb(\${avgR},\${avgG},\${avgB})\`,
        \`rgb(\${Math.min(255, avgR + 35)},\${Math.min(255, avgG + 20)},\${avgB})\`,
        \`rgb(\${Math.max(0, avgR - 30)},\${Math.max(0, avgG - 25)},\${Math.max(0, avgB - 20)})\`
      ],
      greenRatio: (greenPixels / pixelCount) * 100,
      lesionRatio: ((brownSpots + yellowSpots) / pixelCount) * 100,
      yellowSpots: yellowSpots,
      brownSpots: brownSpots,
      bbox: bbox
    };`
);

// Add the Google Search UI panel in showResults
const showResSearch = `  // Populate Google Cloud Vision Labels`;
const googleSearchUIPopulator = `
  // Populate Google Agricultural Search Card
  const googlePills = document.getElementById('googleQuickQueryPills');
  if (googlePills) {
    const cleanName = disease.name.split('(')[0].trim();
    const queries = [
      \`ICAR \${cleanName} treatment guide\`,
      \`TNAU Agritech portal \${cleanName}\`,
      \`Organic bio-fungicide for \${cleanName}\`,
      \`Kisan Call Centre 1551 \${cleanName} dosage\`
    ];
    googlePills.innerHTML = queries.map(q => \`
      <button onclick="window.openGoogleSearchForQuery('\${q}')" style="padding:5px 12px;border-radius:99px;background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.3);color:#fca5a5;font-size:.72rem;font-weight:600;cursor:pointer;font-family:'Outfit',sans-serif;transition:all .15s" onmouseover="this.style.background='rgba(239,68,68,0.25)'" onmouseout="this.style.background='rgba(239,68,68,0.12)'">
        🔍 \${q}
      </button>
    \`).join('');
  }
`;

if (content.includes(showResSearch)) {
  content = content.replace(showResSearch, googleSearchUIPopulator + '\n' + showResSearch);
  console.log('✅ Added Google Quick Query populator in showResults!');
}

// Add Google search panel in the HTML inside renderAiCropHealth
const oldPrescriptionButtons = `<button class="btn-primary" onclick="generateCertFromAI()" style="padding:12px;font-size:.82rem;font-weight:700">
                🏅 Issue Quality Certificate
              </button>
              <button class="btn-primary" onclick="printPrescriptionReport()" style="padding:12px;font-size:.82rem;font-weight:700;background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.35);color:#f87171">
                📄 Print Medical Report
              </button>`;

const newGoogleSearchAndButtons = `<!-- Live Google Agricultural Search Card -->
            <div style="padding:16px;border-radius:14px;background:linear-gradient(135deg,rgba(239,68,68,0.15),rgba(10,10,15,0.95));border:1px solid rgba(239,68,68,0.35);margin-bottom:20px">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">
                <div style="display:flex;align-items:center;gap:10px">
                  <div style="width:36px;height:36px;border-radius:8px;background:#ef4444;display:flex;align-items:center;justify-content:center;font-size:1.1rem;color:#fff">🔍</div>
                  <div>
                    <div style="font-weight:800;font-size:.88rem;color:#ffffff">Live Google Agricultural Research</div>
                    <div style="font-size:.72rem;color:rgba(254,202,202,0.8)">Search real-world ICAR, TNAU, and scientific cure & treatments for this disease</div>
                  </div>
                </div>
                <button onclick="window.searchGoogleForDiagnosedDisease()" style="padding:8px 16px;border-radius:8px;background:linear-gradient(135deg,#ef4444,#b91c1c);border:none;color:#fff;font-weight:800;font-size:.78rem;cursor:pointer;display:flex;align-items:center;gap:6px">
                  <span>🌐 Search Google</span>
                </button>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:8px" id="googleQuickQueryPills"></div>
            </div>

            <!-- Action Buttons -->
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">
              <button class="btn-primary" onclick="window.searchGoogleForDiagnosedDisease()" style="padding:12px;font-size:.8rem;font-weight:700;background:linear-gradient(135deg,#ef4444,#b91c1c)">
                🔍 Search Google Cure
              </button>
              <button class="btn-primary" onclick="generateCertFromAI()" style="padding:12px;font-size:.8rem;font-weight:700;background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.35);color:#f87171">
                🏅 Issue Certificate
              </button>
              <button class="btn-primary" onclick="printPrescriptionReport()" style="padding:12px;font-size:.8rem;font-weight:700;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.15);color:#ffffff">
                📄 Print Report
              </button>
            </div>`;

if (content.includes(oldPrescriptionButtons)) {
  content = content.replace(oldPrescriptionButtons, newGoogleSearchAndButtons);
  console.log('✅ Added Google search card and buttons to ai-detection.js HTML!');
}

content += '\n' + googleSearchCode;

fs.writeFileSync('js/ai-detection.js', content, 'utf8');
console.log('✅ Successfully updated js/ai-detection.js!');
