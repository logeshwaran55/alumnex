import { turso, safeJsonParse, safeJsonStringify } from "./turso";
import { AlumniProfile, StaffTributePost, FooterData, HeroData } from "@/types/alumnex";
import {
  calculateParticipationStarRating,
  deduplicateParticipations,
} from "./algorithms/scorecardAlgorithm";
import { computeAlumniRanks } from "./algorithms/rankingAlgorithm";
import {
  getAlumniEventAttendanceMap,
  getTributeCommentCountsMap,
} from "./serverRatingSync";

// 1. Alumni Profiles
export async function tursoGetAlumni(collegeId?: string, status: string = "approved"): Promise<AlumniProfile[]> {
  if (!turso) return [];
  await ensureAlumniRollNumberColumn();

  let sql = `
    SELECT a.*, 
           s.leadership_innovation, s.mentorship_contribution, s.industry_impact, s.alma_mater_support,
           e.quote as end_quote, e.endorsed_by as end_by, e.designation as end_desig, e.date as end_date
    FROM alumni_profiles a
    LEFT JOIN scorecards s ON a.id = s.alumni_id
    LEFT JOIN college_endorsements e ON a.id = e.alumni_id
    WHERE 1=1
  `;
  const args: any[] = [];

  if (status !== "all") {
    sql += " AND a.approval_status = ?";
    args.push(status);
  }
  if (collegeId && collegeId !== "all") {
    sql += " AND a.college_id = ?";
    args.push(collegeId);
  }

  sql += " ORDER BY a.rank ASC";

  const [{ rows }, commentCounts, eventAttendance] = await Promise.all([
    turso.execute({ sql, args }),
    getTributeCommentCountsMap(),
    getAlumniEventAttendanceMap(),
  ]);

  const profiles = rows.map((r: any) => {
    const rawEvents = safeJsonParse(r.participated_events, []);
    const uniqueEvents = deduplicateParticipations(Array.isArray(rawEvents) ? rawEvents : []);
    const ledgerEvents = eventAttendance.byAlumniId.get(String(r.id));
    const participatedEvents = deduplicateParticipations([
      ...uniqueEvents,
      ...(ledgerEvents?.participations || []),
    ]);
    const emailNorm = String(r.email || "").trim().toLowerCase();
    const commentCount =
      (commentCounts.byAlumniId.get(String(r.id)) || 0) +
      (emailNorm ? commentCounts.byEmail.get(emailNorm) || 0 : 0);
    const hasStoredRating =
      r.star_rating !== null &&
      r.star_rating !== undefined &&
      Number.isFinite(Number(r.star_rating));
    const computedRating = hasStoredRating
      ? Math.min(10, Math.max(0, Number(r.star_rating)))
      : calculateParticipationStarRating(participatedEvents.length);

    return {
      id: r.id,
      rank: Number(r.rank) || 999,
      name: r.name,
      avatarUrl: r.avatar_url,
      fallbackInitials: r.fallback_initials || "AL",
      collegeId: r.college_id || "ppgit",
      collegeName: r.college_name || "PPG Institute of Technology",
      collegeShort: r.college_short || "PPGIT",
      degree: r.degree || "B.E. Engineering",
      batchYear: String(r.batch_year || "2023"),
      currentRole: r.current_role || "Alumnus",
      company: r.company || "Independent",
      location: r.location || "Coimbatore, India",
      domain: r.domain || "DeepTech / AI",
      email: r.email || undefined,
      overallScore: Math.round(computedRating * 10),
      starRating: computedRating,
      originalRating:
        r.original_rating !== null &&
        r.original_rating !== undefined &&
        Number.isFinite(Number(r.original_rating))
          ? Number(r.original_rating)
          : undefined,
      participatedEvents,
      tributeCommentsCount: commentCount,
      scorecard: {
        leadershipInnovation: Number(r.leadership_innovation) || 25,
        mentorshipContribution: Number(r.mentorship_contribution) || 20,
        industryImpact: Number(r.industry_impact) || 20,
        almaMaterSupport: Number(r.alma_mater_support) || 15,
      },
      endorsement: {
        quote: r.end_quote || "",
        endorsedBy: r.end_by || "",
        designation: r.end_desig || "",
        date: r.end_date || "",
      },
      bio: r.bio || "",
      careerMilestones: [],
      mentorshipAvailable: Boolean(r.mentorship_available),
      mentorshipAreas: safeJsonParse(r.mentorship_areas, []),
      featured: Boolean(r.featured) || (Number(r.star_rating) >= 10.0) || (computedRating >= 10.0),
      linkedinUrl: r.linkedin_url || null,
      approvalStatus: r.approval_status || "approved",
      submittedAt: r.submitted_at,
    };
  });
  return computeAlumniRanks(profiles);
}

