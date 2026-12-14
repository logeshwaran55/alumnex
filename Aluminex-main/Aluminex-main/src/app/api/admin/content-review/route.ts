import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminAuth } from "@/lib/auth";
import { turso } from "@/lib/turso";

/**
 * Admin moderation of user submissions (Alumni Directory, Articles, News, Events, Tributes) — stored in Turso.
 *
 *   GET  /api/admin/content-review[?status=pending|approved|rejected|all]  list user-submitted items (owner_id set)
 *   POST { category, id, action: "approve" | "reject" }                    moderate one item
 *   PUT  (setup)  verifies the moderation columns exist (they are part of turso_schema.sql)
 */

const TABLES: Record<string, { table: string; title: (r: any) => string; subtitle: (r: any) => string }> = {
  alumni: { table: "alumni_profiles", title: (r) => r.name, subtitle: (r) => `${r.current_role || ""} • ${r.company || ""}` },
  article: { table: "alumni_articles", title: (r) => r.title, subtitle: (r) => `${r.domain || ""} • ${r.author_name || ""}` },
  news: { table: "news_items", title: (r) => r.title, subtitle: (r) => `${r.category || ""} • ${r.date || ""}` },
  event: { table: "events", title: (r) => r.title, subtitle: (r) => `${r.type || ""} • ${r.event_date || ""}` },
  tribute: { table: "staff_tributes", title: (r) => r.professor_name, subtitle: (r) => `${r.professor_title || ""} • by ${r.author_name || ""}` },
};

const unauthorized = () =>
  NextResponse.json({ success: false, error: "Unauthorized: Valid administrative session required." }, { status: 401 });

async function columnsReady(): Promise<boolean> {
  if (!turso) return false;
  try {
    const probes = await Promise.all(
      Object.values(TABLES).map(async ({ table }) => {
        const info = await turso!.execute(`PRAGMA table_info("${table}")`);
        const have = new Set(info.rows.map((r: any) => String(r.name)));
        return ["id", "owner_id", "approval_status", "submitted_at"].every((c) => have.has(c));
      })
    );
    return probes.every(Boolean);
  } catch {
    return false;
  }
}

async function ownerNames(ids: string[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  if (ids.length === 0 || !turso) return out;
  try {
    const res = await turso.execute({
      sql: `SELECT id, name, username FROM alumnex_users WHERE id IN (${ids.map(() => "?").join(",")})`,
      args: ids,
    });
    for (const u of res.rows as any[]) out[String(u.id)] = `${u.name} (@${u.username})`;
  } catch {
    // names are cosmetic
  }
  return out;
}

export async function GET(req: NextRequest) {
  if (!verifyAdminAuth(req)) return unauthorized();
  try {
    if (!turso) return NextResponse.json({ success: true, migrated: false, tokenConfigured: true, items: [] });
    const status = new URL(req.url).searchParams.get("status") || "pending";
    const ready = await columnsReady();
    if (!ready) return NextResponse.json({ success: true, migrated: false, tokenConfigured: true, items: [] });

    const items: any[] = [];
    for (const [category, def] of Object.entries(TABLES)) {
      const res = await turso.execute({
        sql: `SELECT * FROM "${def.table}" WHERE owner_id IS NOT NULL${status === "all" ? "" : " AND approval_status = ?"} ORDER BY submitted_at DESC`,
        args: status === "all" ? [] : [status],
      });
      for (const r of res.rows as any[]) {
        items.push({
          category, id: r.id, title: def.title(r), subtitle: def.subtitle(r), status: r.approval_status,
          submittedAt: r.submitted_at, ownerId: r.owner_id, summary: String(r.abstract || r.summary || r.description || r.tribute_story || r.bio || "").slice(0, 280),
        });
      }
    }
    const names = await ownerNames([...new Set(items.map((i) => String(i.ownerId)))]);
    for (const i of items) i.ownerName = names[i.ownerId] || i.ownerId;
    items.sort((a, b) => String(b.submittedAt || "").localeCompare(String(a.submittedAt || "")));
    return NextResponse.json({ success: true, migrated: true, tokenConfigured: true, items });
  } catch (err) {
    console.error("GET /api/admin/content-review error:", err);
    return NextResponse.json({ success: false, error: "Could not load submissions." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!verifyAdminAuth(req)) return unauthorized();
  try {
    const { category, id, action } = await req.json();
    const def = TABLES[String(category)];
    if (!def || !id || (action !== "approve" && action !== "reject")) {
      return NextResponse.json({ success: false, error: "category, id and action (approve|reject) are required." }, { status: 400 });
    }
    if (!turso) return NextResponse.json({ success: false, error: "Turso database is not configured." }, { status: 503 });
    const res = await turso.execute({
      sql: `UPDATE "${def.table}" SET approval_status = ?, updated_at = datetime('now') WHERE id = ?`,
      args: [action === "approve" ? "approved" : "rejected", String(id)],
    });
    if ((res.rowsAffected || 0) === 0) return NextResponse.json({ success: false, error: "Submission not found." }, { status: 404 });
    try {
      for (const p of ["/", "/directory", "/articles", "/news", "/events", "/tributes"]) revalidatePath(p);
    } catch {
      // best effort
    }
    return NextResponse.json({ success: true, status: action === "approve" ? "approved" : "rejected" });
  } catch (err) {
    console.error("POST /api/admin/content-review error:", err);
    return NextResponse.json({ success: false, error: "Something went wrong." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  if (!verifyAdminAuth(req)) return unauthorized();
  if (await columnsReady()) return NextResponse.json({ success: true, alreadyReady: true, message: "The database is already set up." });
  return NextResponse.json(
    { success: false, error: "The moderation columns are missing in Turso. Apply turso_schema.sql." },
    { status: 500 }
  );
}
