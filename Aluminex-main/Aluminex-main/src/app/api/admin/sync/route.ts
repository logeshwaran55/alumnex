import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { calculateAlumniStarRating, deduplicateParticipations } from "@/lib/algorithms/scorecardAlgorithm";
import { verifyAdminAuth } from "@/lib/auth";
import { safeJsonParse, turso } from "@/lib/turso";
import { tursoUpsertRow, tursoDeleteWhere, tursoUpdateRow, tursoRawRows, tursoRawAlumniWithRelations } from "@/lib/tursoSync";
import { INSTITUTION_ALUMNI_PROFILES } from "@/data/institutionAlumni";
import { computeAlumniRanks } from "@/lib/algorithms/rankingAlgorithm";

// Map only fields present in the request so profile edits preserve participation and rating data.
function mapAlumniProfile(p: any) {
  const row: Record<string, any> = { id: p.id };
  const copy = (source: string, target: string, transform: (value: any) => any = (value) => value) => {
    if (p[source] !== undefined) row[target] = transform(p[source]);
  };

  copy("rank", "rank", (value) => Number(value));
  copy("name", "name");
  copy("avatarUrl", "avatar_url");
  copy("fallbackInitials", "fallback_initials");
  copy("collegeId", "college_id");
  copy("collegeName", "college_name");
  copy("collegeShort", "college_short");
  copy("degree", "degree");
  copy("batchYear", "batch_year", (value) => String(value));
  copy("currentRole", "current_role");
  copy("company", "company");
  copy("location", "location");
  copy("domain", "domain");
  copy("email", "email", (value) => typeof value === "string" ? value.trim().toLowerCase() : value);
  copy("starRating", "star_rating", Number);
  copy("originalRating", "original_rating", Number);
  copy("participatedEvents", "participated_events");
  copy("bio", "bio");
  copy("mentorshipAvailable", "mentorship_available", Boolean);
  copy("mentorshipAreas", "mentorship_areas");
  copy("featured", "featured", Boolean);
  copy("linkedinUrl", "linkedin_url");
  copy("approvalStatus", "approval_status", (value) =>
    value === "rejected" ? "rejected" : value === "pending" ? "pending" : "approved"
  );
  return row;
}

// Map frontend AlumniArticle to Supabase alumni_articles row
function mapArticle(a: any) {
  return {
    id: a.id,
    title: a.title,
    abstract: a.abstract || "",
    content: a.content || "",
    author_name: a.authorName || "PPGIT Alumnus",
    author_role: a.authorRole || "Software Engineer",
    author_batch: a.authorBatch || "PPGIT '20",
    author_avatar: a.authorAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
    domain: a.domain || "DeepTech & AI",
    published_date: a.publishedDate || "Recent",
    read_time: a.readTime || "5 min read",
    downloads_count: Number(a.downloadsCount) || 100,
    tags: Array.isArray(a.tags) ? a.tags : ["Engineering"],
    approval_status: a.approvalStatus === "rejected" ? "rejected" : a.approvalStatus === "pending" ? "pending" : "approved",
  };
}

// Map frontend EventItem to Supabase events row
function mapEvent(e: any) {
  return {
    id: e.id,
    title: e.title,
    type: e.type || "Reunion",
    event_date: e.date || e.event_date || "Upcoming",
    time: e.time || "5:00 PM IST",
    location: e.location || "PPGIT Auditorium",
    organizer: e.organizer || "PPG Alumni Association",
    attendees_count: Number(e.attendeesCount) || 100,
    featured_guest: e.featuredGuest || "Distinguished Alumni",
    description: e.description || "Official PPGIT Alumni Event",
  };
}

// Map frontend NewsItem to Supabase news_items row
function mapNews(n: any) {
  return {
    id: n.id,
    title: n.title,
    category: n.category || "Placement",
    date: n.date || "Today",
    summary: n.summary || "",
    image_url: n.imageUrl || "/images/ppg-tech-campus.jpg",
    featured: Boolean(n.featured !== false),
    ...newsCmsFields(n),
  };
}

// Admin-editable news fields (need supabase_news_cms.sql; saves fall back to the legacy columns without it)
function newsCmsFields(n: any) {
  return {
    content: n.content || null,
    author: n.author || null,
    status: n.status === "draft" ? "draft" : "published",
    placement: n.placement || "auto",
    sort_order: typeof n.sortOrder === "number" ? n.sortOrder : 0,
    show_in_ticker: n.showInTicker !== false,
    ticker_text: n.tickerText || null,
  };
}

