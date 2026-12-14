import { NextRequest, NextResponse } from "next/server";
import { tursoGetTributes, tursoToggleCelebration } from "@/lib/tursoSync";
import { tursoUpsertRow } from "@/lib/tursoSync";
import { isTursoConfigured } from "@/lib/turso";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "approved";
    const collegeId = searchParams.get("collegeId") || undefined;

    if (!isTursoConfigured) {
      return NextResponse.json({ success: false, error: "Turso database is not configured." }, { status: 503 });
    }
    const tributes = await tursoGetTributes(collegeId, status);
    return NextResponse.json({ success: true, tributes, source: "turso" });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, tributeId, tribute } = body;

    if (action === "celebrate" || action === "uncelebrate" || action === "toggleCelebrate") {
      const isIncrement = action === "celebrate" ? true : action === "uncelebrate" ? false : Boolean(body.celebrated);

      if (!isTursoConfigured) {
        return NextResponse.json({ success: false, error: "Turso database is not configured." }, { status: 503 });
      }
      const count = await tursoToggleCelebration(tributeId, isIncrement);
      return NextResponse.json({ success: true, celebrationCount: count });
    }

    if (tribute) {
      const row = {
        id: tribute.id || `trib-${Date.now()}`,
        professor_name: tribute.professorName,
        professor_title: tribute.professorTitle || "Professor & Mentor",
        department: tribute.department || "Computer Science & Engineering",
        college_id: tribute.collegeId || "ppgit",
        college_name: tribute.collegeName || "PPG Institute of Technology",
        author_name: tribute.authorName,
        author_batch: tribute.authorBatch || "2023",
        author_degree: tribute.authorDegree || "B.E.",
        author_company: tribute.authorCompany || "Tech Enterprise",
        author_avatar: tribute.authorAvatar || null,
        author_initials: tribute.authorInitials || "AL",
        tribute_story: tribute.tributeStory || "",
        throwback_photo_url: tribute.throwbackPhotoUrl || null,
        celebration_count: Number(tribute.celebrationCount) || 1,
        tags: Array.isArray(tribute.tags) ? tribute.tags : ["PPGITPride"],
        approval_status: tribute.approvalStatus || "pending",
        date: tribute.date || "Just now",
      };

      if (!isTursoConfigured) {
        return NextResponse.json({ success: false, error: "Turso database is not configured." }, { status: 503 });
      }
      await tursoUpsertRow("staff_tributes", row);

      return NextResponse.json({ success: true, tribute: row });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
