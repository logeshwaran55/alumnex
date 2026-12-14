import fs from 'fs';

let s = fs.readFileSync('src/lib/adminDataStore.ts', 'utf8');
s = s.replace(/",\$1\s*imageUrl/g, '",\n    imageUrl');
fs.writeFileSync('src/lib/adminDataStore.ts', s);
console.log('Fixed');

