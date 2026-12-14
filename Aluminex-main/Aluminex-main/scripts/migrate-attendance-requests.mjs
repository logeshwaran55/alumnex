// Migrates event attendance requests from the local fallback file into Supabase.
//
//   node scripts/migrate-attendance-requests.mjs            -> DRY RUN (prints the plan, changes nothing)
//   node scripts/migrate-attendance-requests.mjs --apply    -> backs the file up, then inserts what is missing
//
// Safe by design:
//   * a timestamped backup of the fallback file is written before anything is sent;
//   * existing Supabase rows are never modified (inserts only; ids and open email+event pairs already present are skipped);
//   * the local file is never deleted or rewritten;
//   * secrets are read from .env.local and never printed.
// Run supabase_attendance_migration.sql in the Supabase SQL editor first.

import fs from "fs";
import path from "path";

const APPLY = process.argv.includes("--apply");
const ROOT = process.cwd();
const FALLBACK_FILE = path.join(ROOT, "server", "data", "event-attendance-requests.json");
const BACKUP_DIR = path.join(ROOT, "server", "data", "backups");

function loadEnv() {
  const env = { ...process.env };
  try {
    for (const line of fs.readFileSync(path.join(ROOT, ".env.local"), "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !(m[1] in env)) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch {
    // no .env.local: rely on process.env
  }
  return env;
}

const env = loadEnv();
const URL_BASE = env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = env.SUPABASE_SERVICE_ROLE_KEY;
if (!URL_BASE || !KEY) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY (.env.local).");
  process.exit(1);
}
const headers = { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };

const norm = (v) => String(v || "").trim().toLowerCase().replace(/\s+/g, " ");
const key = (email, event) => `${norm(email)}|${norm(event)}`;
const STATUSES = ["Pending", "Approved", "Rejected"];
const MATCHES = ["matched", "unmatched", "manually_linked"];

const probe = await fetch(`${URL_BASE}/rest/v1/event_attendance_requests?select=id&limit=1`, { headers });
if (!probe.ok) {
  const text = await probe.text();
  if (/PGRST205|does not exist/.test(text)) {
    console.error("The table event_attendance_requests does not exist yet.");
    console.error("Run supabase_attendance_migration.sql in the Supabase SQL editor, then run this script again.");
    process.exit(2);
  }
  console.error("Could not query Supabase:", probe.status, text.slice(0, 200));
  process.exit(1);
}

if (!fs.existsSync(FALLBACK_FILE)) {
  console.log("No local fallback file found. Nothing to migrate.");
  process.exit(0);
}
let local;
try {
  local = JSON.parse(fs.readFileSync(FALLBACK_FILE, "utf8"));
} catch (err) {
  console.error("The fallback file is not valid JSON:", err.message);
  process.exit(1);
}
if (!Array.isArray(local) || local.length === 0) {
  console.log("The fallback file is empty. Nothing to migrate.");
  process.exit(0);
}

const remote = await (await fetch(`${URL_BASE}/rest/v1/event_attendance_requests?select=id,email,event_name,status`, { headers })).json();
const remoteIds = new Set(remote.map((r) => r.id));
const remoteOpen = new Set(remote.filter((r) => r.status !== "Rejected").map((r) => key(r.email, r.event_name)));

const profiles = await (await fetch(`${URL_BASE}/rest/v1/alumni_profiles?select=id`, { headers })).json();
const profileIds = new Set(Array.isArray(profiles) ? profiles.map((p) => p.id) : []);

const plan = { insert: [], skipExisting: [], skipDuplicate: [], invalid: [] };
const seenOpen = new Set();
for (const r of local) {
  const row = {
    id: String(r.id || "").trim(),
    full_name: String(r.fullName || "").trim().replace(/\s+/g, " "),
    email: String(r.email || "").trim().toLowerCase(),
    college_name: String(r.collegeName || "PPG Institute of Technology").trim(),
    event_name: String(r.eventName || "").trim(),
    event_date: String(r.eventDate || "").trim(),
    event_time: String(r.eventTime || "").trim(),
    status: STATUSES.includes(r.status) ? r.status : "Pending",
    alumni_id: r.alumniId && profileIds.has(r.alumniId) ? r.alumniId : null,
    match_status: MATCHES.includes(r.matchStatus) ? r.matchStatus : "unmatched",
    admin_notes: r.adminNotes || null,
    reviewed_by: r.reviewedBy || null,
    reviewed_at: r.reviewedAt || null,
    created_at: r.createdAt || new Date().toISOString(),
    updated_at: r.updatedAt || r.createdAt || new Date().toISOString(),
  };
  if (!row.alumni_id && row.match_status !== "unmatched") row.match_status = "unmatched";
  const problems = [];
  if (!row.id) problems.push("missing id");
  if (row.full_name.length < 2) problems.push("name too short");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) problems.push("invalid email");
  if (row.event_name.length < 3) problems.push("event name too short");
  if (!row.event_date || !row.event_time) problems.push("missing event date/time");
  if (problems.length) {
    plan.invalid.push({ id: r.id, why: problems.join(", ") });
    continue;
  }
  if (remoteIds.has(row.id)) {
    plan.skipExisting.push(row.id);
    continue;
  }
  const k = key(row.email, row.event_name);
  if (row.status !== "Rejected" && (remoteOpen.has(k) || seenOpen.has(k))) {
    plan.skipDuplicate.push({ id: row.id, why: "an open request for this email + event already exists" });
    continue;
  }
  if (row.status !== "Rejected") seenOpen.add(k);
  plan.insert.push(row);
}

console.log(`Local fallback requests : ${local.length}`);
console.log(`Already in Supabase     : ${plan.skipExisting.length}`);
console.log(`To insert               : ${plan.insert.length}`);
console.log(`Skipped (duplicate)     : ${plan.skipDuplicate.length}`);
console.log(`Invalid (left untouched): ${plan.invalid.length}`);
for (const i of plan.invalid) console.log(`  - ${i.id}: ${i.why}`);
for (const d of plan.skipDuplicate) console.log(`  - ${d.id}: ${d.why}`);

if (!APPLY) {
  console.log("\nDry run only. Re-run with --apply to migrate.");
  process.exit(0);
}

fs.mkdirSync(BACKUP_DIR, { recursive: true });
const backup = path.join(BACKUP_DIR, `event-attendance-requests.${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
fs.copyFileSync(FALLBACK_FILE, backup);
console.log(`\nBackup written: ${path.relative(ROOT, backup)}`);

let inserted = 0;
let failed = 0;
for (const row of plan.insert) {
  const res = await fetch(`${URL_BASE}/rest/v1/event_attendance_requests`, {
    method: "POST",
    headers: { ...headers, Prefer: "resolution=ignore-duplicates,return=minimal" },
    body: JSON.stringify(row),
  });
  if (res.ok) {
    inserted++;
  } else {
    failed++;
    console.error(`  x ${row.id}: ${res.status} ${(await res.text()).slice(0, 160)}`);
  }
}

// Verify: every migrated id must now be readable
const after = await (await fetch(`${URL_BASE}/rest/v1/event_attendance_requests?select=id`, { headers })).json();
const afterIds = new Set(after.map((r) => r.id));
const missing = plan.insert.filter((r) => !afterIds.has(r.id));
console.log(`Inserted: ${inserted}, failed: ${failed}, verified present in Supabase: ${plan.insert.length - missing.length}/${plan.insert.length}`);
if (failed || missing.length) {
  console.error("Some requests were not migrated. The local file and backup are untouched; fix the errors above and re-run.");
  process.exit(1);
}
console.log("Migration complete. The local fallback file was left in place.");
