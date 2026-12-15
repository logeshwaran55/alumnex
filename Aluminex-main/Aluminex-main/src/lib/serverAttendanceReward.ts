import { randomUUID } from "crypto";
import { turso } from "@/lib/turso";
import { applyEventApproval, EVENT_ATTENDANCE_STAR_BONUS } from "@/lib/algorithms/scorecardAlgorithm";
import { namesMatch } from "@/lib/serverAttendanceMatch";
import { safeJsonParse } from "@/lib/turso";
import { recomputeAlumniStarRating } from "@/lib/serverRatingSync";

/**
 * Server-side event attendance reward (+0.5 ★), shared by every approval path (Turso).
 *
 * - The reward ledger `event_attendance_rewards` has a UNIQUE (alumni_id, event_name_normalized) constraint.
 *   Because every alumni profile has exactly one email, that is "one reward per event and email" — enforced by the
 *   database itself, so two simultaneous approvals can never both pay out.
 * - Attendance stays in the ledger independently of the profile's cached rating.
 * - Recalculation failures never delete the attendance record; a later read or retry can recalculate the rating.
 */

const MAX_ATTEMPTS = 5;

export const MIGRATION_HINT = "Attendance history schema is missing in Turso. Back up the database, then apply turso_attendance_history_migration.sql.";

export function normalizeEventName(title: string): string {
  return (title || "").trim().toLowerCase().replace(/\s+/g, " ");
}

export function eventIdFromName(title: string): string {
  return `evt-${normalizeEventName(title).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60)}`;
}

async function hasRevocationColumn(): Promise<boolean> {
  const columns = await turso!.execute("PRAGMA table_info(event_attendance_rewards)");
  return columns.rows.some((column: any) => String(column.name) === "revoked_at");
}

export type AwardResult =
  | {
      ok: true;
      awarded: boolean;
      rating: number;
      participatedEvents: any[];
      alumnusName: string;
    }
  | { ok: false; status: number; code: string; error: string };

async function readAlumnus(alumniId: string): Promise<any | null> {
  const res = await turso!.execute({
    sql: "SELECT id, name, email, star_rating, participated_events, featured FROM alumni_profiles WHERE id = ? LIMIT 1",
    args: [alumniId],
  });
  const r: any = res.rows[0];
  if (!r) return null;
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    star_rating: r.star_rating,
    participated_events: safeJsonParse(r.participated_events, []),
    featured: Boolean(Number(r.featured)),
  };
}

