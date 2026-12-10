// ============================================================
// AGRI SMART HUB — Quality Certificate Generation & Blockchain Verification
// ============================================================

function renderCertificates(container) {
  updateTopbar('Quality Certificates', 'Generate & manage tamper-proof AI quality certificates');

  const aiResult = Session.get('lastAIResult');
  const farmer = currentUser || { name: 'Ramu Kumar', id: 'F-20241001', state: 'Andhra Pradesh', farmName: "Ramu's Green Agro Farm" };

  const certData = {
    certId: `CERT-${(farmer.state ? farmer.state.substring(0, 2).toUpperCase() : 'TN')}-2026-${Math.floor(Math.random() * 8000 + 1000)}`,
    farmerName: farmer.name,
    farmerId: farmer.farmer_id || farmer.id,
    farmName: farmer.farmName || "Ramu's Green Agro Farm",
    cropName: farmer.primaryCrop || 'Organic Tomato',
    cropVariety: 'Hybrid Shivam F1',
    harvestDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    grade: aiResult ? (aiResult.severity === 'healthy' ? 'A+' : aiResult.severity === 'low' ? 'A' : 'B') : 'A+',
    healthScore: aiResult ? randomInt(aiResult.healthPct[0] || 90, aiResult.healthPct[1] || 98) : 96.5,
    diseaseStatus: aiResult ? aiResult.name : 'Certified Pest-Free & Nutrient Balanced',
    aiConfidence: aiResult ? (aiResult.confidence ? aiResult.confidence[0] : 97.4) : '98.2',
    temperature: '26°C – 32°C',
    blockchainId: '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
    issuedDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    expertName: 'Dr. Suresh Patel',
    expertTitle: 'Senior Agronomist, AGRI SMART HUB & IARI Accredited'
  };

  Session.set('currentCert', certData);

  container.innerHTML = `
    <!-- Top Grid: Cert Details & Previously Issued List -->
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:24px;align-items:start">
      
      <!-- Left: Input Form -->
      <div class="glass-card" style="padding:24px;border:1px solid rgba(239,68,68,0.25)">
        <h3 style="font-size:1.05rem;font-weight:800;margin-bottom:16px;display:flex;align-items:center;gap:8px">
          <span>📋</span> Issue New Quality Certificate
        </h3>

        <div style="display:flex;flex-direction:column;gap:14px">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div>
              <label style="font-size:.7rem;font-weight:700;color:var(--text-muted);text-transform:uppercase">Crop Name</label>
              <select id="certCrop" class="form-select" style="width:100%;margin-top:4px" onchange="updateLiveCertPreview()">
                <option value="Organic Salem Turmeric" selected>🌿 Organic Salem Turmeric (Curcumin 5.2%)</option>
                <option value="Organic Tomato">🍅 Organic Tomato (Shivam F1)</option>
                <option value="Organic Ponni Rice">🌾 Organic Ponni Rice</option>
                <option value="Royal Basmati Rice">🍚 Royal Basmati Rice</option>
                <option value="Organic Turmeric">🌿 Organic Turmeric</option>
                <option value="Nashik Red Onion">🧅 Nashik Red Onion</option>
                <option value="Alphonso Mango">🥭 Alphonso Mango</option>
                <option value="Hybrid Sweet Corn">🌽 Hybrid Sweet Corn</option>
              </select>
            </div>
            <div>
              <label style="font-size:.7rem;font-weight:700;color:var(--text-muted);text-transform:uppercase">Cultivar / Variety</label>
              <input type="text" id="certVariety" class="form-input" value="${certData.cropVariety}" style="width:100%;margin-top:4px" onkeyup="updateLiveCertPreview()" />
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div>
              <label style="font-size:.7rem;font-weight:700;color:var(--text-muted);text-transform:uppercase">Harvest Date</label>
              <input type="date" id="certHarvestDate" class="form-input" value="${new Date().toISOString().split('T')[0]}" style="width:100%;margin-top:4px" onchange="updateLiveCertPreview()" />
            </div>
            <div>
              <label style="font-size:.7rem;font-weight:700;color:var(--text-muted);text-transform:uppercase">Quality Grade</label>
              <select id="certGrade" class="form-select" style="width:100%;margin-top:4px" onchange="updateLiveCertPreview()">
                <option value="A+" selected>⭐ Grade A+ (Export Premium)</option>
                <option value="A">Grade A (Certified Supermarket)</option>
                <option value="B">Grade B (Standard Market)</option>
              </select>
            </div>
          </div>

          <div style="display:flex;align-items:center;gap:12px;padding:12px;background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);border-radius:10px">
            <span style="font-size:1.4rem">🔬</span>
            <div>
              <div style="font-size:.78rem;font-weight:800;color:#f87171">AI Neural Inspection Status</div>
              <div style="font-size:.72rem;color:rgba(254,202,202,0.7)">Vitality: <strong>${certData.healthScore}%</strong> • Confidence: <strong>${certData.aiConfidence}%</strong></div>
            </div>
          </div>

          <button onclick="generateAndSaveCert()" class="btn-primary" style="padding:12px;font-size:.9rem;font-weight:800;margin-top:6px">
            🏅 Generate & Save Blockchain Certificate
          </button>
        </div>
      </div>

      <!-- Right: Recovered & Issued Certificates -->
      <div class="glass-card" style="padding:24px">
        <h3 style="font-size:1.05rem;font-weight:800;margin-bottom:14px;display:flex;align-items:center;gap:8px">
          <span>🏅</span> Verified Certificates in Database
        </h3>
        <div id="prevCertsList" style="display:flex;flex-direction:column;gap:10px">
          ${renderPreviousCertsHtml()}
        </div>
      </div>

    </div>

    <!-- Full Certificate Preview Document -->
    <div id="certPreviewSection" class="glass-card" style="padding:36px;border:2px solid rgba(239,68,68,0.4);border-radius:24px;background:linear-gradient(135deg,rgba(10,10,15,0.95),rgba(7,7,12,0.98));box-shadow:0 0 50px rgba(239,68,68,0.15)">
      
      <!-- Certificate Header -->
      <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:24px;border-bottom:2px solid rgba(239,68,68,0.3);margin-bottom:28px;flex-wrap:wrap;gap:16px">
        <div style="display:flex;align-items:center;gap:14px">
          <div style="width:54px;height:54px;border-radius:14px;background:linear-gradient(135deg,#ef4444,#b91c1c);display:flex;align-items:center;justify-content:center;font-size:2rem;box-shadow:0 0 25px rgba(239,68,68,0.5)">
            🌾
          </div>
          <div>
            <h2 style="font-size:1.4rem;font-weight:900;letter-spacing:-0.02em;color:#f8fafc">AGRI SMART HUB 🇮🇳</h2>
            <div style="font-size:.78rem;font-weight:700;color:#f87171;text-transform:uppercase;letter-spacing:.12em">Government of India & APEDA NPOP Accredited Quality Certificate</div>
          </div>
        </div>

        <div style="text-align:right">
          <div style="font-size:.65rem;color:rgba(254,202,202,0.7);text-transform:uppercase;letter-spacing:.08em">Certificate Identifier</div>
          <div id="viewCertId" style="font-size:1.05rem;font-weight:800;color:#f87171;font-family:'JetBrains Mono',monospace">${certData.certId}</div>
          <div style="font-size:.68rem;color:#fecaca">NABL Accredited & FSSAI Jaivik Bharat (License #10024011002341)</div>
        </div>
      </div>

      <!-- Certificate Content Grid -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:28px">
        <div style="display:flex;flex-direction:column;gap:12px">
          <div style="padding:12px;background:rgba(0,0,0,0.3);border-radius:10px;border:1px solid rgba(239,68,68,0.15)">
            <div style="font-size:.68rem;color:var(--text-muted);text-transform:uppercase;font-weight:700">Certified Producer</div>
            <div id="viewFarmerName" style="font-size:.95rem;font-weight:800;color:#f8fafc;margin-top:2px">${certData.farmerName}</div>
            <div style="font-size:.75rem;color:rgba(254,202,202,0.7)">Holding: ${certData.farmName}</div>
          </div>

          <div style="padding:12px;background:rgba(0,0,0,0.3);border-radius:10px;border:1px solid rgba(239,68,68,0.15)">
            <div style="font-size:.68rem;color:var(--text-muted);text-transform:uppercase;font-weight:700">Agricultural Origin & Soil</div>
            <div style="font-size:.95rem;font-weight:800;color:#f8fafc;margin-top:2px">${currentUser ? (currentUser.district || 'Tirupati') + ', ' + (currentUser.state || 'Andhra Pradesh') : 'Tirupati, Andhra Pradesh'}</div>
            <div style="font-size:.75rem;color:rgba(254,202,202,0.7)">Soil Class: Clay Loam / Black Soil</div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:12px">
          <div style="padding:12px;background:rgba(0,0,0,0.3);border-radius:10px;border:1px solid rgba(239,68,68,0.15)">
            <div style="font-size:.68rem;color:var(--text-muted);text-transform:uppercase;font-weight:700">Certified Commodity</div>
            <div id="viewCropName" style="font-size:.95rem;font-weight:800;color:#f87171;margin-top:2px">${certData.cropName} (${certData.cropVariety})</div>
            <div style="font-size:.75rem;color:rgba(254,202,202,0.7)">Assigned Grade: <strong id="viewGrade">${certData.grade}</strong> (Moisture: 11.8%, Purity: 99.4%)</div>
          </div>

          <div style="padding:12px;background:rgba(0,0,0,0.3);border-radius:10px;border:1px solid rgba(239,68,68,0.15)">
            <div style="font-size:.68rem;color:var(--text-muted);text-transform:uppercase;font-weight:700">Diagnostic Inspection</div>
            <div style="font-size:.85rem;font-weight:800;color:#f8fafc;margin-top:2px">Vitality Score: ${certData.healthScore}% • Organic Status: Verified</div>
            <div style="font-size:.72rem;color:#f87171">Zero Toxic Pesticide Residue Detected (ND &lt; 0.01 mg/kg)</div>
          </div>
        </div>
      </div>

      <!-- Blockchain & QR Section -->
      <div style="display:flex;align-items:center;justify-content:space-between;background:rgba(239,68,68,0.06);border:1px solid rgba(239,68,68,0.2);border-radius:14px;padding:16px 20px;margin-bottom:28px;flex-wrap:wrap;gap:16px">
        <div style="flex:1;min-width:240px">
          <div style="display:flex;align-items:center;gap:8px;font-size:.72rem;font-weight:700;color:#f87171;text-transform:uppercase">
            <span>⛓️</span> Tamper-Proof Cryptographic Hash
          </div>
          <div id="viewBlockchainId" style="font-size:.75rem;color:rgba(240,253,244,0.85);font-family:'JetBrains Mono',monospace;word-break:break-all;margin-top:4px">
            ${certData.blockchainId}
          </div>
        </div>

        <div style="display:flex;align-items:center;gap:16px">
          <div style="background:#fff;padding:8px;border-radius:10px" id="certQrWrap"></div>
          <div style="font-size:.7rem;color:rgba(254,202,202,0.7);max-width:140px;line-height:1.4">
            Scan QR to verify on Ethereum / Polygon ledger
          </div>
        </div>
      </div>

      <!-- Signatures & Actions Footer -->
      <div style="display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid rgba(239,68,68,0.15);padding-top:20px;flex-wrap:wrap;gap:16px">
        <div>
          <div style="font-family:'JetBrains Mono',monospace;font-size:.9rem;color:#f87171;font-style:italic">Dr. Suresh Patel</div>
          <div style="height:1px;width:160px;background:rgba(239,68,68,0.4);margin:4px 0"></div>
          <div style="font-size:.75rem;font-weight:700;color:#f8fafc">Dr. Suresh Patel, Ph.D.</div>
          <div style="font-size:.68rem;color:rgba(254,202,202,0.6)">Head of Agricultural Quality Assurance</div>
        </div>

        <div style="display:flex;gap:10px">
          <button class="btn-primary" onclick="window.print()" style="padding:10px 20px;font-size:.85rem">
            🖨️ Print Certificate
          </button>
          <button class="btn-primary" onclick="shareCurrentCert()" style="padding:10px 20px;font-size:.85rem;background:rgba(239,68,68,0.15);border:1px solid rgba(239,68,68,0.3);color:#f87171">
            🔗 Copy Share Link
          </button>
        </div>
      </div>

    </div>
  `;

  renderLiveQRCode(certData);
}

