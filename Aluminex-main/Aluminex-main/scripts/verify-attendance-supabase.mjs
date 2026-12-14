// End-to-end verification of the attendance system against the REAL Supabase database (through the running app).
//
//   1. run supabase_attendance_migration.sql in the Supabase SQL editor
//   2. start the app:           npm run build && npx next start -p 3000
//   3. node scripts/verify-attendance-supabase.mjs [baseUrl]      (default http://localhost:3000/alumnex)
//
// It creates ONE temporary alumni profile and a few requests (clearly named "Zz Verify ..."), checks rejected-only
// deletion, admin authorization, counters, duplicate prevention (API and database constraints) and the +0.5 reward,
// then removes everything it created. Secrets are read from .env.local and never printed.

import fs from "fs";
import path from "path";

const BASE = (process.argv[2] || "http://localhost:3000/alumnex").replace(/\/$/, "");

function loadEnv() {
  const env = { ...process.env };
  try {
    for (const line of fs.readFileSync(path.join(process.cwd(), ".env.local"), "utf8").split(/\r?\n/)) {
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
if (!SB || !KEY) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY (.env.local).");
  process.exit(1);
}
const sbHeaders = { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };
const sb = async (method, pathAndQuery, body, extra = {}) => {
  const r = await fetch(`${SB}/rest/v1/${pathAndQuery}`, { method, headers: { ...sbHeaders, ...extra }, body: body ? JSON.stringify(body) : undefined });
  let data = null;
  const text = await r.text();
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return [r.status, data];
};
const api = async (method, p, body, token) => {
  const r = await fetch(BASE + p, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}`, "x-admin-token": token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await r.json(); } catch { /* not json */ }
  return [r.status, data];
};

let failures = 0;
const check = (label, cond, detail = "") => {
  if (!cond) failures++;
  console.log(`${cond ? "PASS" : "FAIL"}  ${label}${cond ? "" : "  -> " + detail}`);
};

// ---- 0. schema present? ----
const [s1, t1] = await sb("GET", "event_attendance_requests?select=id&limit=1");
const [s2, t2] = await sb("GET", "event_attendance_rewards?select=id&limit=1");
const [s3, t3] = await sb("GET", "alumni_profiles?select=id,email,participated_events&limit=1");
if (s1 !== 200 || s2 !== 200 || s3 !== 200) {
  console.error("The database is not migrated yet:");
  if (s1 !== 200) console.error("  - event_attendance_requests:", JSON.stringify(t1).slice(0, 120));
  if (s2 !== 200) console.error("  - event_attendance_rewards:", JSON.stringify(t2).slice(0, 120));
  if (s3 !== 200) console.error("  - alumni_profiles (email / participated_events):", JSON.stringify(t3).slice(0, 120));
  console.error("\nRun supabase_attendance_migration.sql in the Supabase SQL editor, then re-run this script.");
  process.exit(2);
}
console.log("Schema OK (attendance tables + alumni_profiles.email / participated_events present)\n");

const stamp = Date.now();
const PROFILE_ID = `zz-verify-${stamp}`;
const EMAIL = `zz-verify-${stamp}@example.invalid`;
const NAME = "Zz Verify Person";
const created = { requests: [], profile: PROFILE_ID };

try {
  const [, login] = await api("POST", "/api/admin/login", { password: env.ADMIN_PASSWORD || "alumni2026" });
  const token = login?.token;
  check("admin login returns a session token", Boolean(token), JSON.stringify(login));

  // ---- profile with email ----
  const profile = {
    id: PROFILE_ID, rank: 99, name: NAME, email: EMAIL, avatarUrl: "x", fallbackInitials: "ZV", collegeId: "ppgit",
    collegeName: "PPG Institute of Technology", collegeShort: "PPGIT", degree: "B.E.", batchYear: "2020", currentRole: "QA",
    company: "Verify", location: "CBE", domain: "FinTech", overallScore: 70, starRating: 7, participatedEvents: [],
    scorecard: { leadershipInnovation: 20, mentorshipContribution: 20, industryImpact: 20, almaMaterSupport: 10 },
    endorsement: { quote: "q", endorsedBy: "e", designation: "d", date: "d" }, bio: "temporary verification profile",
    careerMilestones: [], mentorshipAvailable: false, mentorshipAreas: [], featured: false, approvalStatus: "approved",
  };
  const [ps] = await api("POST", "/api/admin/sync", { action: "save_alumni", payload: profile }, token);
  check("alumni profile saved through the admin API", ps === 200, ps);
  const [, prow] = await sb("GET", `alumni_profiles?id=eq.${PROFILE_ID}&select=email,star_rating`);
  check("profile email stored lowercase in Supabase", prow?.[0]?.email === EMAIL.toLowerCase(), JSON.stringify(prow));

  // ---- submit + storage + normalisation ----
  const submit = (fullName, email, ev) =>
    api("POST", "/api/events/attendance", { fullName, email, collegeName: "PPG Institute of Technology", eventName: ev, eventDate: "2026-12-01", eventTime: "5:00 PM IST" });
  const [a1, ok1] = await submit("  zz   VERIFY person ", EMAIL.toUpperCase(), "Zz Verify Event A");
  check("public submission accepted", a1 === 200 && ok1?.success, JSON.stringify(ok1));
  created.requests.push(ok1?.requestId);
  const [, row1] = await sb("GET", `event_attendance_requests?id=eq.${ok1?.requestId}&select=*`);
  check("request stored in Supabase with normalised name + email", row1?.[0]?.full_name === "zz VERIFY person" && row1?.[0]?.email === EMAIL.toLowerCase(), JSON.stringify(row1?.[0]));
  check("verified request linked to the profile", row1?.[0]?.alumni_id === PROFILE_ID && row1?.[0]?.match_status === "matched", JSON.stringify(row1?.[0]));

  // ---- Row Level Security: the public anon key must not read or write attendance data ----
  const ANON = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (ANON) {
    const anonH = { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" };
    const anonRead = await (await fetch(`${SB}/rest/v1/event_attendance_requests?select=id,email`, { headers: anonH })).json().catch(() => null);
    check("RLS: anon key cannot read attendance requests", Array.isArray(anonRead) ? anonRead.length === 0 : true, JSON.stringify(anonRead).slice(0, 120));
    const anonLedger = await (await fetch(`${SB}/rest/v1/event_attendance_rewards?select=id`, { headers: anonH })).json().catch(() => null);
    check("RLS: anon key cannot read the reward ledger", Array.isArray(anonLedger) ? anonLedger.length === 0 : true, JSON.stringify(anonLedger).slice(0, 120));
    const anonWrite = await fetch(`${SB}/rest/v1/event_attendance_requests`, {
      method: "POST", headers: anonH,
      body: JSON.stringify({ id: `zz-anon-${stamp}`, full_name: "Anon", email: `anon-${stamp}@example.invalid`, event_name: "Anon Event", event_date: "x", event_time: "x" }),
    });
    check("RLS: anon key cannot insert attendance requests (401/403)", anonWrite.status === 401 || anonWrite.status === 403, anonWrite.status);
    const anonLedgerWrite = await fetch(`${SB}/rest/v1/event_attendance_rewards`, {
      method: "POST", headers: anonH, body: JSON.stringify({ alumni_id: PROFILE_ID, event_name: "x", event_name_normalized: "x" }),
    });
    check("RLS: anon key cannot write the reward ledger (401/403)", anonLedgerWrite.status === 401 || anonLedgerWrite.status === 403, anonLedgerWrite.status);
    const anonRpc = await fetch(`${SB}/rest/v1/rpc/process_event_attendance_approval`, { method: "POST", headers: anonH, body: JSON.stringify({ p_request_id: "x", p_admin_id: "x" }) });
    check("no approval function is exposed to the anon key (404)", anonRpc.status === 404, anonRpc.status);
    await sb("DELETE", `event_attendance_requests?id=eq.zz-anon-${stamp}`);
  } else {
    console.log("SKIP  RLS checks (NEXT_PUBLIC_SUPABASE_ANON_KEY not set)");
  }

  // ---- duplicate prevention (API + database) ----
  const [d1] = await submit("Zz Verify Person", EMAIL, "  zz verify EVENT a ");
  check("duplicate email + event rejected by the API (409)", d1 === 409, d1);
  const [d2] = await sb("POST", "event_attendance_requests", {
    id: `zz-dup-${stamp}`, full_name: NAME, email: EMAIL, event_name: "zz verify event a", event_date: "x", event_time: "x", status: "Pending",
  });
  check("duplicate email + event rejected by the DATABASE unique index (409)", d2 === 409, d2);

  // ---- verification rules ----
  const [, ok2] = await submit("Somebody Else", EMAIL, "Zz Verify Event B");
  created.requests.push(ok2?.requestId);
  const [m1, mm] = await api("POST", "/api/admin/attendance-requests", { action: "approve", requestId: ok2?.requestId }, token);
  check("name mismatch cannot be approved (422)", m1 === 422 && mm?.code === "NAME_MISMATCH", `${m1} ${JSON.stringify(mm)}`);
  const [, ok3] = await submit(NAME, `nobody-${stamp}@example.invalid`, "Zz Verify Event C");
  created.requests.push(ok3?.requestId);
  const [m2, um] = await api("POST", "/api/admin/attendance-requests", { action: "approve", requestId: ok3?.requestId }, token);
  check("unknown email cannot be approved (422)", m2 === 422 && um?.code === "EMAIL_NOT_FOUND", `${m2} ${JSON.stringify(um)}`);
  const [na] = await api("POST", "/api/admin/attendance-requests", { action: "approve", requestId: ok1?.requestId });
  check("approval without admin session is refused (401)", na === 401, na);

  // ---- approval: exactly +0.5, once ----
  const [ap, apd] = await api("POST", "/api/admin/attendance-requests", { action: "approve", requestId: ok1?.requestId }, token);
  check("verified approval succeeds with exactly +0.5", ap === 200 && apd?.newRating === 7.5 && apd?.starBonusAwarded === 0.5, JSON.stringify(apd));
  const [, after] = await sb("GET", `alumni_profiles?id=eq.${PROFILE_ID}&select=star_rating,participated_events`);
  check("rating persisted in Supabase (7.0 -> 7.5)", Number(after?.[0]?.star_rating) === 7.5, JSON.stringify(after));
  const [ap2, apd2] = await api("POST", "/api/admin/attendance-requests", { action: "approve", requestId: ok1?.requestId }, token);
  check("second approval of the same request pays nothing", ap2 === 200 && apd2?.alreadyProcessed === true, JSON.stringify(apd2));
  const [, led] = await sb("GET", `event_attendance_rewards?alumni_id=eq.${PROFILE_ID}&select=id,event_name_normalized`);
  check("exactly one ledger row", led?.length === 1, JSON.stringify(led));
  const [d3] = await sb("POST", "event_attendance_rewards", { alumni_id: PROFILE_ID, event_name: "Zz Verify Event A", event_name_normalized: "zz verify event a" });
  check("ledger unique constraint blocks a second reward for the same event (409)", d3 === 409, d3);
  const [, after2] = await sb("GET", `alumni_profiles?id=eq.${PROFILE_ID}&select=star_rating`);
  check("rating still 7.5 after duplicate attempts", Number(after2?.[0]?.star_rating) === 7.5, JSON.stringify(after2));

  // ---- reject + counters + deletion rules ----
  const [rj] = await api("POST", "/api/admin/attendance-requests", { action: "reject", requestId: ok2?.requestId }, token);
  check("rejecting a pending request works", rj === 200, rj);
  const [rja] = await api("POST", "/api/admin/attendance-requests", { action: "reject", requestId: ok1?.requestId }, token);
  check("an Approved request cannot be rejected afterwards (409)", rja === 409, rja);

  const countsFromApi = async () => {
    const [, list] = await api("GET", "/api/admin/attendance-requests", null, token);
    const mine = (list?.requests || []).filter((r) => created.requests.includes(r.id));
    return { all: list?.requests || [], mine, fromSupabase: list?.fromSupabase };
  };
  const [, sbAll] = await sb("GET", "event_attendance_requests?select=id,status");
  const apiList = await countsFromApi();
  check("admin list is served from Supabase", apiList.fromSupabase === true);
  const tally = (rows) => ["Pending", "Approved", "Rejected"].map((s) => rows.filter((r) => r.status === s).length).join("/");
  check("admin counters (pending/approved/rejected) equal the Supabase tallies", tally(apiList.all) === tally(sbAll), `${tally(apiList.all)} vs ${tally(sbAll)}`);

  const [dnA] = await api("DELETE", `/api/admin/attendance-requests?id=${ok2?.requestId}`);
  check("delete without admin session is refused (401)", dnA === 401, dnA);
  const [dP, dPd] = await api("DELETE", `/api/admin/attendance-requests?id=${ok3?.requestId}`, null, token);
  check("a Pending request cannot be deleted (409)", dP === 409 && dPd?.code === "ONLY_REJECTED_CAN_BE_DELETED", `${dP} ${JSON.stringify(dPd)}`);
  const [dA] = await api("DELETE", `/api/admin/attendance-requests?id=${ok1?.requestId}`, null, token);
  check("an Approved request cannot be deleted (409)", dA === 409, dA);
  const [dDb] = await sb("DELETE", `event_attendance_requests?id=eq.${ok3?.requestId}&status=eq.Rejected`);
  const [, still] = await sb("GET", `event_attendance_requests?id=eq.${ok3?.requestId}&select=id`);
  check("even a direct database delete filtered on Rejected leaves the Pending row alone", still?.length === 1, `${dDb} ${JSON.stringify(still)}`);
  const [dR, dRd] = await api("DELETE", `/api/admin/attendance-requests?id=${ok2?.requestId}`, null, token);
  check("a Rejected request is deleted (200)", dR === 200 && dRd?.success, `${dR} ${JSON.stringify(dRd)}`);
  const [, gone] = await sb("GET", `event_attendance_requests?id=eq.${ok2?.requestId}&select=id`);
  check("deleted row is gone from Supabase", gone?.length === 0, JSON.stringify(gone));
  const [dR2] = await api("DELETE", `/api/admin/attendance-requests?id=${ok2?.requestId}`, null, token);
  check("deleting it again returns 404", dR2 === 404, dR2);
  const [d404] = await api("DELETE", "/api/admin/attendance-requests?id=zz-does-not-exist", null, token);
  check("unknown id returns 404", d404 === 404, d404);
  const [d400] = await api("DELETE", "/api/admin/attendance-requests", null, token);
  check("missing id returns 400", d400 === 400, d400);
  const [, sbAfter] = await sb("GET", "event_attendance_requests?select=id,status");
  const apiAfter = await countsFromApi();
  check("counters still equal Supabase after the deletion", tally(apiAfter.all) === tally(sbAfter), `${tally(apiAfter.all)} vs ${tally(sbAfter)}`);
  // ---- legacy email adoption: an email that exists ONLY in the local fallback file (the "Unmatched Email" bug) ----
  const LEGACY_ID = `zz-legacy-${stamp}`;
  const LEGACY_EMAIL = `zz-legacy-${stamp}@example.invalid`;
  created.legacy = LEGACY_ID;
  const emailFile = path.join(process.cwd(), "server", "data", "alumni-emails.json");
  const [lp] = await sb("POST", "alumni_profiles", {
    id: LEGACY_ID, name: "Zz Legacy Person", avatar_url: "x", fallback_initials: "ZL", college_id: "ppgit", degree: "B.E.", batch_year: "2020",
    current_role: "QA", company: "Verify", domain: "FinTech", star_rating: 7, approval_status: "approved",
  });
  check("legacy profile (no email in the database) created", lp === 201, lp);
  let map = {};
  try { map = JSON.parse(fs.readFileSync(emailFile, "utf8")); } catch { /* none yet */ }
  map[LEGACY_ID] = LEGACY_EMAIL;
  fs.mkdirSync(path.dirname(emailFile), { recursive: true });
  fs.writeFileSync(emailFile, JSON.stringify(map, null, 2));
  const [, lreq] = await submit("zz  LEGACY person", LEGACY_EMAIL.toUpperCase(), "Zz Legacy Event");
  created.requests.push(lreq?.requestId);
  const [, llist] = await api("GET", "/api/admin/attendance-requests", null, token);
  const lrow = (llist?.requests || []).find((r) => r.id === lreq?.requestId);
  check("request from a legacy (local-only) email is verified, not 'Unmatched Email'", lrow?.verification?.status === "verified" && lrow?.alumniId === LEGACY_ID, JSON.stringify(lrow?.verification));
  const [, lsb] = await sb("GET", `alumni_profiles?id=eq.${LEGACY_ID}&select=email`);
  check("the email was adopted into Supabase (lowercase)", lsb?.[0]?.email === LEGACY_EMAIL, JSON.stringify(lsb));
  let afterMap = {};
  try { afterMap = JSON.parse(fs.readFileSync(emailFile, "utf8")); } catch { /* file removed */ }
  check("the local fallback entry was removed after adoption", !(LEGACY_ID in afterMap), JSON.stringify(afterMap));
  const [lap, lapd] = await api("POST", "/api/admin/attendance-requests", { action: "approve", requestId: lreq?.requestId }, token);
  check("that request can be approved (+0.5, 7.0 -> 7.5)", lap === 200 && lapd?.newRating === 7.5, `${lap} ${JSON.stringify(lapd)}`);
} finally {
  // ---- cleanup of everything this script created ----
  if (created.legacy) {
    await sb("DELETE", `event_attendance_rewards?alumni_id=eq.${created.legacy}`);
    await sb("DELETE", `alumni_profiles?id=eq.${created.legacy}`);
    try {
      const f = path.join(process.cwd(), "server", "data", "alumni-emails.json");
      const m = JSON.parse(fs.readFileSync(f, "utf8"));
      delete m[created.legacy];
      if (Object.keys(m).length === 0) fs.unlinkSync(f); else fs.writeFileSync(f, JSON.stringify(m, null, 2));
    } catch { /* nothing to clean */ }
  }
  for (const id of created.requests.filter(Boolean)) await sb("DELETE", `event_attendance_requests?id=eq.${id}`);
  await sb("DELETE", `event_attendance_requests?id=eq.zz-dup-${stamp}`);
  await sb("DELETE", `event_attendance_rewards?alumni_id=eq.${PROFILE_ID}`);
  await sb("DELETE", `scorecards?alumni_id=eq.${PROFILE_ID}`);
  await sb("DELETE", `college_endorsements?alumni_id=eq.${PROFILE_ID}`);
  await sb("DELETE", `career_milestones?alumni_id=eq.${PROFILE_ID}`);
  await sb("DELETE", `alumni_profiles?id=eq.${PROFILE_ID}`);
  console.log("\nCleanup done (temporary profile, requests and ledger rows removed).");
}

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
