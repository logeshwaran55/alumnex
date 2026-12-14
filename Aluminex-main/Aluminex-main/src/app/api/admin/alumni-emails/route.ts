import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/auth";
import { turso } from "@/lib/turso";

/**
 * GET /api/admin/alumni-emails — { emails: { [alumniId]: email } } for the Admin Portal profile form.
 * Admin-only: alumni emails are never included in the public alumni/sync responses.
 */
export async function GET(req: NextRequest) {
  if (!verifyAdminAuth(req)) {
    return NextResponse.json({ success: false, error: "Unauthorized: Valid administrative session required." }, { status: 401 });
  }
  try {
    const emails: Record<string, string> = {};
    if (turso) {
      const res = await turso.execute("SELECT id, email FROM alumni_profiles WHERE email IS NOT NULL AND email <> ''");
      for (const r of res.rows as any[]) emails[String(r.id)] = String(r.email);
    }
    return NextResponse.json({ success: true, emails, migrated: true });
  } catch {
    return NextResponse.json({ success: true, emails: {}, migrated: false });
  }
}
