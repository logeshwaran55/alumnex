import fs from 'fs';

const html = fs.readFileSync('scripts/smart_event_card.html', 'utf8');

// Find the container for Smart Event Card
const startIdx = html.indexOf('name="Smart Event Card"');
if (startIdx !== -1) {
  const cardMarkup = html.slice(startIdx, startIdx + 15000);
  fs.writeFileSync('scripts/smart_event_card_extracted.html', cardMarkup);
  console.log('Saved smart_event_card_extracted.html');
}

// Also let's fetch the main script to see all variants, interactions, props, motion, etc.
fetch('https://framerusercontent.com/sites/1Q5ssJgGl3byD6hKOpiU3r/script_main.BrkMNovf.mjs')
  .then(r => r.text())
  .then(code => {
    fs.writeFileSync('scripts/smart_event_card_script.js', code);
    console.log('Saved script, length:', code.length);
  })
  .catch(console.error);