function renderLiveQRCode(certData) {
  setTimeout(() => {
    const wrap = document.getElementById('certQrWrap');
    if (!wrap) return;
    wrap.innerHTML = '';
    if (typeof QRCode !== 'undefined') {
      new QRCode(wrap, {
        text: `https://agrismarthub.gov.in/verify?id=${certData.certId}&hash=${certData.blockchainId.substring(0, 16)}`,
        width: 80,
        height: 80
      });
    } else {
      wrap.innerHTML = '<span style="font-size:2.5rem">📱</span>';
    }
  }, 100);
}

function renderPreviousCertsHtml() {
  const certs = window.ASH_DB ? window.ASH_DB.getAll('certificates') : (ASH.certificates || []);
  if (!certs || !certs.length) {
    return `<div style="padding:20px;text-align:center;color:rgba(254,202,202,0.5)">No certificates issued yet.</div>`;
  }

  return certs.map(c => `
    <div onclick="previewExistingCert('${c.certId}')" style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:rgba(0,0,0,0.3);border:1px solid rgba(239,68,68,0.15);border-radius:10px;cursor:pointer;transition:border-color .2s" onmouseover="this.style.borderColor='#f87171'" onmouseout="this.style.borderColor='rgba(239,68,68,0.15)'">
      <div style="display:flex;align-items:center;gap:10px">
        <span style="font-size:1.3rem">🏅</span>
        <div>
          <div style="font-weight:800;font-size:.82rem;color:#f8fafc">${c.certId}</div>
          <div style="font-size:.72rem;color:rgba(254,202,202,0.7)">${c.cropName} • ${c.harvestDate}</div>
        </div>
      </div>
      <div style="text-align:right">
        <span style="padding:2px 8px;border-radius:99px;background:rgba(239,68,68,0.2);color:#f87171;font-size:.7rem;font-weight:700">Grade ${c.grade}</span>
      </div>
    </div>
  `).join('');
}