// DB row -> admin-editable news fields
function newsFromRow(n: any) {
  return {
    content: n.content || undefined,
    author: n.author || undefined,
    status: n.status === "draft" ? "draft" : "published",
    placement: n.placement || "auto",
    sortOrder: typeof n.sort_order === "number" ? n.sort_order : undefined,
    showInTicker: n.show_in_ticker !== false,
    tickerText: n.ticker_text || undefined,
  };
}

// Map frontend StaffTributePost to Supabase staff_tributes row
function mapTribute(t: any) {
  return {
    id: t.id,
    professor_name: t.professorName,
    professor_title: t.professorTitle || "Professor & Mentor",
    department: t.department || "Computer Science & Engineering",
    college_id: t.collegeId || "ppgit",
    college_name: t.collegeName || "PPG Institute of Technology",
    author_name: t.authorName || "PPGIT Alumnus",
    author_batch: t.authorBatch || "2020",
    author_degree: t.authorDegree || "B.E.",
    author_company: t.authorCompany || "Tech Enterprise",
    author_avatar: t.authorAvatar || null,
    author_initials: t.authorInitials || "AL",
    tribute_story: t.tributeStory || "",
    throwback_photo_url: t.throwbackPhotoUrl || null,
    celebration_count: Number(t.celebrationCount) || 0,
    tags: Array.isArray(t.tags) ? t.tags : ["PPGITPride"],
    approval_status: t.approvalStatus === "rejected" ? "rejected" : t.approvalStatus === "pending" ? "pending" : "approved",
    date: t.date || "Today",
  };
}

function revalidatePublicPages() {
  try {
    revalidatePath("/");
    revalidatePath("/directory");
    revalidatePath("/events");
    revalidatePath("/articles");
    revalidatePath("/news");
  } catch (err) {
    console.warn("revalidatePath notice:", err);
  }
}

function jsonSuccess(data: any, init?: ResponseInit) {
  revalidatePublicPages();
  return NextResponse.json(data, init);
}

const TABLE_BY_ENTITY: Record<string, { table: string; map: (x: any) => any }> = {
  article: { table: "alumni_articles", map: mapArticle },
  event: { table: "events", map: mapEvent },
  news: { table: "news_items", map: mapNews },
  tribute: { table: "staff_tributes", map: mapTribute },
};

