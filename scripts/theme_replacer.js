const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');

function replaceInFile(filePath, replacements) {
  let text = fs.readFileSync(filePath, 'utf8');
  let count = 0;
  for (const [from, to] of replacements) {
    if (typeof from === 'string') {
      while (text.includes(from)) {
        text = text.replace(from, to);
        count++;
      }
    } else {
      const matches = text.match(from);
      if (matches) count += matches.length;
      text = text.replace(from, to);
    }
  }
  fs.writeFileSync(filePath, text, 'utf8');
  console.log(`Updated ${path.basename(filePath)} (${count} replacements)`);
}

// 1. Dashboard CSS
replaceInFile(path.join(root, 'css', 'dashboard.css'), [
  [/rgba\(15,\s*31,\s*20,\s*0\.[0-9]+\)/g, 'rgba(18, 18, 26, 0.75)'],
  [/rgba\(7,\s*26,\s*12,\s*0\.[0-9]+\)/g, 'rgba(10, 10, 15, 0.88)'],
  ['#0a1f0e', '#120507'],
  ['#0d2b16', '#22080e'],
  ['linear-gradient(135deg, var(--green-600), var(--teal-600))', 'linear-gradient(135deg, var(--red-600), var(--red-700))'],
  ['linear-gradient(135deg, #16a34a, #0d9488)', 'linear-gradient(135deg, #ef4444, #b91c1c)'],
  ['linear-gradient(135deg, #4ade80, #2dd4bf)', 'linear-gradient(135deg, #f87171, #ff3366)'],
  ['rgba(22, 163, 74,', 'rgba(239, 68, 68,'],
  ['rgba(22,163,74,', 'rgba(239, 68, 68,'],
  ['rgba(34, 197, 94,', 'rgba(239, 68, 68,'],
  ['rgba(34,197,94,', 'rgba(239, 68, 68,'],
  ['var(--green-400)', 'var(--red-400)'],
  ['var(--green-500)', 'var(--red-500)'],
  ['var(--green-600)', 'var(--red-600)'],
  ['var(--green-700)', 'var(--red-700)'],
  ['var(--teal-400)', 'var(--red-400)'],
  ['var(--teal-500)', 'var(--red-500)'],
  ['var(--teal-600)', 'var(--red-700)']
]);

// 2. Components CSS
replaceInFile(path.join(root, 'css', 'components.css'), [
  [/rgba\(15,\s*31,\s*20,\s*0\.[0-9]+\)/g, 'rgba(18, 18, 26, 0.75)'],
  ['rgba(22, 163, 74,', 'rgba(239, 68, 68,'],
  ['rgba(22,163,74,', 'rgba(239, 68, 68,'],
  ['rgba(34, 197, 94,', 'rgba(239, 68, 68,'],
  ['rgba(34,197,94,', 'rgba(239, 68, 68,'],
  ['var(--green-400)', 'var(--red-400)'],
  ['var(--green-500)', 'var(--red-500)'],
  ['var(--green-600)', 'var(--red-600)']
]);

console.log('CSS theme update finished!');