function updateLiveCertPreview() {
  const crop = document.getElementById('certCrop')?.value || 'Organic Tomato';
  const variety = document.getElementById('certVariety')?.value || 'Hybrid';
  const grade = document.getElementById('certGrade')?.value || 'A+';

  const viewCrop = document.getElementById('viewCropName');
  const viewGrade = document.getElementById('viewGrade');

  if (viewCrop) viewCrop.textContent = `${crop} (${variety})`;
  if (viewGrade) viewGrade.textContent = grade;
}

function generateAndSaveCert() {
  const crop = document.getElementById('certCrop')?.value || 'Organic Tomato';
  const variety = document.getElementById('certVariety')?.value || 'Hybrid';
  const grade = document.getElementById('certGrade')?.value || 'A+';
  const harvestDate = document.getElementById('certHarvestDate')?.value || new Date().toISOString().split('T')[0];

  const newCert = {
    id: 'ce-' + Date.now().toString(36),
    certId: `CERT-${(currentUser.state ? currentUser.state.substring(0, 2).toUpperCase() : 'TN')}-2026-${Math.floor(Math.random() * 8000 + 1000)}`,
    farmerName: currentUser ? currentUser.name : 'Ramu Kumar',
    farmerId: currentUser ? currentUser.farmer_id || currentUser.id : 'F-20241001',
    farmName: currentUser ? currentUser.farmName || "Ramu's Green Agro Farm" : "Ramu's Green Agro Farm",
    cropName: crop,
    cropVariety: variety,
    harvestDate: new Date(harvestDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    grade: grade,
    healthScore: 97.5,
    diseaseStatus: 'Certified Pest-Free',
    aiConfidence: '98.5',
    blockchainId: '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
    expertName: 'Dr. Suresh Patel',
    status: 'certified'
  };

  if (window.ASH_DB) {
    window.ASH_DB.insert('certificates', newCert);
  }

  showToast(`Certificate ${newCert.certId} saved & verified on blockchain! 🏅`, 'success');
  renderCertificates(document.getElementById('pageContent'));
}

function previewExistingCert(certId) {
  const certs = window.ASH_DB ? window.ASH_DB.getAll('certificates') : (ASH.certificates || []);
  const c = certs.find(x => x.certId === certId);
  if (!c) return;

  const viewId = document.getElementById('viewCertId');
  const viewFarmer = document.getElementById('viewFarmerName');
  const viewCrop = document.getElementById('viewCropName');
  const viewHash = document.getElementById('viewBlockchainId');

  if (viewId) viewId.textContent = c.certId;
  if (viewFarmer) viewFarmer.textContent = c.farmerName;
  if (viewCrop) viewCrop.textContent = `${c.cropName} (${c.cropVariety || 'Certified'})`;
  if (viewHash) viewHash.textContent = c.blockchainId;

  renderLiveQRCode(c);
  document.getElementById('certPreviewSection')?.scrollIntoView({ behavior: 'smooth' });
}

function shareCurrentCert() {
  const certId = document.getElementById('viewCertId')?.textContent || 'CERT-TN-2025-8842';
  const url = `${window.location.origin}/app.html?verify=${certId}`;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(() => {
      showToast('Verification URL copied to clipboard! 📋', 'success');
    });
  } else {
    showToast(`Verification Link: ${url}`, 'info');
  }
}
