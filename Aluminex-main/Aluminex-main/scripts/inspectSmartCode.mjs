import fs from 'fs';

const code = fs.readFileSync('scripts/shared-lib.js', 'utf8');

// Search for Smart Event Card
const idx = code.indexOf('Smart Event Card');
console.log('Smart Event Card index:', idx);

// Search for "Tech Conference 2025"
const idx2 = code.indexOf('Tech Conference 2025');
console.log('Tech Conference 2025 index:', idx2);

if (idx2 !== -1) {
  console.log('Around Tech Conference 2025:');
  console.log(code.slice(idx2 - 500, idx2 + 1500));
}

