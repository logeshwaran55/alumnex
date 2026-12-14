import { NextRequest, NextResponse } from "next/server";
import { tursoGetArticles } from "@/lib/tursoSync";
import { isTursoConfigured } from "@/lib/turso";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "approved";
    const tag = searchParams.get("tag");

    if (!isTursoConfigured) {
      return NextResponse.json({ success: false, error: "Turso database is not configured." }, { status: 503 });
    }

    let articles = await tursoGetArticles(status);
    if (tag && tag !== "All") {
      articles = articles.filter((a: any) => (a.tags || []).includes(tag));
    }
    return NextResponse.json({ success: true, articles, source: "turso" });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
