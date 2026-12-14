import fs from 'fs';

const html = fs.readFileSync('scripts/ticket_component_markup.html', 'utf8');

// Let's inspect the entire DOM tree cleanly
// Clean up SVGs for readability
let cleaned = html.replace(/<svg[\s\S]*?<\/svg>/g, '<SVG_PLACEHOLDER>');

// Print with indentation
let depth = 0;
const tokens = cleaned.match(/<[^>]+>|[^<]+/g) || [];
tokens.forEach(tok => {
  if (tok.startsWith('</')) {
    depth = Math.max(0, depth - 1);
  } else if (tok.startsWith('<') && !tok.endsWith('/>') && !tok.startsWith('<!') && !tok.startsWith('<?')) {
    console.log('  '.repeat(depth) + tok.slice(0, 120));
    depth++;
  } else if (!tok.startsWith('<') && tok.trim()) {
    console.log('  '.repeat(depth) + 'TEXT: ' + tok.trim().slice(0, 80));
  }
});

