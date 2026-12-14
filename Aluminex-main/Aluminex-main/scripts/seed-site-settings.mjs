// Additive, idempotent: creates site_settings and seeds missing rows from the bundled JSON files. Never overwrites existing rows.
import fs from "fs";
import { createClient } from "@libsql/client";
const env = {};
for (const l of fs.readFileSync(".env.local", "utf8").split("\n")) { const t = l.trim(); if (!t || t[0] === "#") continue; const i = t.indexOf("="); if (i > 0) env[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, ""); }
const db = createClient({ url: env.TURSO_DATABASE_URL, authToken: env.TURSO_AUTH_TOKEN });
await db.execute("CREATE TABLE IF NOT EXISTS site_settings (id TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at TEXT DEFAULT (datetime('now')))");
for (const [key, file] of [["faculty_spotlight", "src/data/faculty-spotlight.json"], ["articles_hero", "src/data/articles-hero.json"]]) {
  const ex = await db.execute({ sql: "SELECT 1 FROM site_settings WHERE id = ?", args: [key] });
  if (ex.rows.length) { console.log(key, "exists - skipped"); continue; }
  if (!fs.existsSync(file)) { console.log(key, "no file - skipped"); continue; }
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  await db.execute({ sql: "INSERT INTO site_settings (id, data) VALUES (?, ?)", args: [key, JSON.stringify(data)] });
  console.log(key, "seeded from", file);
}
console.log((await db.execute("SELECT id, length(data) len FROM site_settings")).rows);
