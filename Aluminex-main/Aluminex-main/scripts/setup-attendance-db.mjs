// Creates the attendance tables/columns in Supabase, then migrates the local fallback requests.
//
//   1. put SUPABASE_ACCESS_TOKEN in .env.local   (Supabase Dashboard -> Account -> Access Tokens)
//   2. node scripts/setup-attendance-db.mjs
//
// What it does:
//   - runs supabase_attendance_migration.sql through the Supabase Management API (idempotent, safe to re-run)
//   - waits for the API schema cache, then confirms the tables/columns exist
//   - runs scripts/migrate-attendance-requests.mjs --apply (backup first; inserts only)
//   - prints how to run the full real-database verification
// Secrets are read from .env.local / the environment and never printed.

import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";

const ROOT = process.cwd();

function loadEnv() {
  const env = { ...process.env };
  try {
    for (const line of fs.readFileSync(path.join(ROOT, ".env.local"), "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !(m[1] in env)) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch {
    // rely on process.env
  }
  return env;
}

const env = loadEnv();
const SB = env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = env.SUPABASE_SERVICE_ROLE_KEY;
const TOKEN = env.SUPABASE_ACCESS_TOKEN;
const MGMT = (env.SUPABASE_MANAGEMENT_API_URL || "https://api.supabase.com").replace(/\/$/, "");

if (!SB || !KEY) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY (.env.local).");
  process.exit(1);
}
const ref = new URL(SB).hostname.split(".")[0];

if (!TOKEN) {
  console.error("SUPABASE_ACCESS_TOKEN is not set.");
  console.error("Create one at Supabase Dashboard -> Account -> Access Tokens, add it to .env.local as");
  console.error("  SUPABASE_ACCESS_TOKEN=<token>");
  console.error(`then run this script again. (Alternative: paste supabase_attendance_migration.sql into https://supabase.com/dashboard/project/${ref}/sql/new and press Run.)`);
  process.exit(2);
}

const headers = { apikey: KEY, Authorization: `Bearer ${KEY}` };
const probe = async (q) => (await fetch(`${SB}/rest/v1/${q}`, { headers })).ok;
const status = async () => {
  const [requests, rewards, columns] = await Promise.all([
    probe("event_attendance_requests?select=id&limit=1"),
    probe("event_attendance_rewards?select=id&limit=1"),
    probe("alumni_profiles?select=id,email,participated_events&limit=1"),
  ]);
  return { requests, rewards, columns, ready: requests && rewards && columns };
};

let state = await status();
console.log("Before:", JSON.stringify(state));

if (!state.ready) {
  const sql = fs.readFileSync(path.join(ROOT, "supabase_attendance_migration.sql"), "utf8");
  const res = await fetch(`${MGMT}/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: sql }),
  });
  if (!res.ok) {
    console.error(`Migration failed: HTTP ${res.status}`);
    console.error((await res.text()).slice(0, 400));
    process.exit(1);
  }
  console.log("Migration SQL executed.");
  for (let i = 0; i < 8; i++) {
    state = await status();
    if (state.ready) break;
    await new Promise((r) => setTimeout(r, 1000)); // PostgREST schema cache reload
  }
  console.log("After: ", JSON.stringify(state));
  if (!state.ready) {
    console.error("The SQL ran but the API does not see the new objects yet. Wait a few seconds and re-run this script.");
    process.exit(1);
  }
} else {
  console.log("Schema already present; nothing to create.");
}

console.log("\nMigrating local fallback requests into Supabase...");
const migrate = spawnSync(process.execPath, [path.join("scripts", "migrate-attendance-requests.mjs"), "--apply"], { stdio: "inherit", env });
if (migrate.status !== 0) {
  console.error("Request migration reported a problem (see above). The local file and its backup are untouched.");
  process.exit(migrate.status || 1);
}

console.log("\nDone. To verify everything end to end on the real database:");
console.log("  npm run build && npx next start -p 3000");
console.log("  node scripts/verify-attendance-supabase.mjs");