// 2. Staff Tributes
export async function tursoGetTributes(collegeId?: string, status: string = "approved"): Promise<StaffTributePost[]> {
  if (!turso) return [];

  let sql = "SELECT * FROM staff_tributes WHERE 1=1";
  const args: any[] = [];

  if (status !== "all") {
    sql += " AND approval_status = ?";
    args.push(status);
  }
  if (collegeId && collegeId !== "all") {
    sql += " AND college_id = ?";
    args.push(collegeId);
  }

  sql += " ORDER BY created_at DESC";

  const { rows } = await turso.execute({ sql, args });

  return rows.map((t: any) => ({
    id: t.id,
    professorName: t.professor_name,
    professorTitle: t.professor_title || "Professor & Mentor",
    department: t.department || "Computer Science & Engineering",
    collegeId: t.college_id || "ppgit",
    collegeName: t.college_name || "PPG Institute of Technology",
    authorName: t.author_name || "PPGIT Alumnus",
    authorBatch: String(t.author_batch || "2020"),
    authorDegree: t.author_degree || "B.E.",
    authorCompany: t.author_company || "Tech Enterprise",
    authorAvatar: t.author_avatar || null,
    authorInitials: t.author_initials || "AL",
    tributeStory: t.tribute_story,
    throwbackPhotoUrl: t.throwback_photo_url || null,
    celebrationCount: Number(t.celebration_count) || 0,
    tags: safeJsonParse(t.tags, ["PPGITPride"]),
    approvalStatus: t.approval_status || "approved",
    date: t.date || "Today",
  }));
}

// 4. Events
export async function tursoGetEvents(status: string = "approved") {
  if (!turso) return [];
  let sql = "SELECT * FROM events WHERE 1=1";
  const args: any[] = [];
  if (status !== "all") {
    sql += " AND approval_status = ?";
    args.push(status);
  }
  sql += " ORDER BY created_at DESC";
  const { rows } = await turso.execute({ sql, args });
  return rows.map((e: any) => ({
    id: e.id,
    title: e.title,
    type: e.type,
    eventDate: e.event_date || e.date,
    date: e.date || e.event_date,
    time: e.time,
    location: e.location,
    organizer: e.organizer,
    attendeesCount: Number(e.attendees_count) || 0,
    featuredGuest: e.featured_guest,
    description: e.description,
    approvalStatus: e.approval_status || "approved",
  }));
}

// 5. News Items
export async function tursoGetNews(status: string = "approved") {
  if (!turso) return [];
  let sql = "SELECT * FROM news_items WHERE 1=1";
  const args: any[] = [];
  if (status !== "all") {
    sql += " AND approval_status = ?";
    args.push(status);
  }
  sql += " ORDER BY created_at DESC";
  const { rows } = await turso.execute({ sql, args });
  return rows.map((n: any) => ({
    id: n.id,
    title: n.title,
    category: n.category,
    date: n.date,
    summary: n.summary,
    imageUrl: n.image_url,
    featured: Boolean(n.featured),
    approvalStatus: n.approval_status || "approved",
    content: n.content || undefined,
    author: n.author || undefined,
    status: n.status === "draft" ? "draft" : "published",
    placement: n.placement || "auto",
    sortOrder: typeof n.sort_order === "number" ? n.sort_order : undefined,
    showInTicker: n.show_in_ticker === null || n.show_in_ticker === undefined ? true : Boolean(Number(n.show_in_ticker)),
    tickerText: n.ticker_text || undefined,
  }));
}

