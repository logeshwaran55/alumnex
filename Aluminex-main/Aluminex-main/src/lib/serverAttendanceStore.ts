import { turso } from "@/lib/turso";
import { EventAttendanceRequest, AttendanceRequestStatus } from "@/types/alumnex";

// Attendance requests live in Turso (table event_attendance_requests). The `fromSupabase` / `inSupabase`
// flags are kept in the result shapes for API compatibility: they now mean "stored in the primary database".

function mapRow(r: any): EventAttendanceRequest {
  return {
    id: r.id,
    fullName: r.full_name || "",
    email: r.email || "",
    collegeName: r.college_name || "PPG Institute of Technology",
    eventName: r.event_name || "",
    eventDate: r.event_date || "",
    eventTime: r.event_time || "",
    status: (r.status as AttendanceRequestStatus) || "Pending",
    alumniId: r.alumni_id || null,
    matchStatus: r.match_status || (r.alumni_id ? "matched" : "unmatched"),
    adminNotes: r.admin_notes || null,
    reviewedBy: r.reviewed_by || null,
    reviewedAt: r.reviewed_at || null,
    createdAt: r.created_at || new Date().toISOString(),
    updatedAt: r.updated_at || undefined,
  };
}

/** Fetch all attendance requests from Turso. */
export async function getAttendanceRequestsFromDb(): Promise<{
  requests: EventAttendanceRequest[];
  fromSupabase: boolean;
  tableExists: boolean;
}> {
  if (!turso) return { requests: [], fromSupabase: false, tableExists: false };
  try {
    const res = await turso.execute("SELECT * FROM event_attendance_requests ORDER BY created_at DESC");
    return { requests: res.rows.map(mapRow), fromSupabase: true, tableExists: true };
  } catch (err) {
    console.warn("Error querying Turso attendance requests:", err);
    return { requests: [], fromSupabase: false, tableExists: false };
  }
}

/** Insert a new attendance request into Turso. */
export async function insertAttendanceRequestToDb(
  req: Omit<EventAttendanceRequest, "id" | "createdAt" | "status"> & { id?: string }
): Promise<{ success: boolean; request: EventAttendanceRequest; inSupabase: boolean; error?: string }> {
  const newId = req.id || `att-req-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const now = new Date().toISOString();

  const newRecord: EventAttendanceRequest = { ...req, id: newId, status: "Pending", createdAt: now, updatedAt: now };

  if (!turso) return { success: false, request: newRecord, inSupabase: false, error: "DB_REJECTED" };

  try {
    await turso.execute({
      sql: `INSERT INTO event_attendance_requests
            (id, full_name, email, college_name, event_name, event_date, event_time, status, alumni_id, match_status, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        newRecord.id,
        newRecord.fullName,
        newRecord.email,
        newRecord.collegeName,
        newRecord.eventName,
        newRecord.eventDate,
        newRecord.eventTime,
        newRecord.status,
        newRecord.alumniId || null,
        newRecord.matchStatus || (newRecord.alumniId ? "matched" : "unmatched"),
        now,
        now,
      ],
    });
    return { success: true, request: newRecord, inSupabase: true };
  } catch (err: any) {
    const msg = String(err?.message || err);
    if (/UNIQUE|constraint/i.test(msg)) {
      return { success: false, request: newRecord, inSupabase: false, error: "DUPLICATE_REQUEST" };
    }
    console.warn("Turso attendance insert failed:", msg);
    return { success: false, request: newRecord, inSupabase: false, error: "DB_REJECTED" };
  }
}

/** Update request fields (status, match, notes, review info). */
export async function updateAttendanceRequestInDb(
  requestId: string,
  updates: Partial<EventAttendanceRequest>
): Promise<{ success: boolean; updated?: EventAttendanceRequest; inSupabase: boolean; error?: string }> {
  if (!turso) return { success: false, inSupabase: false, error: "The database could not update this request." };
  const now = new Date().toISOString();
  const sets: string[] = ["updated_at = ?"];
  const args: any[] = [now];
  const add = (col: string, val: any) => { sets.push(`${col} = ?`); args.push(val); };
  if (updates.status) add("status", updates.status);
  if (updates.alumniId !== undefined) add("alumni_id", updates.alumniId);
  if (updates.matchStatus) add("match_status", updates.matchStatus);
  if (updates.adminNotes !== undefined) add("admin_notes", updates.adminNotes);
  if (updates.reviewedBy !== undefined) add("reviewed_by", updates.reviewedBy);
  if (updates.reviewedAt !== undefined) add("reviewed_at", updates.reviewedAt);

  try {
    const res = await turso.execute({
      sql: `UPDATE event_attendance_requests SET ${sets.join(", ")} WHERE id = ?`,
      args: [...args, requestId],
    });
    const row = await turso.execute({ sql: "SELECT * FROM event_attendance_requests WHERE id = ? LIMIT 1", args: [requestId] });
    return {
      success: true,
      updated: row.rows[0] ? mapRow(row.rows[0]) : undefined,
      inSupabase: (res.rowsAffected || 0) > 0,
    };
  } catch (err) {
    console.warn("Turso attendance update failed:", err);
    return { success: false, inSupabase: false, error: "The database could not update this request." };
  }
}

/**
 * Permanently delete a REJECTED attendance request. The WHERE clause also requires status = 'Rejected',
 * so a Pending/Approved row can never be removed here, even if the caller's status check were bypassed.
 */
export async function deleteRejectedAttendanceRequestFromDb(
  requestId: string
): Promise<{ success: boolean; inSupabase: boolean; error?: string }> {
  if (!turso) return { success: false, inSupabase: false, error: "Could not reach the database. Please try again." };
  try {
    const res = await turso.execute({
      sql: "DELETE FROM event_attendance_requests WHERE id = ? AND status = 'Rejected'",
      args: [requestId],
    });
    return { success: true, inSupabase: (res.rowsAffected || 0) > 0 };
  } catch (err) {
    console.warn("Turso attendance delete failed:", err);
    return { success: false, inSupabase: false, error: "The database could not delete this request." };
  }
}
