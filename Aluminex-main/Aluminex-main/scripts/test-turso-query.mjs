import fs from "fs";
import path from "path";
import { createClient } from "@libsql/client";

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

const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function run() {
  console.log("Testing Turso queries...");
  const { rows } = await db.execute(`
    SELECT a.*, 
           s.leadership_innovation, s.mentorship_contribution, s.industry_impact, s.alma_mater_support,
           e.quote, e.endorsed_by, e.designation, e.date as endorsement_date
    FROM alumni_profiles a
    LEFT JOIN scorecards s ON a.id = s.alumni_id
    LEFT JOIN college_endorsements e ON a.id = e.alumni_id
    ORDER BY a.rank ASC
  `);

  console.log(`✓ Retrieved ${rows.length} alumni from Turso!`);
  for (const r of rows) {
    console.log(`  - [Rank ${r.rank}] ${r.name} (${r.company}) | Star: ${r.star_rating} | Score: ${r.overall_score}`);
  }

  const tributes = await db.execute("SELECT COUNT(*) as count FROM staff_tributes");
  console.log(`✓ Staff Tributes in Turso: ${tributes.rows[0].count}`);

  const jobs = await db.execute("SELECT COUNT(*) as count FROM job_referrals");
  console.log(`✓ Job Referrals in Turso: ${jobs.rows[0].count}`);

  const events = await db.execute("SELECT COUNT(*) as count FROM events");
  console.log(`✓ Events in Turso: ${events.rows[0].count}`);

  const news = await db.execute("SELECT COUNT(*) as count FROM news_items");
  console.log(`✓ News in Turso: ${news.rows[0].count}`);

  const articles = await db.execute("SELECT COUNT(*) as count FROM alumni_articles");
  console.log(`✓ Articles in Turso: ${articles.rows[0].count}`);
}

run().catch(console.error);