// 6. Alumni Articles
export async function tursoGetArticles(status: string = "approved") {
  if (!turso) return [];
  let sql = "SELECT * FROM alumni_articles WHERE 1=1";
  const args: any[] = [];
  if (status !== "all") {
    sql += " AND approval_status = ?";
    args.push(status);
  }
  sql += " ORDER BY created_at DESC";
  const { rows } = await turso.execute({ sql, args });
  return rows.map((a: any) => ({
    id: a.id,
    title: a.title,
    abstract: a.abstract,
    content: a.content,
    readTime: a.read_time,
    publishedDate: a.published_date || a.date,
    date: a.date || a.published_date,
    coverImage: a.cover_image,
    authorName: a.author_name,
    authorRole: a.author_role,
    authorBatch: a.author_batch,
    authorAvatar: a.author_avatar,
    domain: a.domain,
    downloadsCount: Number(a.downloads_count) || 0,
    tags: safeJsonParse(a.tags, []),
    approvalStatus: a.approval_status || "approved",
  }));
}

// 7. Hero Singleton
export async function tursoGetHero(): Promise<HeroData | null> {
  if (!turso) return null;
  await ensureHeroTimelineColumn();
  const { rows } = await turso.execute("SELECT * FROM hero WHERE id = 'default' LIMIT 1");
  if (rows.length === 0) return null;
  const h: any = rows[0];
  return {
    id: h.id,
    topBadgeText: h.top_badge_text,
    topBadgeIcon: h.top_badge_icon,
    headingLine1: h.heading_line_1,
    headingLine2: h.heading_line_2,
    headingHighlight: h.heading_highlight,
    description: h.description,
    primaryCta: {
      label: h.primary_cta_label,
      href: h.primary_cta_href,
      icon: h.primary_cta_icon,
    },
    secondaryCta: {
      label: h.secondary_cta_label,
      href: h.secondary_cta_href,
      icon: h.secondary_cta_icon,
    },
    tertiaryCta: {
      label: h.tertiary_cta_label,
      href: h.tertiary_cta_href,
      icon: h.tertiary_cta_icon,
    },
    slides: safeJsonParse(h.slides, []),
    metricCards: safeJsonParse(h.metric_cards, []),
    leadershipTitle: h.leadership_title,
    leadershipSubtitle: h.leadership_subtitle,
    leadershipCtaText: h.leadership_cta_text,
    institutionName: h.institution_name,
    institutionBadge: h.institution_badge,
    institutionSubtext: h.institution_subtext,
    institutionTag1: h.institution_tag_1,
    institutionTag2: h.institution_tag_2,
    timeline: safeJsonParse(h.timeline, []),
    updatedAt: h.updated_at,
  };
}

// 8. Footer Singleton
export async function tursoGetFooter(): Promise<FooterData | null> {
  if (!turso) return null;
  const { rows } = await turso.execute("SELECT * FROM footer WHERE id = 'default' LIMIT 1");
  if (rows.length === 0) return null;
  const f: any = rows[0];
  return {
    id: f.id,
    heritageNote: f.heritage_note,
    verificationBadge: f.verification_badge,
    corridorNote: f.corridor_note,
    brandTitle: f.brand_title,
    brandDescription: f.brand_description,
    logoText: f.logo_text,
    logoSubtext: f.logo_subtext,
    logoImageUrl: f.logo_image_url,
    campusAddress: f.campus_address,
    email: f.email,
    phone: f.phone,
    departments: safeJsonParse(f.departments, []),
    chapters: safeJsonParse(f.chapters, []),
    initiatives: safeJsonParse(f.initiatives, []),
    legalLinks: safeJsonParse(f.legal_links, []),
    copyrightText: f.copyright_text,
    updatedAt: f.updated_at ? new Date(String(f.updated_at).replace(" ", "T") + (String(f.updated_at).includes("Z") || String(f.updated_at).includes("+") ? "" : "Z")).toISOString() : undefined,
  };
}

// 9. Metrics Counters
export async function tursoGetMetrics() {
  if (!turso) return null;
  const { rows } = await turso.execute(`
    SELECT 
      (SELECT COUNT(*) FROM alumni_profiles WHERE approval_status = 'approved') as alumniCount,
      (SELECT COUNT(*) FROM job_referrals) as referralsCount,
      (SELECT COUNT(*) FROM events WHERE approval_status = 'approved') as eventsCount,
      (SELECT COUNT(*) FROM alumni_articles WHERE approval_status = 'approved') as articlesCount
  `);
  const r: any = rows[0];
  return {
    alumniCount: Number(r.alumniCount) || 0,
    referralsCount: Number(r.referralsCount) || 0,
    eventsCount: Number(r.eventsCount) || 0,
    articlesCount: Number(r.articlesCount) || 0,
    departmentsCount: 8,
    endowmentAmount: "₹85 Lakh+",
  };
}

