import fs from 'fs';

const html = fs.readFileSync('scripts/ticket_component_markup.html', 'utf8');

// Let's find sections and divs
console.log('HTML loaded length:', html.length);

// Break down by parts
// Part 1: Main Container
// Check background, border-radius, flex-direction
const styleMatches = [...html.matchAll(/style="([^"]+)"/g)].map(m => m[1]);

styleMatches.forEach((s, idx) => {
  if (s.includes('border-radius') || s.includes('flex') || s.includes('background:') || s.includes('width:') || s.includes('font-size:')) {
    console.log(`[Style ${idx}]:`, s.slice(0, 150));
  }
});

