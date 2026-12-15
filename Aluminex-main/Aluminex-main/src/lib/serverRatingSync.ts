import { randomUUID } from "crypto";
import { turso, safeJsonParse } from "@/lib/turso";
import {
  calculateParticipationStarRating,
  deduplicateParticipations,
} from "@/lib/algorithms/scorecardAlgorithm";
import { AlumniEventParticipation } from "@/types/alumnex";

export interface TributeCommentRecord {
  id: string;
  tributeId: string;
  alumniId?: string | null;
  authorName: string;
  authorEmail?: string | null;
  commentText: string;
  createdAt: string;
}

export interface EventAttendanceMap {
  available: boolean;
  byAlumniId: Map<
    string,
    {
      eventKeys: Set<string>;
      participations: AlumniEventParticipation[];
    }
  >;
}

let tableEnsured = false;

export async function ensureTributeCommentsTable(): Promise<void> {
  if (!turso || tableEnsured) return;
  await turso.execute(`
    CREATE TABLE IF NOT EXISTS tribute_comments (
      id TEXT PRIMARY KEY,
      tribute_id TEXT NOT NULL,
      alumni_id TEXT,
      author_name TEXT NOT NULL,
      author_email TEXT,
      author_key TEXT NOT NULL,
      comment_text TEXT NOT NULL,
      comment_normalized TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      UNIQUE(tribute_id, author_key, comment_normalized)
    )
  `);
  tableEnsured = true;
}

/**
 * Recomputes an alumnus's star rating from actual Turso database records:
 * Rating = min(10.0, (Unique Events Attended * 0.5) + (Unique Tribute Comments * 0.1))
 */
export async function recomputeAlumniStarRating(alumniId: string): Promise<{
  rating: number;
  eventsCount: number;
  commentsCount: number;
} | null> {
  if (!turso || !alumniId) return null;

  const profRes = await turso.execute({
    sql: "SELECT id, email, participated_events, featured, star_rating FROM alumni_profiles WHERE id = ? LIMIT 1",
    args: [alumniId],
  });
  const prof: any = profRes.rows[0];
  if (!prof) return null;

  const [attendance, commentCounts] = await Promise.all([
    getAlumniEventAttendanceMap(),
    getTributeCommentCountsMap(),
  ]);
  if (!attendance.available || !commentCounts.available) {
    console.warn("Rating recalculation skipped because participation source tables are unavailable.", alumniId);
    return null;
  }

  // Keep the historical JSON alongside the durable attendance ledger.
  const rawEvents = safeJsonParse(prof.participated_events, []);
  const uniqueParticipations = deduplicateParticipations(Array.isArray(rawEvents) ? rawEvents : []);
  const eventKeys = new Set<string>(
    uniqueParticipations.map((event) => {
      const title = (event.eventTitle || "").trim().toLowerCase().replace(/\s+/g, " ");
      return title || (event.eventId || "").trim().toLowerCase();
    })
      .filter(Boolean)
  );
  const ledgerData = attendance.byAlumniId.get(alumniId);
  for (const eventKey of ledgerData?.eventKeys || []) eventKeys.add(eventKey);

  const email = String(prof.email || "").trim().toLowerCase();
  const commentsCount =
    commentCounts.byAlumniId.get(alumniId) ??
    (email ? commentCounts.byEmail.get(email) : undefined) ??
    0;

  const eventsCount = eventKeys.size;
  const rating = calculateParticipationStarRating(eventsCount, commentsCount);
  const storedRating = Number(prof.star_rating) || 0;
  if (eventsCount === 0 && commentsCount === 0 && storedRating > 0) {
    console.warn("Rating recalculation preserved the stored rating because no participation history was found.", alumniId);
    return { rating: storedRating, eventsCount, commentsCount };
  }
  const overallScore = Math.round(rating * 10);
  const isFeatured = Boolean(Number(prof.featured)) || rating >= 10.0 ? 1 : 0;

  await turso.execute({
    sql: `UPDATE alumni_profiles
          SET star_rating = ?, overall_score = ?, featured = ?, updated_at = datetime('now')
          WHERE id = ?`,
    args: [rating, overallScore, isFeatured, alumniId],
  });

  return { rating, eventsCount, commentsCount };
}

