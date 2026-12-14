import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAuthedUser, AuthedUser } from "@/lib/serverUserAuth";

/**
 * User content API for the five categories: Alumni Directory, Alumni Articles, Campus News, Events & Reunions,
 * Faculty & Staff Tributes.
 *
 *   POST   { category, data }       create (alumni profiles are created through POST /api/alumni)
 *   PUT    { category, id, data }   edit  - own content only; goes back to "pending" for re-approval
 *   DELETE ?category=&id=           delete - own content only
 *   GET    ?mine=1[&category=]      the logged-in user's own items (any status)
 *
 * Every call needs the signed session token from login (Authorization: Bearer ...). Rows are written with the
 * service role AFTER the token is verified and carry owner_id = the verified user, so ownership cannot be spoofed.
 * New and edited content is "pending" until an admin approves it (Admin Portal -> User Submissions).
 */

import {
  tursoInsertRow,
  tursoUpdateRow,
  tursoDeleteRow,
  tursoGetOwnedItems,
  tursoGetItemById,
  tursoCountOwnedItems,
} from "@/lib/tursoSync";
import { uploadBase64ToBlob } from "@/lib/blobStorage";

const MAX_ITEMS_PER_CATEGORY = 50;
const DEFAULT_AVATAR = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80";
const NEWS_CATEGORIES = ["Placement", "Endowment", "Accreditation", "Innovation", "Campus Life"];
const EVENT_TYPES = ["Reunion", "Tech Talk / Webinar", "City Meet"];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Category = "alumni" | "article" | "news" | "event" | "tribute";
type Row = Record<string, any>;
type Built = { row: Row } | { error: string };

// ---------- input helpers ----------
const str = (v: unknown, max: number) => String(v ?? "").replace(/\r\n/g, "\n").trim().slice(0, max);
const line = (v: unknown, max: number) => str(v, max).replace(/\s+/g, " ");
const today = () => new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

function tags(v: unknown, fallback: string[]): string[] {
  const list = Array.isArray(v) ? v : String(v ?? "").split(",");
  const out = list.map((t) => line(t, 40)).filter(Boolean).slice(0, 10);
  return out.length ? out : fallback;
}

/** https URL, site-relative path or a small image data URL; anything else is dropped. */
function imageRef(v: unknown): string | null {
  const s = str(v, 1_600_000);
  if (!s) return null;
  if (/^https:\/\/[^\s]{3,500}$/i.test(s) || /^\/[^\s]{1,300}$/.test(s)) return s;
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(s) && s.length <= 1_500_000) return s;
  return null;
}

function initials(name: string): string {
  return name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("") || "AL";
}

function need(label: string, value: string, min: number): string | null {
  return value.length < min ? `${label} must be at least ${min} characters.` : null;
}

// ---------- per-category definitions ----------
interface Def {
  table: string;
  prefix: string;
  build: (d: any, user: AuthedUser, existing?: Row) => Built;
  toItem: (r: Row) => { title: string; subtitle: string; fields: Record<string, any> };
}