export async function POST(req: NextRequest) {
  try {
    if (!verifyAdminAuth(req)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Valid administrative session required." },
        { status: 401 }
      );
    }
    if (!turso) {
      return NextResponse.json({ success: false, error: "Turso database is not configured." }, { status: 503 });
    }

    const body = await req.json();
    const { action, payload } = body;

    if (!action) {
      return NextResponse.json({ success: false, error: "Missing required action parameter" }, { status: 400 });
    }

    // save_<entity> / delete_<entity> / update_<entity>_status for articles, events, news, tributes
    const m = /^(save|delete|update)_(article|event|news|tribute)(_status)?$/.exec(action);
    if (m) {
      const { table, map } = TABLE_BY_ENTITY[m[2]];
      if (m[1] === "save") {
        const row = map(payload);
        await tursoUpsertRow(table, row);
        return jsonSuccess({ success: true, [m[2]]: row });
      }
      if (m[1] === "delete") {
        const id = payload?.id || payload;
        await tursoDeleteWhere(table, "id", id);
        return jsonSuccess({ success: true });
      }
      const entityKey = m[2];
      const { id, status } = payload;
      if (payload[entityKey]) {
        await tursoUpsertRow(table, map({ ...payload[entityKey], approvalStatus: status }));
      } else {
        await tursoUpdateRow(table, id, { approval_status: status });
      }
      return jsonSuccess({ success: true });
    }

    switch (action) {
      // Alumni (profile + scorecard + endorsement)
      case "save_alumni": {
        const profileRow = mapAlumniProfile(payload);
        const email = (profileRow as any).email as string | undefined;
        if (email) {
          const dup = await turso.execute({
            sql: "SELECT id FROM alumni_profiles WHERE lower(email) = ? AND id <> ? LIMIT 1",
            args: [email, String(profileRow.id)],
          });
          if (dup.rows.length > 0) {
            return NextResponse.json(
              { success: false, code: "EMAIL_EXISTS", error: "Another alumni profile already uses this email address." },
              { status: 409 }
            );
          }
        }
        await tursoUpsertRow("alumni_profiles", profileRow);

        if (payload.scorecard) {
          await tursoUpsertRow(
            "scorecards",
            {
              id: `sc-${payload.id}`,
              alumni_id: payload.id,
              leadership_innovation: Number(payload.scorecard.leadershipInnovation) || 25,
              mentorship_contribution: Number(payload.scorecard.mentorshipContribution) || 20,
              industry_impact: Number(payload.scorecard.industryImpact) || 20,
              alma_mater_support: Number(payload.scorecard.almaMaterSupport) || 15,
            },
            "alumni_id"
          );
        }
        if (payload.endorsement) {
          await tursoUpsertRow(
            "college_endorsements",
            {
              id: `end-${payload.id}`,
              alumni_id: payload.id,
              quote: payload.endorsement.quote || "Verified PPGIT alumni member.",
              endorsed_by: payload.endorsement.endorsedBy || "Dr. V. Bindhu",
              designation: payload.endorsement.designation || "Principal, PPG Institute of Technology",
              date: payload.endorsement.date || "Verified Record",
            },
            "alumni_id"
          );
        }
        return jsonSuccess({ success: true, profile: profileRow });
      }

      case "delete_alumni": {
        const id = payload?.id || payload;
        const profileResult = await turso.execute({
          sql: "SELECT star_rating, participated_events FROM alumni_profiles WHERE id = ? LIMIT 1",
          args: [id],
        });
        const profile: any = profileResult.rows[0];
        const storedEvents = profile
          ? safeJsonParse<unknown[]>(profile.participated_events, [])
          : [];
        const hasStoredEvents =
          (Array.isArray(storedEvents) && storedEvents.length > 0) ||
          (typeof profile?.participated_events === "string" &&
            profile.participated_events.trim() !== "" &&
            profile.participated_events.trim() !== "[]");
        const attendanceTable = await turso.execute(
          "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'event_attendance_rewards' LIMIT 1"
        );
        const attendanceRecord = attendanceTable.rows.length > 0
          ? await turso.execute({
              sql: "SELECT 1 FROM event_attendance_rewards WHERE alumni_id = ? LIMIT 1",
              args: [id],
            })
          : { rows: [] };
        if (
          Number(profile?.star_rating) > 0 ||
          hasStoredEvents ||
          attendanceRecord.rows.length > 0
        ) {
          return NextResponse.json(
            {
              success: false,
              code: "ALUMNI_HAS_HISTORY",
              error: "This profile has rating or attendance history and cannot be deleted without losing historical data.",
            },
            { status: 409 }
          );
        }
        await tursoDeleteWhere("scorecards", "alumni_id", id);
        await tursoDeleteWhere("college_endorsements", "alumni_id", id);
        await tursoDeleteWhere("career_milestones", "alumni_id", id);
        await tursoDeleteWhere("alumni_profiles", "id", id);
        return jsonSuccess({ success: true });
      }

      case "update_alumni_status": {
        const { id, status, profile } = payload;
        if (profile) {
          const profileRow = mapAlumniProfile({ ...profile, approvalStatus: status });
          await tursoUpsertRow("alumni_profiles", profileRow);
        } else {
          await tursoUpdateRow("alumni_profiles", id, { approval_status: status });
        }
        return jsonSuccess({ success: true });
      }

      // Bulk sync of local admin data into Turso (upserts only; never deletes)
      case "sync_all": {
        const { alumni = [], articles = [], events = [], news = [], tributes = [] } = payload || {};
        const results: Record<string, number> = { alumni: 0, articles: 0, events: 0, news: 0, tributes: 0 };
        for (const a of alumni) {
          await tursoUpsertRow("alumni_profiles", mapAlumniProfile(a));
          results.alumni++;
        }
        for (const a of articles) { await tursoUpsertRow("alumni_articles", mapArticle(a)); results.articles++; }
        for (const e of events) { await tursoUpsertRow("events", mapEvent(e)); results.events++; }
        for (const n of news) { await tursoUpsertRow("news_items", mapNews(n)); results.news++; }
        for (const t of tributes) { await tursoUpsertRow("staff_tributes", mapTribute(t)); results.tributes++; }
        return jsonSuccess({ success: true, synced: results });
      }

      default:
        return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 });
    }
  } catch (err: any) {
    console.error("API /api/admin/sync error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    // Visitors only ever receive approved content; the Admin Portal (admin session) receives everything.
    const isAdmin = verifyAdminAuth(req);
    const visible = (rows: any[]) => (isAdmin ? rows : rows.filter((r) => !r.approval_status || r.approval_status === "approved"));
    const [articlesRows, alumniRows, eventsRows, newsRows, tributesRows] = await Promise.all([
      tursoRawRows("alumni_articles", "published_date DESC"),
      tursoRawAlumniWithRelations(),
      tursoRawRows("events", "event_date ASC"),
      tursoRawRows("news_items", "date DESC"),
      tursoRawRows("staff_tributes", "date DESC"),
    ]);

    const rawArticles = visible(articlesRows);
    const rawAlumni = visible(alumniRows);
    const rawEvents = visible(eventsRows);
    const rawNews = visible(newsRows).filter((n: any) => isAdmin || n.status !== "draft");
    const rawTributes = visible(tributesRows);

    const mappedAlumni: any[] = [];
    const seenAlumniIds = new Set<string>();
    const seenPersons = new Set<string>();

    const sortedAlumni = [...rawAlumni].sort(
      (a, b) => (Number(b.overall_score) || 0) - (Number(a.overall_score) || 0)
    );

    for (const row of sortedAlumni) {
      if (!row || row.id === "custom-alumni-1789632663650-sc0ew" || row.id === "custom-alumni-1789993971233-swmng" || seenAlumniIds.has(row.id)) continue;

      const normName = (row.name || "").trim().toLowerCase();
      const normBatch = String(row.batch_year || "").trim().toLowerCase();
      const personKey = normName && normBatch ? `${normName}:${normBatch}` : "";

      if (personKey && seenPersons.has(personKey)) continue;

      seenAlumniIds.add(row.id);
      if (personKey) seenPersons.add(personKey);

      const uniqueEvents = deduplicateParticipations(
        Array.isArray(row.participated_events) ? row.participated_events : []
      );
      const computedRating = calculateAlumniStarRating(uniqueEvents);

      const scorecardData = Array.isArray(row.scorecard) ? row.scorecard[0] : row.scorecard;
      const endorsementData = Array.isArray(row.endorsement) ? row.endorsement[0] : row.endorsement;
      const milestonesData = Array.isArray(row.careerMilestones)
        ? row.careerMilestones
        : Array.isArray(row.career_milestones)
        ? row.career_milestones
        : [];

      mappedAlumni.push({
        id: row.id,
        rank: Number(row.rank) || 1,
        name: row.name || "",
        avatarUrl: row.avatar_url || "",
        fallbackInitials:
          row.fallback_initials ||
          (row.name ? row.name.split(" ").slice(0, 2).map((w: string) => w[0]?.toUpperCase()).join("") : "AL"),
        collegeId: row.college_id || "ppgit",
        collegeName: row.college_name || "PPG Institute of Technology",
        collegeShort: row.college_short || "PPGIT",
        degree: row.degree || "B.E. Computer Science & Engineering",
        batchYear: String(row.batch_year || "2023"),
        currentRole: row.current_role || "Alumnus",
        company: row.company || "Enterprise",
        location: row.location || "Coimbatore, Tamil Nadu",
        domain: row.domain || "DeepTech / AI",
        email: (row.email || "") || undefined,
        overallScore: Number(row.overall_score) || 90,
        // The persisted rating is authoritative (admin-set base + approved event rewards); only recount when absent
        starRating:
          row.star_rating !== null && row.star_rating !== undefined && !isNaN(Number(row.star_rating))
            ? Number(row.star_rating)
            : uniqueEvents.length > 0
            ? computedRating
            : 0.0,
        originalRating:
          row.original_rating !== null &&
          row.original_rating !== undefined &&
          Number.isFinite(Number(row.original_rating))
            ? Number(row.original_rating)
            : undefined,
        participatedEvents: uniqueEvents,
        scorecard: scorecardData
          ? {
              leadershipInnovation: Number(scorecardData.leadership_innovation) || 25,
              mentorshipContribution: Number(scorecardData.mentorship_contribution) || 20,
              industryImpact: Number(scorecardData.industry_impact) || 20,
              almaMaterSupport: Number(scorecardData.alma_mater_support) || 15,
            }
          : { leadershipInnovation: 25, mentorshipContribution: 20, industryImpact: 20, almaMaterSupport: 15 },
        endorsement: endorsementData
          ? {
              quote: endorsementData.quote || "Verified alumni member.",
              endorsedBy: endorsementData.endorsed_by || "PPG Alumni Relations Directorate",
              designation: endorsementData.designation || "Institutional Board",
              date: endorsementData.date || "Active Member",
            }
          : { quote: "Verified PPGIT alumni member.", endorsedBy: "PPG Alumni Relations Directorate", designation: "Institutional Board", date: "Active Member" },
        bio: row.bio || "",
        careerMilestones: milestonesData.map((m: any) => ({
          year: String(m.year || ""),
          title: m.title || "",
          company: m.company || "",
          description: m.description || "",
        })),
        mentorshipAvailable: Boolean(row.mentorship_available !== false),
        mentorshipAreas: Array.isArray(row.mentorship_areas) ? row.mentorship_areas : ["Career Guidance"],
        featured: Boolean(row.featured) || Number(row.star_rating) >= 10,
        linkedinUrl: row.linkedin_url || undefined,
        approvalStatus: row.approval_status || "approved",
        submittedAt: row.submitted_at || row.created_at || undefined,
      });
    }

    // Merge base institution profiles if not present in Supabase
    const existingIds = new Set(mappedAlumni.map((a: any) => a.id));
    for (const instAlum of INSTITUTION_ALUMNI_PROFILES) {
      if (!existingIds.has(instAlum.id)) {
        mappedAlumni.push(instAlum);
      }
    }

    const articles = rawArticles.map((a: any) => ({
      id: a.id,
      title: a.title || "",
      abstract: a.abstract || "",
      content: a.content || "",
      authorName: a.author_name || a.authorName || "PPGIT Alumnus",
      authorRole: a.author_role || a.authorRole || "Engineer",
      authorBatch: a.author_batch || a.authorBatch || "PPGIT '20",
      authorAvatar: a.author_avatar || a.authorAvatar || "",
      domain: a.domain || "DeepTech & AI",
      publishedDate: a.published_date || a.publishedDate || "Recent",
      readTime: a.read_time || a.readTime || "5 min read",
      downloadsCount: Number(a.downloads_count || a.downloadsCount) || 100,
      tags: Array.isArray(a.tags) ? a.tags : ["Engineering"],
      approvalStatus: a.approval_status || a.approvalStatus || "approved",
    }));

    const events = rawEvents.map((e: any) => ({
      id: e.id,
      title: e.title || "",
      type: e.type || "Reunion",
      date: e.event_date || e.date || "Upcoming",
      time: e.time || "5:00 PM IST",
      location: e.location || "PPGIT Auditorium",
      organizer: e.organizer || "PPG Alumni Association",
      attendeesCount: Number(e.attendees_count || e.attendeesCount) || 100,
      featuredGuest: e.featured_guest || e.featuredGuest || "Distinguished Alumni",
      description: e.description || "",
    }));

    const news = rawNews.map((n: any) => ({
      id: n.id,
      title: n.title || "",
      category: n.category || "Placement",
      date: n.date || "Today",
      summary: n.summary || "",
      imageUrl: n.image_url || n.imageUrl || "/images/ppg-tech-campus.jpg",
      featured: Boolean(n.featured !== false),
      ...newsFromRow(n),
    }));

    const tributes = rawTributes.map((t: any) => ({
      id: t.id,
      professorName: t.professor_name || t.professorName || "",
      professorTitle: t.professor_title || t.professorTitle || "Professor & Mentor",
      department: t.department || "Computer Science & Engineering",
      collegeId: t.college_id || t.collegeId || "ppgit",
      collegeName: t.college_name || t.collegeName || "PPG Institute of Technology",
      authorName: t.author_name || t.authorName || "PPGIT Alumnus",
      authorBatch: String(t.author_batch || t.authorBatch || "2020"),
      authorDegree: t.author_degree || t.authorDegree || "B.E.",
      authorCompany: t.author_company || t.authorCompany || "Tech Enterprise",
      authorAvatar: t.author_avatar || t.authorAvatar || null,
      authorInitials: t.author_initials || t.authorInitials || "AL",
      tributeStory: t.tribute_story || t.tributeStory || "",
      throwbackPhotoUrl: t.throwback_photo_url || t.throwbackPhotoUrl || null,
      celebrationCount: Number(t.celebration_count || t.celebrationCount) || 0,
      tags: Array.isArray(t.tags) ? t.tags : ["PPGITPride"],
      approvalStatus: t.approval_status || t.approvalStatus || "approved",
      date: t.date || "Today",
    }));

    return NextResponse.json(
      {
        articles,
        alumni: computeAlumniRanks(mappedAlumni),
        events,
        news,
        tributes,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      }
    );
  } catch (err: any) {
    console.error("API /api/admin/sync GET error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
