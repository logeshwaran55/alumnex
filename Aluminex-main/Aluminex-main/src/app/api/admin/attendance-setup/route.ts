import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/auth";
import { turso } from "@/lib/turso";

/**
 * Attendance database status (admin-only). The attendance tables live in Turso and are part of turso_schema.sql.
 *
 *  GET  -> which parts of the attendance schema exist
 *  POST -> creates the missing attendance tables (idempotent CREATE TABLE IF NOT EXISTS)
 */

async function tableExists(name: string): Promise<boolean> {
  if (!turso) return false;
  try {
    const r = await turso.execute({ sql: "SELECT 1 FROM sqlite_master WHERE type='table' AND name = ?", args: [name] });
    return r.rows.length > 0;
  } catch {
    return false;
  }
}

async function columnsExist(table: string, cols: string[]): Promise<boolean> {
  if (!turso) return false;
  try {
    const r = await turso.execute(`PRAGMA table_info("${table}")`);
    const have = new Set(r.rows.map((x: any) => String(x.name)));
    return cols.every((c) => have.has(c));
  } catch {
    return false;
  }
}

async function schemaStatus() {
  const [requestsTable, rewardsTable, profileColumns, revocationColumn] = await Promise.all([
    tableExists("event_attendance_requests"),
    tableExists("event_attendance_rewards"),
    columnsExist("alumni_profiles", ["email", "participated_events"]),
    columnsExist("event_attendance_rewards", ["revoked_at"]),
  ]);
  return {
    requestsTable,
    rewardsTable,
    profileColumns,
    revocationColumn,
    ready: requestsTable && rewardsTable && profileColumns && revocationColumn,
  };
}

function unauthorized() {
  return NextResponse.json({ success: false, error: "Unauthorized: Valid administrative session required." }, { status: 401 });
}

export async function GET(req: NextRequest) {
  if (!verifyAdminAuth(req)) return unauthorized();
  const status = await schemaStatus();
  return NextResponse.json({ success: true, ...status, tokenConfigured: true, editorUrl: "" });
}

export async function POST(req: NextRequest) {
  if (!verifyAdminAuth(req)) return unauthorized();
  if (!turso) return NextResponse.json({ success: false, error: "Turso database is not configured." }, { status: 503 });
  try {
    await turso.execute(`CREATE TABLE IF NOT EXISTS event_attendance_requests (
      id TEXT PRIMARY KEY, full_name TEXT NOT NULL, email TEXT NOT NULL, college_name TEXT NOT NULL, event_name TEXT NOT NULL,
      event_date TEXT NOT NULL, event_time TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Pending',
      alumni_id TEXT REFERENCES alumni_profiles(id) ON DELETE SET NULL, match_status TEXT NOT NULL DEFAULT 'unmatched',
      admin_notes TEXT, reviewed_by TEXT, reviewed_at TEXT, created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now')))`);
    await turso.execute(`CREATE TABLE IF NOT EXISTS event_attendance_rewards (
      id TEXT PRIMARY KEY, alumni_id TEXT NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
      request_id TEXT REFERENCES event_attendance_requests(id) ON DELETE SET NULL, event_name TEXT NOT NULL,
      event_name_normalized TEXT NOT NULL, star_bonus REAL NOT NULL DEFAULT 0.5, approved_by TEXT NOT NULL DEFAULT 'Admin',
      revoked_at TEXT,
      approved_at TEXT DEFAULT (datetime('now')), CONSTRAINT uq_alumni_event_reward UNIQUE (alumni_id, event_name_normalized))`);
    const status = await schemaStatus();
    return NextResponse.json({
      success: status.ready,
      created: true,
      ...status,
      message: status.ready
        ? "Attendance tables are ready in Turso."
        : "Take a database backup, then apply turso_attendance_history_migration.sql to add missing revocation metadata.",
    });
  } catch (err) {
    console.error("attendance-setup error:", err);
    return NextResponse.json({ success: false, error: "Setup failed unexpectedly. Please try again." }, { status: 500 });
  }
}