// 10. Hero & Footer Upserts
let heroTimelineColumnReady = false;
/** Idempotently adds hero.timeline on databases created before the Legacy Timeline existed. */
async function ensureHeroTimelineColumn(): Promise<void> {
  if (!turso || heroTimelineColumnReady) return;
  try {
    await turso.execute("ALTER TABLE hero ADD COLUMN timeline TEXT DEFAULT '[]'");
  } catch {
    // Column already exists
  }
  heroTimelineColumnReady = true;
}

export async function tursoSaveHero(hero: HeroData): Promise<void> {
  if (!turso) return;
  await ensureHeroTimelineColumn();
  const sql = `
    INSERT OR REPLACE INTO hero (
      id, top_badge_text, top_badge_icon, heading_line_1, heading_line_2, heading_highlight,
      description, primary_cta_label, primary_cta_href, primary_cta_icon,
      secondary_cta_label, secondary_cta_href, secondary_cta_icon,
      tertiary_cta_label, tertiary_cta_href, tertiary_cta_icon,
      slides, metric_cards, leadership_title, leadership_subtitle, leadership_cta_text,
      institution_name, institution_badge, institution_subtext, institution_tag_1, institution_tag_2,
      timeline, updated_at
    ) VALUES (
      'default', ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, datetime('now')
    )
  `;
  await turso.execute({
    sql,
    args: [
      hero.topBadgeText || "",
      hero.topBadgeIcon || "ShieldCheck",
      hero.headingLine1 || "",
      hero.headingLine2 || "",
      hero.headingHighlight || "",
      hero.description || "",
      hero.primaryCta?.label || "",
      hero.primaryCta?.href || "",
      hero.primaryCta?.icon || "",
      hero.secondaryCta?.label || "",
      hero.secondaryCta?.href || "",
      hero.secondaryCta?.icon || "",
      hero.tertiaryCta?.label || "",
      hero.tertiaryCta?.href || "",
      hero.tertiaryCta?.icon || "",
      safeJsonStringify(hero.slides || []),
      safeJsonStringify(hero.metricCards || []),
      hero.leadershipTitle || "",
      hero.leadershipSubtitle || "",
      hero.leadershipCtaText || "",
      hero.institutionName || "",
      hero.institutionBadge || "",
      hero.institutionSubtext || "",
      hero.institutionTag1 || "",
      hero.institutionTag2 || "",
      safeJsonStringify(hero.timeline || []),
    ],
  });
}

export async function tursoSaveFooter(footer: FooterData): Promise<void> {
  if (!turso) return;
  const sql = `
    INSERT OR REPLACE INTO footer (
      id, heritage_note, verification_badge, corridor_note, brand_title, brand_description,
      logo_text, logo_subtext, logo_image_url, campus_address, email, phone,
      departments, chapters, initiatives, legal_links, copyright_text, updated_at
    ) VALUES (
      'default', ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, datetime('now')
    )
  `;
  await turso.execute({
    sql,
    args: [
      footer.heritageNote || "",
      footer.verificationBadge || "",
      footer.corridorNote || "",
      footer.brandTitle || "",
      footer.brandDescription || "",
      footer.logoText || "",
      footer.logoSubtext || "",
      footer.logoImageUrl || "",
      footer.campusAddress || "",
      footer.email || "",
      footer.phone || "",
      safeJsonStringify(footer.departments || []),
      safeJsonStringify(footer.chapters || []),
      safeJsonStringify(footer.initiatives || []),
      safeJsonStringify(footer.legalLinks || []),
      footer.copyrightText || "",
    ],
  });
}

// 11. Generic Table CRUD for Content
export async function tursoInsertRow(table: string, row: Record<string, any>): Promise<void> {
  if (!turso) throw new Error("Turso database is not configured.");
  const keys = Object.keys(row);
  const values = keys.map((k) => {
    let val = row[k];
    if (typeof val === "boolean") return val ? 1 : 0;
    if (Array.isArray(val) || (typeof val === "object" && val !== null)) return JSON.stringify(val);
    return val ?? null;
  });
  const placeholders = keys.map(() => "?").join(", ");
  const columns = keys.map((k) => `"${k}"`).join(", ");
  await turso.execute({
    sql: `INSERT INTO "${table}" (${columns}) VALUES (${placeholders})`,
    args: values,
  });
}

