import { NextRequest, NextResponse } from "next/server";
import { tursoGetNews } from "@/lib/tursoSync";
import { isTursoConfigured } from "@/lib/turso";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");

    if (!isTursoConfigured) {
      return NextResponse.json({ success: false, error: "Turso database is not configured." }, { status: 503 });
    }

    let news = (await tursoGetNews("approved")).filter((n: any) => n.status !== "draft");
    if (category && category !== "All") {
      news = news.filter((n: any) => n.category === category);
    }
    return NextResponse.json({ success: true, news, source: "turso" });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
