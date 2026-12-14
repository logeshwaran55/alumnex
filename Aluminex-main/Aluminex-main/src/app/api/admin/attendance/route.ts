import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminAuth } from "@/lib/auth";
import { revokeEventApproval } from "@/lib/algorithms/scorecardAlgorithm";
import { awardEventAttendance, removeEventReward } from "@/lib/serverAttendanceReward";
import { turso, safeJsonParse } from "@/lib/turso";

/**
 * Event attendance rewards: every admin-approved event adds +0.5 ★ to the alumnus's persisted
 * rating in Turso (alumni_profiles.star_rating, with the approval recorded in participated_events).
 * Writes use optimistic concurrency (UPDATE ... WHERE star_rating = <previous>) so two admins approving
 * different events for the same alumnus at the same moment can never lose an increment.
 */

const MAX_ATTEMPTS = 4;

export async function POST(req: NextRequest) {
  try {
    if (!verifyAdminAuth(req)) {
      return NextResponse.json({ success: false, error: "Unauthorized: Valid administrative session required." }, { status: 401 });
    }

    const body = await req.json();
    const action = body?.action;
    const alumniId = String(body?.alumniId || "");
    const eventId = String(body?.eventId || "");
    if ((action !== "approve" && action !== "revoke") || !alumniId || !eventId) {
      return NextResponse.json({ success: false, error: "action (approve|revoke), alumniId and eventId are required." }, { status: 400 });
    }

    if (action === "approve") {
      // Same ledger-backed reward as the email attendance requests: one +0.5 ★ per alumnus and event, ever.
      const award = await awardEventAttendance({
        alumniId,
        eventName: String(body.eventTitle || eventId),
        eventDate: String(body.eventDate || ""),
        eventType: String(body.eventType || "Event"),
        approvedBy: "Admin",
      });
      if (!award.ok) {
        return NextResponse.json({ success: false, code: award.code, error: award.error }, { status: award.status });
      }
      try {
        revalidatePath("/");
        revalidatePath("/directory");
      } catch {
        // best effort
      }
      return NextResponse.json({
        success: true,
        changed: award.awarded,
        starRating: award.rating,
        participatedEvents: award.participatedEvents,
      });
    }

    if (!turso) {
      return NextResponse.json({ success: false, error: "Turso database is not configured." }, { status: 503 });
    }

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const readRes = await turso.execute({
        sql: "SELECT id, star_rating, participated_events, featured FROM alumni_profiles WHERE id = ? LIMIT 1",
        args: [alumniId],
      });
      const rawRow: any = readRes.rows[0];
      if (!rawRow) {
        return NextResponse.json(
          { success: false, code: "ALUMNI_NOT_IN_DATABASE", error: "This alumnus is not in the database yet." },
          { status: 404 }
        );
      }

      const previous = Number(rawRow.star_rating) || 0;
      const current = safeJsonParse<any[]>(rawRow.participated_events, []);
      const featured = Boolean(Number(rawRow.featured));

      // approvals are handled above via the shared reward ledger; only revocations reach this loop
      const result = revokeEventApproval(previous, Array.isArray(current) ? current : [], String(body.eventTitle || eventId));

      if (!result.changed) {
        return NextResponse.json({
          success: true,
          changed: false,
          starRating: result.rating,
          participatedEvents: result.participations,
        });
      }

      const revokeKey = String(body.eventTitle || eventId).trim().toLowerCase();
      const revoked = (Array.isArray(current) ? current : []).find((p: any) => String(p?.eventTitle || "").trim().toLowerCase() === revokeKey || String(p?.eventId || "").toLowerCase() === revokeKey);
      const upd = await turso.execute({
        sql: `UPDATE alumni_profiles
              SET star_rating = ?, overall_score = ?, participated_events = ?, featured = ?, updated_at = datetime('now')
              WHERE id = ? AND COALESCE(star_rating, 0) = ?`,
        args: [result.rating, Math.round(result.rating * 10), JSON.stringify(result.participations), featured || result.rating >= 10.0 ? 1 : 0, alumniId, previous],
      });
      if ((upd.rowsAffected || 0) > 0) {
        if (revoked?.eventTitle) await removeEventReward(alumniId, revoked.eventTitle);
        try {
          revalidatePath("/");
          revalidatePath("/directory");
        } catch {
          // best effort
        }
        return NextResponse.json({
          success: true,
          changed: true,
          starRating: result.rating,
          participatedEvents: result.participations,
        });
      }
      // 0 rows updated: the rating changed underneath us — re-read and retry.
    }

    return NextResponse.json({ success: false, error: "The rating was updated by someone else. Please try again." }, { status: 409 });
  } catch (err: any) {
    console.error("POST /api/admin/attendance error:", err);
    return NextResponse.json({ success: false, error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
