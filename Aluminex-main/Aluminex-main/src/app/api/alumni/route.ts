import { NextRequest, NextResponse } from "next/server";
import { getAuthedUser } from "@/lib/serverUserAuth";
import { normalizeCollegeId } from "@/lib/collegeUtils";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const domain = searchParams.get("domain");
    const rawCollegeId = searchParams.get("collegeId");
    const collegeId = rawCollegeId && rawCollegeId !== "all" ? normalizeCollegeId(rawCollegeId) : undefined;
    const search = searchParams.get("search");
    const status = searchParams.get("status") || "approved";

    // 1. Attempt Turso query
    try {
      const { isTursoConfigured } = await import("@/lib/turso");
      if (isTursoConfigured) {
        const { tursoGetAlumni } = await import("@/lib/tursoSync");
        let alumni = await tursoGetAlumni(undefined, status);
        if (collegeId) {
          alumni = alumni.filter((profile) => normalizeCollegeId(profile.collegeId) === collegeId);
        }
        if (domain && domain !== "all") {
          alumni = alumni.filter((a) => a.domain?.toLowerCase() === domain.toLowerCase());
        }
        if (search && search.trim()) {
          const q = search.toLowerCase().trim();
          alumni = alumni.filter(
            (a) =>
              a.name.toLowerCase().includes(q) ||
              a.company.toLowerCase().includes(q) ||
              a.currentRole.toLowerCase().includes(q) ||
              a.domain.toLowerCase().includes(q)
          );
        }
        return NextResponse.json({ success: true, alumni, source: "turso" });
      }
    } catch (e: any) {
      console.error("Turso alumni query failed:", e?.message);
      throw e;
    }

    return NextResponse.json({ success: false, error: "Turso database is not configured." }, { status: 503 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DOMAINS = [
  "DeepTech / AI",
  "Enterprise SaaS",
  "Core Engineering & Automotive",
  "FinTech",
  "Semiconductors",
  "Aerospace",
];

const clip = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

/**
 * POST /api/alumni — public "Create Alumni Profile" submission.
 * Stores the profile in Turso as PENDING (it goes live only after admin approval), including the required
 * Email Address that later links event attendance requests to this profile. Emails are unique (case-insensitive).
 */
export async function POST(req: NextRequest) {
  try {
    // Only logged-in users can add a profile; the owner is the verified user (never taken from the request body)
    const user = await getAuthedUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, code: "LOGIN_REQUIRED", error: "Please log in or create an account to add your alumni profile." },
        { status: 401 }
      );
    }
    const body = await req.json();

    const email = clip(body.email, 160).toLowerCase();
    const name = clip(body.name, 120);
    const id = clip(body.id, 80);

    if (name.length < 2) return NextResponse.json({ success: false, error: "Please enter your full name." }, { status: 400 });
    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json({ success: false, code: "INVALID_EMAIL", error: "Please enter a valid email address." }, { status: 400 });
    }
    if (!/^custom-alumni-[A-Za-z0-9_-]+$/.test(id)) {
      return NextResponse.json({ success: false, error: "Invalid profile id." }, { status: 400 });
    }

    let avatarUrl = clip(body.avatarUrl, 2_000_000) || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80";
    if (avatarUrl.startsWith("data:image/")) {
      const { uploadBase64ToBlob } = await import("@/lib/blobStorage");
      avatarUrl = await uploadBase64ToBlob(avatarUrl, "avatars", "alumni-avatar");
    }

    const row = {
      id,
      rank: 1,
      name,
      email,
      avatar_url: avatarUrl,
      fallback_initials: clip(body.fallbackInitials, 4) || name.split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("") || "AL",
      college_id: clip(body.collegeId, 32) || "ppgit",
      college_name: clip(body.collegeName, 120) || "PPG Institute of Technology",
      college_short: clip(body.collegeShort, 64) || "PPGIT",
      college_roll_number: clip(body.collegeRollNumber, 64) || null,
      degree: clip(body.degree, 120) || "B.E. Engineering",
      batch_year: clip(body.batchYear, 32) || "2023",
      current_role: clip(body.currentRole, 120) || "Alumni Professional",
      company: clip(body.company, 120) || "Independent / Tech",
      location: clip(body.location, 120) || "Coimbatore, India",
      domain: DOMAINS.includes(String(body.domain)) ? String(body.domain) : clip(body.domain, 64) || "DeepTech / AI",
      overall_score: 0,
      star_rating: 0,
      original_rating: 0,
      participated_events: JSON.stringify([]),
      bio: clip(body.bio, 4000),
      mentorship_available: body.mentorshipAvailable !== false ? 1 : 0,
      mentorship_areas: JSON.stringify(Array.isArray(body.mentorshipAreas) ? body.mentorshipAreas.slice(0, 12).map((a: unknown) => clip(a, 80)) : []),
      featured: 0,
      linkedin_url: clip(body.linkedinUrl, 300) || null,
      approval_status: "pending", // never trust the client with approval
      owner_id: user.id,
    };

    const { turso } = await import("@/lib/turso");
    if (!turso) {
      return NextResponse.json({ success: false, error: "Database not configured." }, { status: 500 });
    }
    const { ensureAlumniRollNumberColumn } = await import("@/lib/tursoSync");
    await ensureAlumniRollNumberColumn();

    // Check per-account submission cap (max 3 profiles per account)
    const countRes = await turso.execute({
      sql: "SELECT COUNT(*) as c FROM alumni_profiles WHERE owner_id = ?",
      args: [user.id],
    });
    if ((Number(countRes.rows[0]?.c) || 0) >= 3) {
      return NextResponse.json({ success: false, error: "You can add up to 3 alumni profiles per account." }, { status: 429 });
    }

    const idCheck = await turso.execute({
      sql: "SELECT id FROM alumni_profiles WHERE id = ? LIMIT 1",
      args: [id],
    });
    if (idCheck.rows.length > 0) {
      return NextResponse.json(
        { success: false, code: "PROFILE_EXISTS", error: "This profile already exists and was not overwritten." },
        { status: 409 }
      );
    }

    // Check email uniqueness
    const emailCheck = await turso.execute({
      sql: "SELECT id FROM alumni_profiles WHERE LOWER(email) = LOWER(?) LIMIT 1",
      args: [email],
    });
    if (emailCheck.rows.length > 0) {
      return NextResponse.json(
        { success: false, code: "EMAIL_EXISTS", error: "An alumni profile with this email address already exists." },
        { status: 409 }
      );
    }

    // Insert directly into Turso
    const keys = Object.keys(row);
    const values = keys.map((k) => (row as any)[k]);
    const placeholders = keys.map(() => "?").join(", ");
    const columns = keys.map((k) => `"${k}"`).join(", ");

    await turso.execute({
      sql: `INSERT INTO alumni_profiles (${columns}) VALUES (${placeholders})`,
      args: values,
    });

    return NextResponse.json({ success: true, id, status: "pending" });
  } catch (err: any) {
    console.error("POST /api/alumni error:", err);
    return NextResponse.json({ success: false, error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
