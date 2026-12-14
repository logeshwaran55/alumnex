import fs from 'fs';

const code = fs.readFileSync('scripts/shared-lib.js', 'utf8');

// Search for the component function that renders Smart Event Card
// Search for "role:\"article\"" or "aria-label" or "Add event to calendar"
const needle = 'Add event to calendar';
const pos = code.indexOf(needle);
console.log('Position of needle:', pos);

if (pos !== -1) {
  console.log('--- Component code chunk: ---');
  console.log(code.slice(pos - 1500, pos + 2500));
}

