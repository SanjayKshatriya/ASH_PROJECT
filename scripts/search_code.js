const fs = require('fs');
const d = fs.readFileSync('index.html', 'utf8');
const startIdx = d.indexOf('<div id="authOverlay"');
console.log('startIdx:', startIdx);
// Let's find </section> or the end of authOverlay:
// In index.html, authOverlay ends with </div>\n</div>
let pos = startIdx;
let count = 0;
// Find matching closing div for authOverlay
let openDivs = 0;
let endPos = -1;
for (let i = startIdx; i < d.length; i++) {
  if (d.startsWith('<div', i)) {
    openDivs++;
  } else if (d.startsWith('</div>', i)) {
    openDivs--;
    if (openDivs === 0) {
      endPos = i + 6;
      break;
    }
  }
}
console.log('authOverlay endPos:', endPos);
console.log('Snippet after endPos:', d.substring(endPos, endPos + 200));
