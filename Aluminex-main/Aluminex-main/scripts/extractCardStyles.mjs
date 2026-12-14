import fs from 'fs';

const code = fs.readFileSync('scripts/shared-lib.js', 'utf8');

// Find all style objects inside the smart event card component
const match = code.match(/borderRadius:`35px`[\s\S]*?padding:`40px 32px 32px 32px`/);
if (match) {
  console.log('Matched styles snippet:');
  console.log(match[0]);
}

