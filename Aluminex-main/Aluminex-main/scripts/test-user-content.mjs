// End-to-end test of logged-in content submission for the five categories
// (Alumni Directory, Articles, News, Events, Tributes) against the running app + the real Supabase database.
//
//   1. run supabase_user_content_migration.sql (Admin -> User Submissions -> "Set up database", or the SQL editor)
//   2. npm run build && npx next start -p 3000
//   3. node scripts/test-user-content.mjs [baseUrl]        (default http://localhost:3000/alumnex)
//
// Creates two temporary accounts and a few "Zz Test" items, then removes everything it created.
// Secrets are read from .env.local and never printed.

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
const ANON = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!SB || !KEY) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY (.env.local).");
  process.exit(1);
}
const svc = { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };
const sb = async (method, q, body, h = svc) => {
  const r = await fetch(`${SB}/rest/v1/${q}`, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return [r.status, data];
};
const api = async (method, p, body, token, extra = {}) => {
  const r = await fetch(BASE + p, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...extra },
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

const TABLES = { alumni: "alumni_profiles", article: "alumni_articles", news: "news_items", event: "events", tribute: "staff_tributes" };

// ---- schema ready? ----
const notReady = [];
for (const [cat, table] of Object.entries(TABLES)) {
  const [s] = await sb("GET", `${table}?select=id,owner_id,approval_status&limit=1`);
  if (s !== 200) notReady.push(table);
}
if (notReady.length) {
  console.error("The database is not migrated for user content yet. Missing owner_id / approval_status on:", notReady.join(", "));
  console.error("Run supabase_user_content_migration.sql (Admin -> User Submissions -> Set up database), then re-run this test.");
  process.exit(2);
}
console.log("Schema OK (owner_id + approval_status on all five tables)\n");

const stamp = Date.now();
const createdUsers = [];
const created = { article: [], news: [], event: [], tribute: [], alumni: [] };

const register = async (tag) => {
  const username = `zz.test.${tag}.${stamp}`;
  const [, d] = await api("POST", "/api/users", { action: "register", name: `Zz Test ${tag}`, email: `${username}@example.invalid`, username, password: "secret123", batch: "2020" });
  if (d?.user?.id) createdUsers.push(d.user.id);
  const [, l] = await api("POST", "/api/users", { action: "login", identifier: username, password: "secret123" });
  return { id: d?.user?.id, username, token: l?.token, reg: d };
};

try {
  const [, login] = await api("POST", "/api/admin/login", { password: env.ADMIN_PASSWORD || "alumni2026" });
  const adminToken = login?.token;
  const adminHeaders = adminToken ? { "x-admin-token": adminToken } : {};
  const adminApi = (m, p, b) => api(m, p, b, adminToken);

  const A = await register("a");
  const B = await register("b");
  check("register + login return a signed session token", Boolean(A.token && B.token), JSON.stringify(A.reg).slice(0, 120));

  // ---- authentication is required everywhere ----
  const sample = {
    article: { title: "Zz Test Article Title", abstract: "A sufficiently long abstract for the temporary verification article.", authorName: "Zz Test A", domain: "DeepTech & AI" },
    news: { title: "Zz Test Headline Here", category: "Placement", summary: "A sufficiently long summary for the temporary verification news item." },
    event: { title: "Zz Test Event Title", type: "Reunion", date: "December 14, 2026", description: "A sufficiently long description for the temporary verification event." },
    tribute: { professorName: "Zz Test Professor", authorName: "Zz Test A", tributeStory: "A sufficiently long tribute story for the temporary verification tribute post." },
  };
  for (const cat of Object.keys(sample)) {
    const [s] = await api("POST", "/api/content", { category: cat, data: sample[cat] });
    check(`${cat}: upload without login is refused (401)`, s === 401, s);
  }
  const [forged] = await api("POST", "/api/content", { category: "news", data: sample.news }, "forged.token");
  check("a forged session token is refused (401)", forged === 401, forged);
  const [tampered] = await api("POST", "/api/content", { category: "news", data: sample.news }, A.token.slice(0, -3) + "xyz");
  check("a tampered session token is refused (401)", tampered === 401, tampered);
  const [alumniNoAuth] = await api("POST", "/api/alumni", { id: `custom-alumni-zz-${stamp}`, name: "Zz Test", email: `zz-${stamp}@example.invalid` });
  check("alumni: profile creation without login is refused (401)", alumniNoAuth === 401, alumniNoAuth);

  // ---- validation ----
  for (const [cat, bad] of [["article", { title: "x" }], ["news", { title: "Zz Test Headline Here", category: "Nope", summary: "A sufficiently long summary text." }], ["event", { title: "Zz Test Event Title", type: "Reunion", date: "", description: "A sufficiently long description text." }], ["tribute", { professorName: "Zz", tributeStory: "short" }]]) {
    const [s, d] = await api("POST", "/api/content", { category: cat, data: bad }, A.token);
    check(`${cat}: invalid input is rejected with a clear message (400)`, s === 400 && typeof d?.error === "string" && d.error.length > 5, `${s} ${JSON.stringify(d)}`);
  }

  // ---- create in every category as user A ----
  for (const cat of Object.keys(sample)) {
    const [s, d] = await api("POST", "/api/content", { category: cat, data: sample[cat] }, A.token);
    check(`${cat}: logged-in upload succeeds (pending)`, s === 200 && d?.success && d?.status === "pending", `${s} ${JSON.stringify(d)}`);
    if (d?.id) created[cat].push(d.id);
  }
  const profile = {
    id: `custom-alumni-zz-${stamp}`, name: "Zz Test Alumni", email: `zz-alumni-${stamp}@example.invalid`, collegeId: "ppgit", collegeName: "PPG Institute of Technology",
    collegeShort: "PPGIT", degree: "B.E.", batchYear: "2020", currentRole: "QA", company: "Verify", location: "CBE", domain: "FinTech", bio: "temporary",
  };
  const [as, ad] = await api("POST", "/api/alumni", profile, A.token);
  check("alumni: logged-in profile creation succeeds (pending)", as === 200 && ad?.success, `${as} ${JSON.stringify(ad)}`);
  if (as === 200) created.alumni.push(profile.id);

  // ---- ownership stored from the verified token, not the request ----
  for (const cat of Object.keys(TABLES)) {
    const id = created[cat][0];
    const [, rows] = await sb("GET", `${TABLES[cat]}?id=eq.${id}&select=owner_id,approval_status`);
    check(`${cat}: row is owned by the logged-in user and pending`, rows?.[0]?.owner_id === A.id && rows?.[0]?.approval_status === "pending", JSON.stringify(rows));
  }

  // ---- pending content is not public ----
  const [, pub] = await api("GET", "/api/admin/sync");
  const publicIds = new Set([...(pub?.articles || []), ...(pub?.news || []), ...(pub?.events || []), ...(pub?.tributes || []), ...(pub?.alumni || [])].map((x) => x.id));
  check("pending items are hidden from the public data feed", Object.values(created).flat().every((id) => !publicIds.has(id)), [...publicIds].filter((i) => Object.values(created).flat().includes(i)).join(","));
  if (ANON) {
    const anon = { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" };
    for (const cat of Object.keys(TABLES)) {
      const [, rows] = await sb("GET", `${TABLES[cat]}?id=eq.${created[cat][0]}&select=id`, undefined, anon);
      check(`RLS: anon key cannot read the pending ${cat}`, Array.isArray(rows) && rows.length === 0, JSON.stringify(rows));
    }
    for (const cat of Object.keys(TABLES)) {
      const [s] = await sb("POST", TABLES[cat], { id: `zz-anon-${cat}-${stamp}` }, anon);
      check(`RLS: anon key cannot insert into ${TABLES[cat]} (401/403)`, s === 401 || s === 403, s);
    }
  }

  // ---- "my submissions" and cross-user isolation ----
  const [, mineA] = await api("GET", "/api/content?mine=1", undefined, A.token);
  check("user A sees all 5 of their own submissions", mineA?.items?.length === 5 && mineA.items.every((i) => i.status === "pending"), JSON.stringify(mineA?.items?.map((i) => i.category)));
  const [, mineB] = await api("GET", "/api/content?mine=1", undefined, B.token);
  check("user B sees none of user A's content", mineB?.items?.length === 0, JSON.stringify(mineB));
  for (const cat of Object.keys(TABLES)) {
    const id = created[cat][0];
    const [e] = await api("PUT", "/api/content", { category: cat, id, data: cat === "alumni" ? { name: "Hacked", email: "hacked@example.invalid" } : sample[cat] }, B.token);
    const [d] = await api("DELETE", `/api/content?category=${cat}&id=${encodeURIComponent(id)}`, undefined, B.token);
    check(`${cat}: another user cannot edit or delete it (404/404)`, e === 404 && d === 404, `${e}/${d}`);
  }
  const [, still] = await sb("GET", `news_items?id=eq.${created.news[0]}&select=title`);
  check("the other user's attempts changed nothing", still?.[0]?.title === sample.news.title, JSON.stringify(still));

  // ---- admin moderation, then public visibility ----
  const [rs, rev] = await adminApi("GET", "/api/admin/content-review?status=pending");
  const mineIds = new Set(Object.values(created).flat());
  const pendingMine = (rev?.items || []).filter((i) => mineIds.has(i.id));
  check("admin sees all 5 pending submissions", rs === 200 && pendingMine.length === 5, `${rs} ${pendingMine.length}`);
  const [noAdmin] = await api("GET", "/api/admin/content-review?status=pending");
  check("moderation list needs an admin session (401)", noAdmin === 401, noAdmin);
  const [userAsAdmin] = await api("POST", "/api/admin/content-review", { category: "news", id: created.news[0], action: "approve" }, A.token);
  check("a normal user token cannot approve content (401)", userAsAdmin === 401, userAsAdmin);
  for (const it of pendingMine) {
    const [s] = await adminApi("POST", "/api/admin/content-review", { category: it.category, id: it.id, action: "approve" });
    check(`${it.category}: admin approval works`, s === 200, s);
  }
  const [, pub2] = await api("GET", "/api/admin/sync");
  const ids2 = new Set([...(pub2?.articles || []), ...(pub2?.news || []), ...(pub2?.events || []), ...(pub2?.tributes || []), ...(pub2?.alumni || [])].map((x) => x.id));
  for (const cat of Object.keys(TABLES)) {
    check(`${cat}: approved item now appears in its category`, ids2.has(created[cat][0]), "not in public feed");
  }

  // ---- edit own approved content => back to pending; delete own ----
  const [es, ed] = await api("PUT", "/api/content", { category: "news", id: created.news[0], data: { ...sample.news, title: "Zz Test Headline EDITED" } }, A.token);
  check("owner can edit their own item (goes back to pending)", es === 200 && ed?.status === "pending", `${es} ${JSON.stringify(ed)}`);
  const [, edited] = await sb("GET", `news_items?id=eq.${created.news[0]}&select=title,approval_status`);
  check("the edit is saved and re-moderated", edited?.[0]?.title === "Zz Test Headline EDITED" && edited?.[0]?.approval_status === "pending", JSON.stringify(edited));
  const [, pub3] = await api("GET", "/api/admin/sync");
  check("an edited item leaves the public feed until re-approved", !(pub3?.news || []).some((n) => n.id === created.news[0]));
  for (const cat of Object.keys(TABLES)) {
    const id = created[cat][0];
    const [s] = await api("DELETE", `/api/content?category=${cat}&id=${encodeURIComponent(id)}`, undefined, A.token);
    const [, gone] = await sb("GET", `${TABLES[cat]}?id=eq.${id}&select=id`);
    check(`${cat}: owner can delete their own item`, s === 200 && gone?.length === 0, `${s} ${JSON.stringify(gone)}`);
  }

  // ---- disabled accounts lose upload rights ----
  const [pt] = await adminApi("PATCH", "/api/users", { id: B.id, status: "disabled" });
  const [dis] = await api("POST", "/api/content", { category: "news", data: sample.news }, B.token);
  check("a disabled account can no longer upload (401)", pt === 200 && dis === 401, `${pt}/${dis}`);
} finally {
  for (const [cat, ids] of Object.entries(created)) for (const id of ids) await sb("DELETE", `${TABLES[cat]}?id=eq.${id}`);
  for (const id of createdUsers) await sb("DELETE", `alumnex_users?id=eq.${id}`);
  console.log("\nCleanup done (temporary accounts and items removed).");
}

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