const DEFS: Record<Exclude<Category, "alumni">, Def> & { alumni: Pick<Def, "table" | "toItem"> } = {
  alumni: {
    table: "alumni_profiles",
    toItem: (r) => ({
      title: r.name,
      subtitle: `${r.current_role || ""} • ${r.company || ""}`,
      fields: {
        name: r.name, email: r.email || "", currentRole: r.current_role, company: r.company, degree: r.degree,
        batchYear: r.batch_year, location: r.location, domain: r.domain, bio: r.bio || "", linkedinUrl: r.linkedin_url || "",
      },
    }),
  },

  article: {
    table: "alumni_articles",
    prefix: "art-u",
    build: (d, user) => {
      const title = line(d.title, 200);
      const abstract = str(d.abstract, 800);
      const content = str(d.content, 20000);
      const authorName = line(d.authorName, 120) || user.name;
      const err = need("Article title", title, 5) || need("Abstract", abstract, 20) || need("Author name", authorName, 2);
      if (err) return { error: err };
      return {
        row: {
          title, abstract, content: content || null, author_name: authorName,
          author_role: line(d.authorRole, 120) || "Alumnus",
          author_batch: line(d.authorBatch, 32) || (user.batch ? `PPGIT '${user.batch.slice(-2)}` : "PPGIT Alum"),
          author_avatar: imageRef(d.authorAvatar) || DEFAULT_AVATAR,
          domain: line(d.domain, 64) || "DeepTech & AI",
          published_date: today(),
          read_time: `${Math.max(3, Math.round((abstract.length + content.length) / 900))} min read`,
          downloads_count: 0,
          tags: tags(d.tags, ["Engineering"]),
        },
      };
    },
    toItem: (r) => ({
      title: r.title,
      subtitle: `${r.domain} • ${r.author_name}`,
      fields: {
        title: r.title, abstract: r.abstract, content: r.content || "", authorName: r.author_name, authorRole: r.author_role,
        authorBatch: r.author_batch, domain: r.domain, tags: (r.tags || []).join(", "),
      },
    }),
  },

  news: {
    table: "news_items",
    prefix: "news-u",
    build: (d) => {
      const title = line(d.title, 200);
      const summary = str(d.summary, 1200);
      const category = String(d.category || "");
      const err = need("Headline", title, 5) || need("Summary", summary, 20) ||
        (NEWS_CATEGORIES.includes(category) ? null : "Please choose a news category.");
      if (err) return { error: err };
      return {
        row: {
          title, category, summary, date: today(),
          image_url: imageRef(d.imageUrl) || "/images/ppg-tech-campus.jpg",
          featured: false,
        },
      };
    },
    toItem: (r) => ({
      title: r.title,
      subtitle: `${r.category} • ${r.date}`,
      fields: { title: r.title, category: r.category, summary: r.summary, imageUrl: r.image_url?.startsWith("data:") ? "" : r.image_url || "" },
    }),
  },

  event: {
    table: "events",
    prefix: "evt-u",
    build: (d, user) => {
      const title = line(d.title, 200);
      const description = str(d.description, 2000);
      const date = line(d.date, 64);
      const type = String(d.type || "");
      const err = need("Event title", title, 5) || need("Description", description, 20) || need("Event date", date, 3) ||
        (EVENT_TYPES.includes(type) ? null : "Please choose an event type.");
      if (err) return { error: err };
      return {
        row: {
          title, type, event_date: date, time: line(d.time, 64) || "5:00 PM IST",
          location: line(d.location, 160) || "PPGIT Campus", organizer: line(d.organizer, 160) || user.name,
          attendees_count: 0, featured_guest: line(d.featuredGuest, 160) || "Distinguished Alumni", description,
        },
      };
    },
    toItem: (r) => ({
      title: r.title,
      subtitle: `${r.type} • ${r.event_date}`,
      fields: {
        title: r.title, type: r.type, date: r.event_date, time: r.time, location: r.location, organizer: r.organizer,
        featuredGuest: r.featured_guest, description: r.description,
      },
    }),
  },

  tribute: {
    table: "staff_tributes",
    prefix: "trib-u",
    build: (d, user) => {
      const professorName = line(d.professorName, 120);
      const story = str(d.tributeStory, 5000);
      const authorName = line(d.authorName, 120) || user.name;
      const err = need("Professor / staff name", professorName, 3) || need("Tribute story", story, 30) || need("Your name", authorName, 2);
      if (err) return { error: err };
      return {
        row: {
          professor_name: professorName, professor_title: line(d.professorTitle, 120) || "Professor & Mentor",
          department: line(d.department, 120) || "Computer Science & Engineering",
          college_id: "ppgit", college_name: "PPG Institute of Technology",
          author_name: authorName, author_batch: line(d.authorBatch, 32) || user.batch || "2020",
          author_degree: line(d.authorDegree, 120) || "B.E.", author_company: line(d.authorCompany, 120) || "Alumnus",
          author_avatar: imageRef(d.authorAvatar), author_initials: initials(authorName),
          tribute_story: story, throwback_photo_url: imageRef(d.throwbackPhotoUrl),
          celebration_count: 0, tags: tags(d.tags, ["PPGITPride"]), date: today(),
        },
      };
    },
    toItem: (r) => ({
      title: r.professor_name,
      subtitle: `${r.professor_title} • ${r.department}`,
      fields: {
        professorName: r.professor_name, professorTitle: r.professor_title, department: r.department, authorName: r.author_name,
        authorBatch: r.author_batch, authorDegree: r.author_degree, authorCompany: r.author_company,
        tributeStory: r.tribute_story, tags: (r.tags || []).join(", "),
      },
    }),
  },
};

