import fs from "fs";

async function main() {
  const url = "https://mysterious-architecture-245558.framer.app/";
  console.log("Fetching:", url);
  try {
    const res = await fetch(url);
    const html = await res.text();
    fs.writeFileSync("scripts/ticket_alt_preview.html", html, "utf8");
    console.log("Saved ticket_alt_preview.html, size:", html.length);
  } catch(e) {
    console.error("Error fetching alt preview:", e);
  }
}

main().catch(console.error);

