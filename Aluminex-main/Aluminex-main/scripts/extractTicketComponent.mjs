import fs from "fs";

const html = fs.readFileSync("scripts/ticket_preview.html", "utf8");

// Extract the main container or root element
const bodyMatch = html.match(/<div id="main"[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/i) || html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
if (bodyMatch) {
  fs.writeFileSync("scripts/ticket_body.html", bodyMatch[0], "utf8");
  console.log("Extracted body length:", bodyMatch[0].length);
}

// Find style blocks
const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]).join("\n\n");
fs.writeFileSync("scripts/ticket_styles.css", styles, "utf8");
console.log("Extracted styles length:", styles.length);

// Look for CSS properties of the ticket card: border-radius, background, aspect-ratio, display, grid, gap, box-shadow, filter
const cssSnippets = [];
const patterns = [
  /[^{}]*background[^{}]*\{[^}]*\}/gi,
  /[^{}]*ticket[^{}]*\{[^}]*\}/gi,
  /[^{}]*countdown[^{}]*\{[^}]*\}/gi,
  /[^{}]*border[^{}]*\{[^}]*\}/gi,
];

// Let's inspect the main script chunk of ticket-cta.framer.website to see the component source!
const scriptMatch = html.match(/src="(https:\/\/framerusercontent\.com\/sites\/[^"]+script_main[^"]+)"/);
if (scriptMatch) {
  console.log("Main script:", scriptMatch[1]);
  fetch(scriptMatch[1]).then(r => r.text()).then(code => {
    fs.writeFileSync("scripts/ticket_main_script.js", code, "utf8");
    console.log("Downloaded ticket main script, size:", code.length);

    // Look for component imports
    const modules = [...code.matchAll(/https:\/\/framerusercontent\.com\/modules\/[^"']+/g)].map(m => m[0]);
    console.log("Modules in ticket script:", modules);
    if (modules.length > 0) {
      // Fetch each module and save
      modules.forEach((modUrl, idx) => {
        fetch(modUrl).then(r => r.text()).then(modCode => {
          fs.writeFileSync(`scripts/ticket_module_${idx}.js`, modCode, "utf8");
          console.log(`Saved module ${idx} from ${modUrl}, size: ${modCode.length}`);
        });
      });
    }
  });
}

