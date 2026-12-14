import fs from 'fs';

const script = fs.readFileSync('scripts/smart_event_card_script.js', 'utf8');
console.log('Script length:', script.length);
console.log(script.slice(0, 3000));

// Let's find imported chunks from script
const imports = [...script.matchAll(/from\s*["']([^"']+)["']/g)].map(m => m[1]);
console.log('Imports in script:', imports);

// Also search for url matches
const chunkUrls = [...script.matchAll(/https:\/\/framerusercontent\.com\/[^\s"']+/g)].map(m => m[0]);
console.log('Chunk URLs:', chunkUrls);

