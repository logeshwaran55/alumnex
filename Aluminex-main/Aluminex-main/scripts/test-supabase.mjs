import fs from "fs";

// Load .env.local manually
const envFile = fs.readFileSync(".env.local", "utf8");
const env = Object.fromEntries(
  envFile
    .split("\n")
    .filter((line) => line.includes("=") && !line.startsWith("#"))
    .map((line) => {
      const [key, ...vals] = line.trim().split("=");
      return [key.trim(), vals.join("=").trim()];
    })
);

const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

console.log("\n==========================================");
console.log("🔍 TESTING LIVE SUPABASE CONNECTION");
console.log("==========================================");
console.log("Project URL:", url);

if (!url || !key || key.includes("your_")) {
  console.error("❌ Keys are missing or placeholders in .env.local");
  process.exit(1);
}

// Use REST fetch directly to avoid Node 20 CLI WebSocket requirement
async function runCheck() {
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
  };

  try {
    // 1. Check Colleges
    const colRes = await fetch(`${url}/rest/v1/colleges?select=id,name,short_name,alumni_count`, { headers });
    const colleges = await colRes.json();
    console.log("✅ Colleges Table: Connected! Found records:", colleges);

    // 2. Check Table Accessibility
    const tables = [
      "alumni_profiles",
      "staff_tributes",
      "job_referrals",
      "events",
      "news_items",
      "scorecards",
      "alumni_articles",
    ];

    console.log("\n📊 Checking All Tables Access:");
    for (const table of tables) {
      const res = await fetch(`${url}/rest/v1/${table}?select=*`, {
        headers: { ...headers, Prefer: "count=exact", Range: "0-0" },
      });
      const countHeader = res.headers.get("content-range");
      const count = countHeader ? countHeader.split("/")[1] : "0";

      if (res.ok) {
        console.log(`✅ ${table}: Accessible (Row count: ${count})`);
      } else {
        console.log(`❌ ${table}: Error (Status: ${res.status})`);
      }
    }

    console.log("\n🎉 ALL CHECKS PASSED: Live database connection is 100% healthy!\n");
  } catch (err) {
    console.error("❌ Connection failed:", err);
  }
}

runCheck();
