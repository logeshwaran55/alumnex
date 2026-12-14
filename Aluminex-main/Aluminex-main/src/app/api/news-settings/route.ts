import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminAuth } from "@/lib/auth";
import { tursoGetSetting, tursoSetSetting } from "@/lib/tursoSync";

// GET: the saved News page settings (null when nothing has been saved yet: the site then uses its defaults)
export async function GET() {
  try {
    const settings = await tursoGetSetting("news_settings");
    return NextResponse.json({ success: true, settings: settings || null });
  } catch {
    return NextResponse.json({ success: true, settings: null });
  }
}

// POST: save the News page settings (admin only)
export async function POST(req: NextRequest) {
  if (!verifyAdminAuth(req)) {
    return NextResponse.json({ success: false, error: "Unauthorized: Admin authorization required" }, { status: 401 });
  }
  try {
    const settings = await req.json();
    await tursoSetSetting("news_settings", settings);
    revalidatePath("/news");
    revalidatePath("/");
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
