import fs from 'fs';

const html = fs.readFileSync('scripts/smart_event_card.html', 'utf8');

// Find all script tags
const scripts = [...html.matchAll(/<script[^>]*src="([^"]+)"[^>]*>/g)].map(m => m[1]);
console.log('Script sources:', scripts);

// Check if there is SSR HTML or main component markup
const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
if (bodyMatch) {
  const body = bodyMatch[1];
  console.log('Body length:', body.length);
  // Remove script tags from body
  const bodyNoScript = body.replace(/<script[\s\S]*?<\/script>/gi, '');
  console.log('Body markup snippet (first 3000 chars):');
  console.log(bodyNoScript.slice(0, 3000));
}