const CATEGORIES = Object.keys(DEFS) as Category[];

// ---------- plumbing ----------
function fail(status: number, error: string, code?: string) {
  return NextResponse.json({ success: false, error, ...(code ? { code } : {}) }, { status });
}

const MIGRATION_ERROR =
  "Database update needed: the user-content columns are missing in Turso. Apply turso_schema.sql.";

async function emailTaken(email: string, alumniId: string): Promise<boolean> {
  const { turso } = await import("@/lib/turso");
  if (!turso) return false;
  const r = await turso.execute({ sql: "SELECT id FROM alumni_profiles WHERE lower(email) = ? AND id <> ? LIMIT 1", args: [email.toLowerCase(), alumniId] });
  return r.rows.length > 0;
}

function isMissingColumn(text: string) {
  return /PGRST204|42703|owner_id|approval_status|submitted_at/i.test(text) && /column|PGRST204|42703/i.test(text);
}

function revalidate() {
  try {
    for (const p of ["/", "/directory", "/articles", "/news", "/events", "/tributes"]) revalidatePath(p);
  } catch {
    // best effort
  }
}

function isCategory(v: unknown): v is Category {
  return typeof v === "string" && (CATEGORIES as string[]).includes(v);
}

async function ensureMediaInBlob(row: Row): Promise<Row> {
  const imageKeys = ["cover_image", "image_url", "throwback_photo_url", "author_avatar", "avatar_url"];
  for (const k of imageKeys) {
    if (row[k] && typeof row[k] === "string" && row[k].startsWith("data:image/")) {
      row[k] = await uploadBase64ToBlob(row[k], "user-content", k);
    }
  }
  return row;
}

async function readOwned(table: string, id: string): Promise<{ row?: Row; status?: number; error?: string }> {
  try {
    const row = await tursoGetItemById(table, id);
    return row ? { row } : { status: 404, error: "Item not found." };
  } catch (err: any) {
    console.error("readOwned error:", err);
    return { status: 500, error: "Database error." };
  }
}

// ---------- GET: my content ----------
export async function GET(req: NextRequest) {
  try {
    const user = await getAuthedUser(req);
    if (!user) return fail(401, "Please log in to see your submissions.");
    const wanted = new URL(req.url).searchParams.get("category");
    const cats = isCategory(wanted) ? [wanted] : CATEGORIES;

    const items: any[] = [];
    for (const category of cats) {
      const def = DEFS[category];
      const rows = await tursoGetOwnedItems(def.table, user.id);
      for (const r of rows) {
        const item = def.toItem(r);
        items.push({
          category,
          id: r.id,
          title: item.title,
          subtitle: item.subtitle,
          status: r.approval_status || "approved",
          submittedAt: r.submitted_at,
          fields: item.fields,
        });
      }
    }
    return NextResponse.json({ success: true, items });
  } catch (err) {
    console.error("GET /api/content error:", err);
    return fail(500, "Something went wrong. Please try again.");
  }
}

