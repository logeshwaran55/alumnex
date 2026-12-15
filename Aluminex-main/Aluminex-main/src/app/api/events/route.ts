import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { tursoGetEvents } from "@/lib/tursoSync";
import { isTursoConfigured, turso } from "@/lib/turso";

export async function GET() {
  try {
    if (!isTursoConfigured) {
      return NextResponse.json({ success: false, error: "Turso database is not configured." }, { status: 503 });
    }
    const events = await tursoGetEvents("approved");
    return NextResponse.json({ success: true, events, source: "turso" });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, eventId, alumniName, email, batchYear } = body;

    if (action === "rsvp") {
      if (!turso) {
        return NextResponse.json({ success: false, error: "Turso database is not configured." }, { status: 503 });
      }
      if (!eventId) {
        return NextResponse.json({ success: false, error: "eventId is required." }, { status: 400 });
      }

      await turso.execute(
        "CREATE TABLE IF NOT EXISTS event_rsvps (id INTEGER PRIMARY KEY AUTOINCREMENT, event_id TEXT NOT NULL, alumni_name TEXT, email TEXT, batch_year TEXT, created_at TEXT DEFAULT (datetime('now')))"
      );
      await turso.execute({
        sql: "INSERT INTO event_rsvps (event_id, alumni_name, email, batch_year) VALUES (?, ?, ?, ?)",
        args: [String(eventId), alumniName ?? null, email ?? null, batchYear ?? null],
      });

      // Atomic increment of the attendee counter
      await turso.execute({
        sql: "UPDATE events SET attendees_count = COALESCE(attendees_count, 0) + 1, updated_at = datetime('now') WHERE id = ?",
        args: [String(eventId)],
      });
      const countRes = await turso.execute({ sql: "SELECT attendees_count FROM events WHERE id = ?", args: [String(eventId)] });
      const currentCount = Number((countRes.rows[0] as any)?.attendees_count) || 0;

      try {
        revalidatePath("/events");
        revalidatePath("/");
      } catch {
        // best effort
      }

      return NextResponse.json({
        success: true,
        count: currentCount,
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
