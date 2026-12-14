import fs from 'fs';

const html = fs.readFileSync('scripts/smart_event_card_extracted.html', 'utf8');

// Clean up SVGs for neat printing
let cleaned = html.replace(/<svg[\s\S]*?<\/svg>/g, '<SVG/>');

// Print tags and text
let depth = 0;
const tokens = cleaned.match(/<[^>]+>|[^<]+/g) || [];
tokens.forEach(tok => {
  if (tok.startsWith('</')) {
    depth = Math.max(0, depth - 1);
  } else if (tok.startsWith('<') && !tok.endsWith('/>') && !tok.startsWith('<!--')) {
    console.log('  '.repeat(depth) + tok.slice(0, 140));
    depth++;
  } else if (!tok.startsWith('<') && tok.trim()) {
    console.log('  '.repeat(depth) + 'TEXT: ' + tok.trim().slice(0, 100));
  }
});

