import fs from "fs";
import path from "path";
import { put } from "@vercel/blob";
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

const token = process.env.BLOB_READ_WRITE_TOKEN;

async function testBlobUpload() {
  console.log("1. Testing Vercel Blob connectivity...");
  if (!token) {
    throw new Error("BLOB_READ_WRITE_TOKEN is missing in .env.local");
  }

  const testBuffer = Buffer.from("Alumnex Media Store - Verified Active");
  const testBlob = await put("system/connectivity-check.txt", testBuffer, {
    access: "public",
    token,
    allowOverwrite: true,
  });

  console.log(`✓ Vercel Blob store verified! Connectivity check URL: ${testBlob.url}\n`);
}

async function migrateTableImages(table, idCol, imgCol, folder) {
  const res = await db.execute(`SELECT ${idCol}, ${imgCol} FROM ${table} WHERE ${imgCol} IS NOT NULL`);
  let migratedCount = 0;

  for (const row of res.rows) {
    const id = row[idCol];
    const val = row[imgCol];

    if (typeof val === "string" && (val.startsWith("data:image/") || val.includes("supabase.co/storage/"))) {
      try {
        let buffer;
        let ext = "jpg";

        if (val.startsWith("data:image/")) {
          const match = val.match(/^data:image\/([a-zA-Z+]+);base64,(.+)$/);
          if (match) {
            ext = match[1].replace("+xml", "");
            buffer = Buffer.from(match[2], "base64");
          }
        } else {
          const fetchRes = await fetch(val);
          buffer = Buffer.from(await fetchRes.arrayBuffer());
        }

        if (buffer) {
          const filename = `${folder}/${id}-${Date.now()}.${ext}`;
          const blob = await put(filename, buffer, {
            access: "public",
            token,
          });

          await db.execute({
            sql: `UPDATE ${table} SET ${imgCol} = ? WHERE ${idCol} = ?`,
            args: [blob.url, id],
          });

          console.log(`  ✓ Migrated ${table}.${imgCol} (${id}) -> ${blob.url}`);
          migratedCount++;
        }
      } catch (err) {
        console.warn(`  ⚠️ Failed to migrate ${table}.${id}:`, err.message);
      }
    }
  }

  console.log(`✓ ${table}: ${migratedCount} remote/base64 images converted to Vercel Blob.`);
}

async function run() {
  console.log("🚀 Starting Vercel Blob Media Verification & Migration...\n");
  await testBlobUpload();

  console.log("2. Checking database tables for remote/base64 media...");
  await migrateTableImages("alumni_profiles", "id", "avatar_url", "avatars");
  await migrateTableImages("staff_tributes", "id", "throwback_photo_url", "tributes");
  await migrateTableImages("staff_tributes", "id", "author_avatar", "tributes/authors");
  await migrateTableImages("news_items", "id", "image_url", "news");
  await migrateTableImages("alumni_articles", "id", "cover_image", "articles");

  console.log("\n🎉 Vercel Blob media processing complete!");
}

run().catch((err) => {
  console.error("Blob verification/migration failed:", err);
  process.exit(1);
});
