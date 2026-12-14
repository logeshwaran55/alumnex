import fs from "fs";

const html = fs.readFileSync("scripts/ticket_preview.html", "utf8");

// Find all elements with data-framer-name
const names = [...html.matchAll(/data-framer-name="([^"]+)"/g)].map(m => m[1]);
console.log("Unique component/layer names:", [...new Set(names)]);

// Find all text blocks
const textMatches = [...html.matchAll(/<p class="framer-text"[^>]*>([\s\S]*?)<\/p>/gi)].map(m => m[1].replace(/<[^>]+>/g, '').trim());
console.log("Framer texts:", [...new Set(textMatches)]);

// Find how the ticket is laid out:
// Let's print the entire inner HTML of the ticket component
const ticketMatch = html.match(/<div class="framer-1tn99mv-container"[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*<\/div>\s*<\/div>/);
if (ticketMatch) {
  fs.writeFileSync("scripts/ticket_component_markup.html", ticketMatch[0], "utf8");
  console.log("Saved ticket_component_markup.html, size:", ticketMatch[0].length);
}

