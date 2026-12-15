import { randomUUID } from "crypto";
import { turso, safeJsonParse } from "@/lib/turso";
import {
  calculateParticipationStarRating,
  deduplicateParticipations,
} from "@/lib/algorithms/scorecardAlgorithm";

export interface TributeCommentRecord {
  id: string;
  tributeId: string;
  alumniId?: string | null;
  authorName: string;
  authorEmail?: string | null;
  commentText: string;
  createdAt: string;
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
    sql: "SELECT id, email, owner_id, participated_events, featured FROM alumni_profiles WHERE id = ? LIMIT 1",
    args: [alumniId],
  });
  const prof: any = profRes.rows[0];
  if (!prof) return null;

  // 1. Unique events from participated_events JSON + event_attendance_rewards ledger (union by normalized name)
  const rawEvents = safeJsonParse(prof.participated_events, []);
  const uniqueParticipations = deduplicateParticipations(Array.isArray(rawEvents) ? rawEvents : []);
  const eventKeys = new Set<string>(
    uniqueParticipations.map((event) => {
      const title = (event.eventTitle || "").trim().toLowerCase().replace(/\s+/g, " ");
      return title || (event.eventId || "").trim().toLowerCase();
    })
      .filter(Boolean)
  );

  try {
    const rewRes = await turso.execute({
      sql: "SELECT DISTINCT event_name_normalized FROM event_attendance_rewards WHERE alumni_id = ?",
      args: [alumniId],
    });
    for (const row of rewRes.rows as any[]) {
      const k = String(row.event_name_normalized || "").trim().toLowerCase();
      if (k) eventKeys.add(k);
    }
  } catch {
    // Ledger table may not exist yet in some setups; fall back to participated_events
  }

  // 2. Unique tribute comments by this alumnus (matched by alumni_id or email)
  let commentsCount = 0;
  try {
    await ensureTributeCommentsTable();
    const email = String(prof.email || "").trim().toLowerCase();
    const cRes = email
      ? await turso.execute({
          sql: `SELECT tribute_id, comment_normalized FROM tribute_comments
                WHERE alumni_id = ? OR LOWER(TRIM(COALESCE(author_email, ''))) = ?`,
          args: [alumniId, email],
        })
      : await turso.execute({
          sql: `SELECT tribute_id, comment_normalized FROM tribute_comments WHERE alumni_id = ?`,
          args: [alumniId],
        });
    commentsCount = new Set(
      cRes.rows.map((row: any) => `${row.tribute_id}\u0000${row.comment_normalized}`)
    ).size;
  } catch {
    commentsCount = 0;
  }

  const eventsCount = eventKeys.size;
  const rating = calculateParticipationStarRating(eventsCount, commentsCount);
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

export async function getAlumniEventAttendanceMap(): Promise<Map<string, Set<string>>> {
  const eventsByAlumni = new Map<string, Set<string>>();
  if (!turso) return eventsByAlumni;

  try {
    const res = await turso.execute(
      "SELECT alumni_id, event_name_normalized FROM event_attendance_rewards"
    );
    for (const row of res.rows as any[]) {
      const alumniId = String(row.alumni_id || "");
      const eventName = String(row.event_name_normalized || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");
      if (!alumniId || !eventName) continue;

      const events = eventsByAlumni.get(alumniId) || new Set<string>();
      events.add(eventName);
      eventsByAlumni.set(alumniId, events);
    }
  } catch (error) {
    console.warn("Could not read the event attendance ledger; using profile participation history.", error);
  }

  return eventsByAlumni;
}

/**
 * Loads tribute comment counts grouped by alumni_id and author_email so tursoGetAlumni
 * can compute live dynamic ratings for all alumni in a single query.
 */
export async function getTributeCommentCountsMap(): Promise<{
  byAlumniId: Map<string, number>;
  byEmail: Map<string, number>;
}> {
  const byAlumniId = new Map<string, number>();
  const byEmail = new Map<string, number>();
  if (!turso) return { byAlumniId, byEmail };

  try {
    await ensureTributeCommentsTable();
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
  } catch {
    // Graceful fallback if table cannot be read
  }

  return { byAlumniId, byEmail };
}

/**
 * Lists comments for a Faculty Tribute.
 */
export async function getCommentsForTribute(tributeId: string): Promise<TributeCommentRecord[]> {
  if (!turso || !tributeId) return [];
  try {
    await ensureTributeCommentsTable();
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