export async function tursoUpdateRow(
  table: string,
  id: string,
  updates: Record<string, any>,
  ownerId?: string
): Promise<boolean> {
  if (!turso) return false;
  const keys = Object.keys(updates);
  if (keys.length === 0) return true;

  const setClauses = keys.map((k) => `"${k}" = ?`).join(", ");
  const values = keys.map((k) => {
    let val = updates[k];
    if (typeof val === "boolean") return val ? 1 : 0;
    if (Array.isArray(val) || (typeof val === "object" && val !== null)) return JSON.stringify(val);
    return val ?? null;
  });

  let sql = `UPDATE "${table}" SET ${setClauses}, updated_at = datetime('now') WHERE id = ?`;
  const args = [...values, id];
  if (ownerId) {
    sql += " AND owner_id = ?";
    args.push(ownerId);
  }

  const res = await turso.execute({ sql, args });
  return (res.rowsAffected || 0) > 0;
}

export async function tursoDeleteRow(table: string, id: string, ownerId?: string): Promise<boolean> {
  if (!turso) return false;
  let sql = `DELETE FROM "${table}" WHERE id = ?`;
  const args: any[] = [id];
  if (ownerId) {
    sql += " AND owner_id = ?";
    args.push(ownerId);
  }
  const res = await turso.execute({ sql, args });
  return (res.rowsAffected || 0) > 0;
}

export async function tursoGetItemById(table: string, id: string): Promise<any | null> {
  if (!turso) return null;
  const res = await turso.execute({
    sql: `SELECT * FROM "${table}" WHERE id = ? LIMIT 1`,
    args: [id],
  });
  return res.rows[0] || null;
}

export async function tursoGetOwnedItems(table: string, ownerId: string): Promise<any[]> {
  if (!turso) return [];
  const res = await turso.execute({
    sql: `SELECT * FROM "${table}" WHERE owner_id = ? ORDER BY submitted_at DESC`,
    args: [ownerId],
  });
  return res.rows;
}

export async function tursoCountOwnedItems(table: string, ownerId: string): Promise<number> {
  if (!turso) return 0;
  const res = await turso.execute({
    sql: `SELECT COUNT(*) as count FROM "${table}" WHERE owner_id = ?`,
    args: [ownerId],
  });
  return Number(res.rows[0]?.count) || 0;
}

// 12. User Account Operations in Turso
export async function tursoGetUserById(id: string): Promise<any | null> {
  if (!turso) return null;
  const res = await turso.execute({
    sql: "SELECT * FROM alumnex_users WHERE id = ? LIMIT 1",
    args: [id],
  });
  return res.rows[0] || null;
}

export async function tursoGetUserByIdentifier(identifier: string): Promise<any | null> {
  if (!turso) return null;
  const lower = identifier.toLowerCase();
  const res = await turso.execute({
    sql: "SELECT * FROM alumnex_users WHERE LOWER(username) = ? OR LOWER(email) = ? LIMIT 1",
    args: [lower, lower],
  });
  return res.rows[0] || null;
}

export async function tursoSaveUser(user: {
  id: string;
  name: string;
  email: string;
  username: string;
  batch?: string;
  password_hash: string;
  status: string;
  created_at?: string;
  last_login_at?: string | null;
  login_count?: number;
}): Promise<void> {
  if (!turso) return;
  const sql = `
    INSERT INTO alumnex_users (id, name, email, username, batch, password_hash, status, created_at, last_login_at, login_count)
    VALUES (?, ?, ?, ?, ?, ?, ?, COALESCE(?, datetime('now')), ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      email = excluded.email,
      username = excluded.username,
      batch = excluded.batch,
      password_hash = excluded.password_hash,
      status = excluded.status,
      last_login_at = excluded.last_login_at,
      login_count = excluded.login_count
  `;
  await turso.execute({
    sql,
    args: [
      user.id,
      user.name,
      user.email.toLowerCase(),
      user.username.toLowerCase(),
      user.batch || "",
      user.password_hash,
      user.status || "active",
      user.created_at || null,
      user.last_login_at || null,
      Number(user.login_count) || 0,
    ],
  });
}

export async function tursoGetAllUsers(): Promise<any[]> {
  if (!turso) return [];
  const res = await turso.execute("SELECT * FROM alumnex_users ORDER BY created_at DESC");
  return res.rows;
}

