import fs from "fs";

async function main() {
  const res = await fetch("https://www.framer.com/marketplace/components/ticket-cta/");
  const html = await res.text();
  fs.writeFileSync("scripts/ticket_cta_page.html", html, "utf8");
  console.log("Saved ticket_cta_page.html, size:", html.length);

  // Extract titles, descriptions, preview urls (iframe or framer preview url)
  const previewUrls = [...html.matchAll(/https:\/\/[^"'\s]+\.framer\.app[^"'\s]*/g)].map(m => m[0]);
  console.log("Framer app preview URLs:", previewUrls);

  const iframes = [...html.matchAll(/<iframe[^>]+src="([^"]+)"/g)].map(m => m[1]);
  console.log("Iframes:", iframes);

  // Find meta tags
  const ogTitle = html.match(/<meta property="og:title" content="([^"]+)"/)?.[1];
  const ogDesc = html.match(/<meta property="og:description" content="([^"]+)"/)?.[1];
  const ogImage = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  console.log("OG Title:", ogTitle);
  console.log("OG Desc:", ogDesc);
  console.log("OG Image:", ogImage);

  // Find any external links or demo links
  const links = [...html.matchAll(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)];
  links.forEach(l => {
    if (l[1].includes("framer") || l[1].includes("preview") || l[1].includes("demo") || l[1].includes("ticket")) {
      console.log(`Link: href="${l[1]}", text="${l[2].replace(/<[^>]+>/g, '').trim()}"`);
    }
  });
}

main().catch(console.error);