export async function awardEventAttendance(params: {
  alumniId: string;
  eventName: string;
  eventDate?: string;
  eventType?: string;
  requestId?: string | null;
  approvedBy?: string;
  /** When set, the profile's email must equal this (case-insensitive) — used to tie a request to its profile. */
  expectedEmail?: string;
  /** When set, the profile's name must match this name (see namesMatch). */
  expectedName?: string;
}): Promise<AwardResult> {
  const { alumniId, eventName } = params;
  const normEvent = normalizeEventName(eventName);
  if (!alumniId || !normEvent) {
    return { ok: false, status: 400, code: "BAD_REQUEST", error: "alumniId and eventName are required." };
  }
  if (!turso) return { ok: false, status: 503, code: "DB_NOT_CONFIGURED", error: "Turso database is not configured." };

  // 1. Read the profile (and verify the email match when requested)
  let profile: any;
  try {
    profile = await readAlumnus(alumniId);
  } catch (err: any) {
    return { ok: false, status: 502, code: "DB_READ_FAILED", error: `Could not read alumni record: ${err?.message || err}` };
  }
  if (!profile) {
    return { ok: false, status: 404, code: "ALUMNI_NOT_IN_DATABASE", error: "This alumnus is not in the database yet." };
  }

  if (params.expectedEmail) {
    const profileEmail = String(profile.email || "").trim().toLowerCase();
    if (!profileEmail) {
      return {
        ok: false,
        status: 422,
        code: "PROFILE_HAS_NO_EMAIL",
        error: "The linked alumni profile has no email address yet. Add the email to the profile, then approve again.",
      };
    }
    if (profileEmail !== params.expectedEmail.trim().toLowerCase()) {
      return {
        ok: false,
        status: 409,
        code: "EMAIL_MISMATCH",
        error: "The submitted email does not match the email on the alumni profile.",
      };
    }
  }

  if (params.expectedName && !namesMatch(params.expectedName, String(profile.name || ""))) {
    return {
      ok: false,
      status: 409,
      code: "NAME_MISMATCH",
      error: `The submitted name does not match the alumni profile name ("${profile.name || ""}").`,
    };
  }

  // 2. Reserve the reward in the ledger (unique per alumnus + event => per email + event)
  const ledgerId = `rew-${randomUUID()}`;
  const supportsRevocation = await hasRevocationColumn();
  const insertLedger = (withRequest: boolean) =>
    turso!.execute({
      sql: supportsRevocation
        ? `INSERT INTO event_attendance_rewards
             (id, alumni_id, request_id, event_name, event_name_normalized, star_bonus, approved_by, revoked_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, NULL)
           ON CONFLICT (alumni_id, event_name_normalized) DO UPDATE SET
             request_id = excluded.request_id,
             event_name = excluded.event_name,
             star_bonus = excluded.star_bonus,
             approved_by = excluded.approved_by,
             approved_at = datetime('now'),
             revoked_at = NULL
           WHERE event_attendance_rewards.revoked_at IS NOT NULL`
        : `INSERT INTO event_attendance_rewards
             (id, alumni_id, request_id, event_name, event_name_normalized, star_bonus, approved_by)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [
        ledgerId,
        alumniId,
        withRequest && params.requestId ? params.requestId : null,
        eventName,
        normEvent,
        EVENT_ATTENDANCE_STAR_BONUS,
        params.approvedBy || "Admin",
      ],
    });

  let ledgerWrite: { rowsAffected?: number } | undefined;
  try {
    try {
      ledgerWrite = await insertLedger(true);
    } catch (err: any) {
      if (/FOREIGN KEY/i.test(String(err?.message))) {
        ledgerWrite = await insertLedger(false);
      }
      else throw err;
    }
  } catch (err: any) {
    const msg = String(err?.message || err);
    if (/no such column|no such table/i.test(msg)) {
      return { ok: false, status: 503, code: "SCHEMA_MIGRATION_REQUIRED", error: MIGRATION_HINT };
    }
    if (/UNIQUE|constraint/i.test(msg)) {
      // Preserve idempotency if a database has an older uniqueness constraint.
      return {
        ok: true,
        awarded: false,
        rating: Number(profile.star_rating) || 0,
        participatedEvents: Array.isArray(profile.participated_events) ? profile.participated_events : [],
        alumnusName: profile.name || "",
      };
    }
    if (/no such table/i.test(msg)) return { ok: false, status: 503, code: "SCHEMA_MIGRATION_REQUIRED", error: MIGRATION_HINT };
    return { ok: false, status: 502, code: "LEDGER_WRITE_FAILED", error: `Could not record the reward: ${msg}` };
  }

  if ((ledgerWrite?.rowsAffected || 0) === 0) {
    const recomputed = await recomputeAlumniStarRating(alumniId);
    return {
      ok: true,
      awarded: false,
      rating: recomputed?.rating ?? (Number(profile.star_rating) || 0),
      participatedEvents: Array.isArray(profile.participated_events) ? profile.participated_events : [],
      alumnusName: profile.name || "",
    };
  }

  // 3. Add exactly +0.5 to the stored rating (optimistic concurrency, retried)
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    let row = profile;
    if (attempt > 0) {
      try {
        row = await readAlumnus(alumniId);
      } catch {
        return { ok: false, status: 502, code: "DB_READ_FAILED", error: "Could not re-read the alumni record." };
      }
      if (!row) {
        return { ok: false, status: 404, code: "ALUMNI_NOT_IN_DATABASE", error: "This alumnus is not in the database yet." };
      }
    }

    const previous = Number(row.star_rating) || 0;
    const events = Array.isArray(row.participated_events) ? row.participated_events : [];
    const result = applyEventApproval(previous, events, {
      eventId: eventIdFromName(eventName),
      eventTitle: eventName,
      eventDate: params.eventDate || "",
      eventType: params.eventType || "Campus Event",
      role: "Attendee",
    });

    if (!result.changed) {
      // The profile history already has this event, but the cached rating may still be stale.
      const recomputed = await recomputeAlumniStarRating(alumniId);
      return {
        ok: true,
        awarded: false,
        rating: recomputed?.rating ?? result.rating,
        participatedEvents: result.participations,
        alumnusName: row.name || "",
      };
    }

    try {
      const upd = await turso.execute({
        sql: `UPDATE alumni_profiles
              SET star_rating = ?, overall_score = ?, participated_events = ?, featured = ?, updated_at = datetime('now')
              WHERE id = ? AND COALESCE(star_rating, 0) = ?`,
        args: [
          result.rating,
          Math.round(result.rating * 10),
          JSON.stringify(result.participations),
          Boolean(row.featured) || result.rating >= 10.0 ? 1 : 0,
          alumniId,
          previous,
        ],
      });
      if ((upd.rowsAffected || 0) > 0) {
        const recomputed = await recomputeAlumniStarRating(alumniId);
        return {
          ok: true,
          awarded: true,
          rating: recomputed ? recomputed.rating : result.rating,
          participatedEvents: result.participations,
          alumnusName: row.name || "",
        };
      }
      // 0 rows updated => rating changed underneath us; loop re-reads and retries
    } catch (err: any) {
      return { ok: false, status: 502, code: "RATING_WRITE_FAILED", error: `Could not save the new rating: ${err?.message || err}` };
    }
  }

  return { ok: false, status: 409, code: "CONFLICT", error: "The rating was updated by someone else. Please try again." };
}

/** Archives a revoked approval without deleting its historical attendance record. */
export async function removeEventReward(alumniId: string, eventName: string): Promise<boolean> {
  if (!turso) throw new Error("Turso database is not configured.");
  const columns = await turso.execute("PRAGMA table_info(event_attendance_rewards)");
  if (!columns.rows.some((column: any) => String(column.name) === "revoked_at")) {
    throw new Error(MIGRATION_HINT);
  }
  const result = await turso.execute({
    sql: `UPDATE event_attendance_rewards SET revoked_at = datetime('now')
          WHERE alumni_id = ? AND event_name_normalized = ? AND revoked_at IS NULL`,
    args: [alumniId, normalizeEventName(eventName)],
  });
  return (result.rowsAffected || 0) > 0;
}