// 13. Staff Tribute Celebration Increment
export async function tursoIncrementCelebration(tributeId: string): Promise<number | null> {
  if (!turso) return null;
  await turso.execute({
    sql: "UPDATE staff_tributes SET celebration_count = celebration_count + 1 WHERE id = ?",
    args: [tributeId],
  });
  const res = await turso.execute({
    sql: "SELECT celebration_count FROM staff_tributes WHERE id = ? LIMIT 1",
    args: [tributeId],
  });
  return Number(res.rows[0]?.celebration_count) || 0;
}


export async function tursoToggleCelebration(tributeId: string, increment: boolean): Promise<number | null> {
  if (!turso) return null;
  const delta = increment ? 1 : -1;
  await turso.execute({
    sql: `UPDATE staff_tributes SET celebration_count = MAX(0, celebration_count + (${delta})) WHERE id = ?`,
    args: [tributeId],
  });
  const res = await turso.execute({
    sql: "SELECT celebration_count FROM staff_tributes WHERE id = ? LIMIT 1",
    args: [tributeId],
  });
  return Number(res.rows[0]?.celebration_count) || 0;
}

// 13. Site settings (JSON documents keyed by id: faculty_spotlight, articles_hero, news_settings)
let siteSettingsReady = false;
async function ensureSiteSettings(): Promise<void> {
  if (!turso || siteSettingsReady) return;
  await turso.execute(
    "CREATE TABLE IF NOT EXISTS site_settings (id TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at TEXT DEFAULT (datetime('now')))"
  );
  siteSettingsReady = true;
}

export async function tursoGetSetting<T = any>(key: string): Promise<T | null> {
  if (!turso) return null;
  await ensureSiteSettings();
  const res = await turso.execute({ sql: "SELECT data FROM site_settings WHERE id = ? LIMIT 1", args: [key] });
  const raw = res.rows[0]?.data;
  return raw ? safeJsonParse<T | null>(raw, null) : null;
}

export async function tursoSetSetting(key: string, data: any): Promise<void> {
  if (!turso) throw new Error("Turso database is not configured.");
  await ensureSiteSettings();
  await turso.execute({
    sql: "INSERT INTO site_settings (id, data, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = datetime('now')",
    args: [key, JSON.stringify(data)],
  });
}

// 14. Additive schema upgrades (idempotent) + generic upsert / raw-row helpers
const NEWS_CMS_COLUMNS: [string, string][] = [
  ["content", "TEXT"],
  ["author", "TEXT"],
  ["status", "TEXT DEFAULT 'published'"],
  ["placement", "TEXT DEFAULT 'auto'"],
  ["sort_order", "INTEGER DEFAULT 0"],
  ["show_in_ticker", "INTEGER DEFAULT 1"],
  ["ticker_text", "TEXT"],
];
let schemaUpgraded = false;
let alumniProfileColumnsReady = false;

export async function ensureAlumniRollNumberColumn(): Promise<void> {
  if (!turso || alumniProfileColumnsReady) return;
  const alumniInfo = await turso.execute("PRAGMA table_info(alumni_profiles)");
  const alumniColumns = new Set(alumniInfo.rows.map((row) => String(row.name)));
  for (const [name, definition] of [
    ["college_roll_number", "TEXT"],
    ["original_rating", "REAL"],
  ]) {
    if (!alumniColumns.has(name)) {
      try {
        await turso.execute(`ALTER TABLE alumni_profiles ADD COLUMN ${name} ${definition}`);
      } catch (error) {
        const refreshedInfo = await turso.execute("PRAGMA table_info(alumni_profiles)");
        const columnExists = refreshedInfo.rows.some((row) => String(row.name) === name);
        if (!columnExists) throw error;
      }
    }
  }
  alumniProfileColumnsReady = true;
}

export async function ensureTursoSchema(): Promise<void> {
  if (!turso || schemaUpgraded) return;
  const info = await turso.execute("PRAGMA table_info(news_items)");
  const have = new Set(info.rows.map((r: any) => String(r.name)));
  for (const [name, def] of NEWS_CMS_COLUMNS) {
    if (!have.has(name)) {
      try { await turso.execute(`ALTER TABLE news_items ADD COLUMN ${name} ${def}`); } catch { /* already added concurrently */ }
    }
  }
  await ensureAlumniRollNumberColumn();
  await ensureSiteSettings();
  schemaUpgraded = true;
}