export async function getAlumniEventAttendanceMap(): Promise<EventAttendanceMap> {
  const byAlumniId: EventAttendanceMap["byAlumniId"] = new Map();
  if (!turso) return { available: false, byAlumniId };

  const columns = await turso.execute("PRAGMA table_info(event_attendance_rewards)");
  if (columns.rows.length === 0) return { available: false, byAlumniId };
  const hasRevokedAt = columns.rows.some((column: any) => String(column.name) === "revoked_at");
  const res = await turso.execute(
    `SELECT id, alumni_id, event_name, event_name_normalized, star_bonus, approved_at
     FROM event_attendance_rewards${hasRevokedAt ? " WHERE revoked_at IS NULL" : ""}`
  );
  for (const row of res.rows as any[]) {
    const alumniId = String(row.alumni_id || "");
    const eventName = String(row.event_name_normalized || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
    if (!alumniId || !eventName) continue;

    const entry = byAlumniId.get(alumniId) || {
      eventKeys: new Set<string>(),
      participations: [],
    };
    entry.eventKeys.add(eventName);
    entry.participations.push({
      id: String(row.id),
      eventId: eventName,
      eventTitle: String(row.event_name || eventName),
      eventDate: "",
      eventType: "Verified Attendance",
      role: "Attendee",
      starBonus: Number(row.star_bonus) || 0.5,
      verifiedAt: row.approved_at ? String(row.approved_at) : undefined,
    });
    byAlumniId.set(alumniId, entry);
  }

  return { available: true, byAlumniId };
}

/**
 * Loads tribute comment counts grouped by alumni_id and author_email so tursoGetAlumni
 * can compute live dynamic ratings for all alumni in a single query.
 */
export async function getTributeCommentCountsMap(): Promise<{
  available: boolean;
  byAlumniId: Map<string, number>;
  byEmail: Map<string, number>;
}> {
  const byAlumniId = new Map<string, number>();
  const byEmail = new Map<string, number>();
  if (!turso) return { available: false, byAlumniId, byEmail };

  try {
    const res = await turso.execute(
      `SELECT tc.tribute_id, tc.comment_normalized,
              LOWER(TRIM(COALESCE(tc.author_email, ''))) AS email_norm,
              COALESCE(
                tc.alumni_id,
                (SELECT ap.id FROM alumni_profiles ap
                 WHERE NULLIF(TRIM(COALESCE(tc.author_email, '')), '') IS NOT NULL
                   AND LOWER(TRIM(COALESCE(ap.email, ''))) = LOWER(TRIM(COALESCE(tc.author_email, '')))
                 LIMIT 1)
              ) AS profile_id
       FROM tribute_comments tc`
    );
    const commentsByProfile = new Map<string, Set<string>>();
    const commentsByEmail = new Map<string, Set<string>>();
    for (const row of res.rows as any[]) {
      const profileId = row.profile_id ? String(row.profile_id) : "";
      const email = String(row.email_norm || "");
      const target = profileId
        ? commentsByProfile
        : email
          ? commentsByEmail
          : null;
      const identity = profileId || email;
      if (!target || !identity) continue;

      const comments = target.get(identity) || new Set<string>();
      comments.add(`${row.tribute_id}\u0000${row.comment_normalized}`);
      target.set(identity, comments);
    }
    for (const [id, comments] of commentsByProfile) {
      byAlumniId.set(id, comments.size);
    }
    for (const [email, comments] of commentsByEmail) {
      byEmail.set(email, comments.size);
    }
    return { available: true, byAlumniId, byEmail };
  } catch (error) {
    if (/no such table/i.test(String((error as Error)?.message || error))) {
      return { available: false, byAlumniId, byEmail };
    }
    throw error;
  }
}

/**
 * Lists comments for a Faculty Tribute.
 */
export async function getCommentsForTribute(tributeId: string): Promise<TributeCommentRecord[]> {
  if (!turso || !tributeId) return [];
  try {
    const res = await turso.execute({
      sql: `SELECT id, tribute_id, alumni_id, author_name, author_email, comment_text, created_at
            FROM tribute_comments
            WHERE tribute_id = ?
            ORDER BY created_at DESC`,
      args: [tributeId],
    });
    return (res.rows as any[]).map((r) => ({
      id: String(r.id),
      tributeId: String(r.tribute_id),
      alumniId: r.alumni_id ? String(r.alumni_id) : null,
      authorName: String(r.author_name),
      authorEmail: r.author_email ? String(r.author_email) : null,
      commentText: String(r.comment_text),
      createdAt: String(r.created_at || "Just now"),
    }));
  } catch {
    return [];
  }
}

/**
 * Adds a unique Faculty Tribute comment and automatically updates the alumnus's star rating (+0.1★).
 */
export async function addTributeCommentAndUpdateRating(params: {
  tributeId: string;
  authorName: string;
  authorEmail?: string;
  ownerId?: string;
  commentText: string;
}): Promise<{
  ok: boolean;
  duplicate?: boolean;
  comment?: TributeCommentRecord;
  alumniId?: string | null;
  updatedRating?: number | null;
  error?: string;
}> {
  if (!turso) return { ok: false, error: "Turso database is not configured." };
  const tributeId = (params.tributeId || "").trim();
  const authorName = (params.authorName || "").trim();
  const authorEmail = (params.authorEmail || "").trim().toLowerCase();
  const commentText = (params.commentText || "").trim();
  const commentNormalized = commentText.toLowerCase().replace(/\s+/g, " ");

  if (!tributeId || !authorName || !commentText) {
    return { ok: false, error: "tributeId, authorName, and commentText are required." };
  }

  await ensureTributeCommentsTable();

  // Resolve linked alumnus profile (by owner_id, email, or exact name)
  let alumniId: string | null = null;
  try {
    if (params.ownerId) {
      const r = await turso.execute({
        sql: "SELECT id FROM alumni_profiles WHERE owner_id = ? LIMIT 1",
        args: [params.ownerId],
      });
      if (r.rows[0]) alumniId = String((r.rows[0] as any).id);
    }
    if (!alumniId && authorEmail) {
      const r = await turso.execute({
        sql: "SELECT id FROM alumni_profiles WHERE LOWER(TRIM(COALESCE(email, ''))) = ? LIMIT 1",
        args: [authorEmail],
      });
      if (r.rows[0]) alumniId = String((r.rows[0] as any).id);
    }
    if (!alumniId) {
      const r = await turso.execute({
        sql: "SELECT id FROM alumni_profiles WHERE LOWER(TRIM(name)) = ? LIMIT 1",
        args: [authorName.toLowerCase()],
      });
      if (r.rows[0]) alumniId = String((r.rows[0] as any).id);
    }
  } catch {
    // Non-fatal
  }

  const authorKey = alumniId || authorEmail || authorName.toLowerCase();
  const id = `tcom-${randomUUID()}`;

  try {
    await turso.execute({
      sql: `INSERT INTO tribute_comments (id, tribute_id, alumni_id, author_name, author_email, author_key, comment_text, comment_normalized)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [id, tributeId, alumniId, authorName, authorEmail || null, authorKey, commentText, commentNormalized],
    });
  } catch (err: any) {
    if (/UNIQUE|constraint/i.test(String(err?.message || err))) {
      return {
        ok: true,
        duplicate: true,
        alumniId,
        updatedRating: null,
      };
    }
    return { ok: false, error: err?.message || "Failed to save comment." };
  }

  let updatedRating: number | null = null;
  if (alumniId) {
    const recomputed = await recomputeAlumniStarRating(alumniId);
    if (recomputed) updatedRating = recomputed.rating;
  }

  return {
    ok: true,
    duplicate: false,
    alumniId,
    updatedRating,
    comment: {
      id,
      tributeId,
      alumniId,
      authorName,
      authorEmail: authorEmail || null,
      commentText,
      createdAt: new Date().toISOString(),
    },
  };
}
