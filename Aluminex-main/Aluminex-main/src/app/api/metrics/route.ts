import { NextResponse } from "next/server";
import { tursoGetMetrics } from "@/lib/tursoSync";
import { isTursoConfigured } from "@/lib/turso";

export async function GET() {
  try {
    if (!isTursoConfigured) {
      return NextResponse.json({ success: false, error: "Turso database is not configured." }, { status: 503 });
    }
    const metrics = await tursoGetMetrics();
    return NextResponse.json({ success: true, metrics, source: "turso" });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