// ---------- POST: create ----------
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthedUser(req);
    if (!user) return fail(401, "Please log in or create an account to upload content.");
    const body = await req.json().catch(() => null);
    const category = body?.category;
    if (!isCategory(category)) return fail(400, "Unknown category.");
    if (category === "alumni") return fail(400, "Alumni profiles are created through /api/alumni.");

    const def = DEFS[category];
    const built = def.build(body?.data || {}, user);
    if ("error" in built) return fail(400, built.error);

    // per-user cap per category (spam guard)
    const count = await tursoCountOwnedItems(def.table, user.id);
    if (count >= MAX_ITEMS_PER_CATEGORY) {
      return fail(429, `You have reached the limit of ${MAX_ITEMS_PER_CATEGORY} submissions in this category.`);
    }

    const id = `${def.prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    let row: Row = {
      id,
      ...built.row,
      owner_id: user.id,
      approval_status: "pending",
      submitted_at: new Date().toISOString(),
    };

    // Ensure any embedded media is stored on Vercel Blob
    row = await ensureMediaInBlob(row);

    await tursoInsertRow(def.table, row);
    revalidate();
    return NextResponse.json({
      success: true,
      id,
      status: "pending",
      message: "Submitted! It will appear publicly once an admin approves it.",
    });
  } catch (err) {
    console.error("POST /api/content error:", err);
    return fail(500, "Something went wrong. Please try again.");
  }
}

// ---------- PUT: edit own content ----------
export async function PUT(req: NextRequest) {
  try {
    const user = await getAuthedUser(req);
    if (!user) return fail(401, "Please log in to edit your content.");
    const body = await req.json().catch(() => null);
    const category = body?.category;
    const id = String(body?.id || "");
    if (!isCategory(category) || !id) return fail(400, "Category and id are required.");

    const def = DEFS[category];
    const found = await readOwned(def.table, id);
    if (!found.row) return fail(found.status || 404, found.error || "Item not found.");
    if (found.row.owner_id !== user.id) return fail(404, "Item not found.");

    let patch: Row;
    if (category === "alumni") {
      const d = body?.data || {};
      const name = line(d.name, 120);
      const email = line(d.email, 160).toLowerCase();
      const err = need("Name", name, 2) || (EMAIL_REGEX.test(email) ? null : "Please enter a valid email address.");
      if (err) return fail(400, err);
      if (await emailTaken(email, id)) return fail(409, "An alumni profile with this email address already exists.", "EMAIL_EXISTS");
      patch = {
        name,
        email,
        current_role: line(d.currentRole, 120) || found.row.current_role,
        company: line(d.company, 120) || found.row.company,
        degree: line(d.degree, 120) || found.row.degree,
        batch_year: line(d.batchYear, 32) || found.row.batch_year,
        location: line(d.location, 120) || found.row.location,
        domain: line(d.domain, 64) || found.row.domain,
        bio: str(d.bio, 4000),
        linkedin_url: line(d.linkedinUrl, 300) || null,
      };
    } else {
      const built = (def as Def).build(body?.data || {}, { id: user.id, username: user.username, name: user.name, email: user.email, batch: user.batch }, found.row);
      if ("error" in built) return fail(400, built.error);
      patch = built.row;
      delete patch.downloads_count;
      delete patch.celebration_count;
      delete patch.attendees_count;
      delete patch.featured;
    }

    // Ensure media uploads are pushed to Vercel Blob
    patch = await ensureMediaInBlob(patch);

    // Edits are moderated again
    patch = { ...patch, approval_status: "pending", submitted_at: new Date().toISOString() };
    const ok = await tursoUpdateRow(def.table, id, patch, user.id);
    if (!ok) return fail(404, "Item not found.");

    revalidate();
    return NextResponse.json({
      success: true,
      id,
      status: "pending",
      message: "Changes saved. They will appear publicly once an admin approves them.",
    });
  } catch (err) {
    console.error("PUT /api/content error:", err);
    return fail(500, "Something went wrong. Please try again.");
  }
}

// ---------- DELETE: delete own content ----------
export async function DELETE(req: NextRequest) {
  try {
    const user = await getAuthedUser(req);
    if (!user) return fail(401, "Please log in to delete your content.");
    const params = new URL(req.url).searchParams;
    const category = params.get("category");
    const id = (params.get("id") || "").trim();
    if (!isCategory(category) || !id) return fail(400, "Category and id are required.");

    const def = DEFS[category];
    const found = await readOwned(def.table, id);
    if (!found.row) return fail(found.status || 404, found.error || "Item not found.");
    if (found.row.owner_id !== user.id) return fail(404, "Item not found.");

    const ok = await tursoDeleteRow(def.table, id, user.id);
    if (!ok) return fail(502, "Could not delete right now. Please try again.");

    revalidate();
    return NextResponse.json({ success: true, message: "Deleted." });
  } catch (err) {
    console.error("DELETE /api/content error:", err);
    return fail(500, "Something went wrong. Please try again.");
  }
}
