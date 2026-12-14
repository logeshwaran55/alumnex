import { NextResponse } from "next/server";
import { turso } from "@/lib/turso";

export const dynamic = "force-dynamic";

const TABLES = ["staff_tributes", "events", "alumni_profiles", "news_items", "alumni_articles", "footer", "hero"];

/**
 * GET /api/changes — tiny change-feed used by the browser to refresh live data (replaces websocket push).
 * Returns one opaque version string per table (row count + latest updated_at). No row data is exposed.
 */
export async function GET() {
  if (!turso) return NextResponse.json({ success: false, versions: {} }, { status: 503 });
  const versions: Record<string, string> = {};
  await Promise.all(
    TABLES.map(async (t) => {
      try {
        const r = await turso!.execute(`SELECT COUNT(*) AS c, MAX(updated_at) AS m FROM "${t}"`);
        const row: any = r.rows[0];
        versions[t] = `${row?.c ?? 0}|${row?.m ?? ""}`;
      } catch {
        try {
          const r = await turso!.execute(`SELECT COUNT(*) AS c FROM "${t}"`);
          versions[t] = `${(r.rows[0] as any)?.c ?? 0}|`;
        } catch {
          versions[t] = "";
        }
      }
    })
  );
  return NextResponse.json({ success: true, versions }, { headers: { "Cache-Control": "no-store" } });
}