const columnCache: Record<string, Set<string>> = {};
async function tableColumns(table: string): Promise<Set<string>> {
  if (!columnCache[table]) {
    const info = await turso!.execute(`PRAGMA table_info("${table}")`);
    columnCache[table] = new Set(info.rows.map((r: any) => String(r.name)));
  }
  return columnCache[table];
}

function toSqlValue(val: any) {
  if (typeof val === "boolean") return val ? 1 : 0;
  if (val !== null && typeof val === "object") return JSON.stringify(val);
  return val === undefined ? null : val;
}

/** INSERT ... ON CONFLICT(conflictKey) DO UPDATE; unknown columns are dropped, undefined values never overwrite. */
export async function tursoUpsertRow(table: string, row: Record<string, any>, conflictKey: string = "id"): Promise<void> {
  if (!turso) throw new Error("Turso database is not configured.");
  await ensureTursoSchema();
  const cols = await tableColumns(table);
  const keys = Object.keys(row).filter((k) => cols.has(k) && row[k] !== undefined);
  const updates = keys.filter((k) => k !== conflictKey && k !== "id" && k !== "created_at");
  const hasUpdatedAt = cols.has("updated_at") && !keys.includes("updated_at");
  const insertKeys = hasUpdatedAt ? [...keys, "updated_at"] : keys;
  const args = keys.map((k) => toSqlValue(row[k]));
  const valuesSql = keys.map(() => "?").join(", ") + (hasUpdatedAt ? ", datetime('now')" : "");
  const setSql = [...updates.map((k) => `"${k}" = excluded."${k}"`), ...(hasUpdatedAt ? [`"updated_at" = datetime('now')`] : [])].join(", ");
  await turso.execute({
    sql: `INSERT INTO "${table}" (${insertKeys.map((k) => `"${k}"`).join(", ")}) VALUES (${valuesSql}) ON CONFLICT("${conflictKey}") DO UPDATE SET ${setSql || `"${conflictKey}" = "${conflictKey}"`}`,
    args,
  });
}

const JSON_COLUMNS = new Set(["tags", "mentorship_areas", "participated_events"]);
const BOOL_COLUMNS = new Set(["featured", "mentorship_available", "show_in_ticker"]);

/** Rows as plain snake_case objects (JSON columns parsed, 0/1 flags -> booleans). */
export async function tursoRawRows(table: string, orderBy: string = "created_at DESC", where?: string, args: any[] = []): Promise<any[]> {
  if (!turso) return [];
  await ensureTursoSchema();
  const res = await turso.execute({ sql: `SELECT * FROM "${table}"${where ? ` WHERE ${where}` : ""} ORDER BY ${orderBy}`, args });
  return res.rows.map((r: any) => {
    const o: Record<string, any> = {};
    for (const k of Object.keys(r)) {
      if (/^\d+$/.test(k)) continue;
      let v = r[k];
      if (JSON_COLUMNS.has(k)) v = safeJsonParse(v, []);
      else if (BOOL_COLUMNS.has(k) && v !== null && v !== undefined) v = Boolean(Number(v));
      o[k] = v;
    }
    return o;
  });
}

export async function tursoDeleteWhere(table: string, column: string, value: any): Promise<boolean> {
  if (!turso) return false;
  const res = await turso.execute({ sql: `DELETE FROM "${table}" WHERE "${column}" = ?`, args: [value] });
  return (res.rowsAffected || 0) > 0;
}

/** Alumni rows with scorecard / endorsement / careerMilestones attached (snake_case, like the old PostgREST embeds). */
export async function tursoRawAlumniWithRelations(): Promise<any[]> {
  const [alumni, cards, ends, miles] = await Promise.all([
    tursoRawRows("alumni_profiles", "rank ASC"),
    tursoRawRows("scorecards", "alumni_id ASC"),
    tursoRawRows("college_endorsements", "alumni_id ASC"),
    tursoRawRows("career_milestones", "order_index ASC"),
  ]);
  return alumni.map((a) => ({
    ...a,
    scorecard: cards.find((c) => c.alumni_id === a.id) || null,
    endorsement: ends.find((e) => e.alumni_id === a.id) || null,
    careerMilestones: miles.filter((m) => m.alumni_id === a.id),
  }));
}
