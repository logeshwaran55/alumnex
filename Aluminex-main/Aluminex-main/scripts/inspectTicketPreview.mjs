import fs from "fs";

async function main() {
  const url = "https://ticket-cta.framer.website";
  console.log("Fetching:", url);
  const res = await fetch(url);
  const html = await res.text();
  fs.writeFileSync("scripts/ticket_preview.html", html, "utf8");
  console.log("Saved ticket_preview.html, size:", html.length);

  // Look for text and component names
  const texts = [...html.matchAll(/>([^<]{3,100})</g)].map(m => m[1].trim()).filter(Boolean);
  console.log("Sample texts in preview:", texts.slice(0, 30));

  // Find images
  const imgs = [...html.matchAll(/src="([^"]+)"/g)].map(m => m[1]);
  console.log("Images found:", imgs.slice(0, 10));

  // Look for ticket elements, barcodes, tear lines, prices, date/time, notches, CTA buttons
  const ticketKeywords = ["ticket", "pass", "admit", "barcode", "qr", "tear", "perforation", "cta", "notch"];
  for (const kw of ticketKeywords) {
    const matches = html.match(new RegExp(kw, "gi"));
    console.log(`Keyword '${kw}':`, matches ? matches.length : 0);
  }
}

main().catch(console.error);

