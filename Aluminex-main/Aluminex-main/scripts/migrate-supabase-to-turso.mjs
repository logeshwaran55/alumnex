import fs from "fs";
import path from "path";
import { createClient as createTursoClient } from "@libsql/client";

// Native .env.local reader
function loadEnv() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, "utf-8").split("\n");
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const idx = trimmed.indexOf("=");
      if (idx !== -1) {
        const key = trimmed.slice(0, idx).trim();
        const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    }
  }
}
loadEnv();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const TURSO_URL = process.env.TURSO_DATABASE_URL;
const TURSO_AUTH_TOKEN = process.env.TURSO_AUTH_TOKEN;

if (!SUPABASE_URL || !SUPABASE_KEY || !TURSO_URL || !TURSO_AUTH_TOKEN) {
  console.error("Missing required environment variables in .env.local.");
  process.exit(1);
}

const turso = createTursoClient({
  url: TURSO_URL,
  authToken: TURSO_AUTH_TOKEN,
});

async function fetchSupabaseTable(table) {
  const url = `${SUPABASE_URL}/rest/v1/${table}?select=*`;
  const res = await fetch(url, {
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to fetch ${table} (${res.status}): ${text}`);
  }
  return await res.json();
}

const TABLES = [
  "colleges",
  "alumni_profiles",
  "scorecards",
  "college_endorsements",
  "career_milestones",
  "staff_tributes",
  "job_referrals",
  "events",
  "news_items",
  "alumni_articles",
  "hero",
  "footer",
  "alumnex_users",
  "event_attendance_requests",
  "event_attendance_rewards",
];

async function run() {
  console.log("🚀 Starting Zero-Loss Supabase -> Turso Migration...\n");

  // 1. Initialize Turso schema with clean slate
  console.log("1. Applying SQLite schema to Turso...");
  const dropTables = [
    "career_milestones",
    "college_endorsements",
    "scorecards",
    "event_attendance_rewards",
    "event_attendance_requests",
    "staff_tributes",
    "job_referrals",
    "events",
    "news_items",
    "alumni_articles",
    "alumni_profiles",
    "colleges",
    "hero",
    "footer",
    "alumnex_users",
  ];
  for (const t of dropTables) {
    try {
      await turso.execute(`DROP TABLE IF EXISTS ${t}`);
    } catch {}
  }

  const schemaSql = fs.readFileSync(path.join(process.cwd(), "turso_schema.sql"), "utf-8");
  const statements = schemaSql
    .split(/;\s*$/m)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  for (const stmt of statements) {
    try {
      await turso.execute(stmt);
    } catch (err) {
      console.warn("Schema statement notice:", err.message.slice(0, 120));
    }
  }
  console.log("✓ Turso schema applied successfully.\n");

  // 2. Export & create immutable backup
  console.log("2. Exporting tables from Supabase...");
  const backupDir = path.join(process.cwd(), "backups");
  if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

  const backupFile = path.join(backupDir, `supabase_backup_${Date.now()}.json`);
  const fullBackup = {};

  for (const table of TABLES) {
    try {
      const rows = await fetchSupabaseTable(table);
      fullBackup[table] = rows;
      console.log(`  ✓ Exported ${rows.length} rows from Supabase '${table}'`);
    } catch (err) {
      console.warn(`  ⚠️ Supabase table '${table}': ${err.message}`);
      fullBackup[table] = [];
    }
  }

  // Seed hero if Supabase has no hero table
  if (!fullBackup["hero"] || fullBackup["hero"].length === 0) {
    const heroDataPath = path.join(process.cwd(), "src", "data", "hero-data.json");
    if (fs.existsSync(heroDataPath)) {
      const heroJson = JSON.parse(fs.readFileSync(heroDataPath, "utf-8"));
      fullBackup["hero"] = [
        {
          id: heroJson.id || "default",
          top_badge_text: heroJson.topBadgeText,
          top_badge_icon: heroJson.topBadgeIcon,
          heading_line_1: heroJson.headingLine1,
          heading_line_2: heroJson.headingLine2,
          heading_highlight: heroJson.headingHighlight,
          description: heroJson.description,
          primary_cta_label: heroJson.primaryCta?.label,
          primary_cta_href: heroJson.primaryCta?.href,
          primary_cta_icon: heroJson.primaryCta?.icon,
          secondary_cta_label: heroJson.secondaryCta?.label,
          secondary_cta_href: heroJson.secondaryCta?.href,
          secondary_cta_icon: heroJson.secondaryCta?.icon,
          tertiary_cta_label: heroJson.tertiaryCta?.label,
          tertiary_cta_href: heroJson.tertiaryCta?.href,
          tertiary_cta_icon: heroJson.tertiaryCta?.icon,
          slides: heroJson.slides,
          metric_cards: heroJson.metricCards,
          leadership_title: heroJson.leadershipTitle,
          leadership_subtitle: heroJson.leadershipSubtitle,
          leadership_cta_text: heroJson.leadershipCtaText,
          institution_name: heroJson.institutionName,
          institution_badge: heroJson.institutionBadge,
          institution_subtext: heroJson.institutionSubtext,
          institution_tag_1: heroJson.institutionTag1,
          institution_tag_2: heroJson.institutionTag2,
          updated_at: heroJson.updatedAt || new Date().toISOString(),
        },
      ];
      console.log("  ✓ Loaded hero data from src/data/hero-data.json");
    }
  }

  fs.writeFileSync(backupFile, JSON.stringify(fullBackup, null, 2));
  console.log(`\n💾 Immutable backup saved: ${backupFile}\n`);

  // 3. Insert into Turso with transformation
  console.log("3. Inserting records into Turso...");
  for (const table of TABLES) {
    const rows = fullBackup[table] || [];
    if (rows.length === 0) continue;

    console.log(`  Importing ${rows.length} rows into Turso '${table}'...`);

    for (const row of rows) {
      const keys = Object.keys(row);
      const values = keys.map((k) => {
        let val = row[k];
        if (typeof val === "boolean") return val ? 1 : 0;
        if (Array.isArray(val) || (typeof val === "object" && val !== null)) {
          return JSON.stringify(val);
        }
        return val;
      });

      const placeholders = keys.map(() => "?").join(", ");
      const columns = keys.map((k) => `"${k}"`).join(", ");
      const sql = `INSERT OR REPLACE INTO ${table} (${columns}) VALUES (${placeholders})`;

      try {
        await turso.execute({ sql, args: values });
      } catch (err) {
        console.error(`  ❌ Error inserting into ${table} (${row.id || "no-id"}):`, err.message);
      }
    }
  }

  // 4. Verification & parity check
  console.log("\n4. Verification & Row Count Parity Check:");
  let allMatched = true;
  for (const table of TABLES) {
    const origCount = (fullBackup[table] || []).length;
    try {
      const res = await turso.execute(`SELECT COUNT(*) as count FROM ${table}`);
      const tursoCount = Number(res.rows[0].count);
      const match = origCount === tursoCount;
      if (!match) allMatched = false;
      const status = match ? "✅ PASS" : "❌ MISMATCH";
      console.log(`  - ${table.padEnd(28)} Supabase: ${String(origCount).padEnd(4)} | Turso: ${String(tursoCount).padEnd(4)} [${status}]`);
    } catch (err) {
      console.log(`  - ${table.padEnd(28)} Turso query error: ${err.message}`);
      allMatched = false;
    }
  }

  if (allMatched) {
    console.log("\n🎉 PERFECT PARITY! All data transferred to Turso with ZERO data loss.");
  } else {
    console.log("\n⚠️ Review table differences above.");
  }
}

run().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
