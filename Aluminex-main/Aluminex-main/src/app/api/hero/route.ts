import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { DEFAULT_HERO_DATA } from "@/lib/adminDataStore";
import { HeroData } from "@/types/alumnex";
import { verifyAdminAuth } from "@/lib/auth";
import fs from "fs";
import path from "path";

const PERSISTENT_FILE_PATH = path.join(process.cwd(), "src", "data", "hero-data.json");

function readPersistentFile(): HeroData {
  try {
    if (fs.existsSync(PERSISTENT_FILE_PATH)) {
      const content = fs.readFileSync(PERSISTENT_FILE_PATH, "utf-8");
      const parsed = JSON.parse(content);
      if (parsed && typeof parsed === "object") {
        return {
          ...DEFAULT_HERO_DATA,
          ...parsed,
          slides: Array.isArray(parsed.slides) && parsed.slides.length > 0 ? parsed.slides : DEFAULT_HERO_DATA.slides,
          metricCards: Array.isArray(parsed.metricCards) && parsed.metricCards.length > 0 ? parsed.metricCards : DEFAULT_HERO_DATA.metricCards,
        };
      }
    }
  } catch (err) {
    console.warn("Could not read persistent hero file:", err);
  }
  return DEFAULT_HERO_DATA;
}

/** Current stored hero: Turso is the source of truth; the bundled JSON file only supplies defaults. */
async function readCurrent(): Promise<HeroData> {
  try {
    const { isTursoConfigured } = await import("@/lib/turso");
    if (isTursoConfigured) {
      const { tursoGetHero } = await import("@/lib/tursoSync");
      const stored = await tursoGetHero();
      if (stored) return stored;
    }
  } catch (err: any) {
    console.warn("Turso hero read notice:", err?.message);
  }
  return readPersistentFile();
}

// GET: Read Hero Data from Turso
export async function GET() {
  try {
    // 1. Attempt to query Turso 'hero' table
    try {
      const { isTursoConfigured } = await import("@/lib/turso");
      if (isTursoConfigured) {
        const { tursoGetHero } = await import("@/lib/tursoSync");
        const tursoHero = await tursoGetHero();
        if (tursoHero) {
          return NextResponse.json({ success: true, hero: tursoHero, source: "turso" });
        }
      }
    } catch (e: any) {
      console.warn("Turso hero fetch check:", e?.message);
    }

    // Nothing stored in Turso yet: serve the bundled defaults
    const fileData = readPersistentFile();
    return NextResponse.json({ success: true, hero: fileData, source: "defaults" });
  } catch (err: any) {
    console.warn("GET /api/hero fallback to persistent file:", err.message);
    const fileData = readPersistentFile();
    return NextResponse.json(
      { success: true, hero: fileData, source: "fallback" },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  }
}

// POST: Upsert / Save Hero Data to Turso
export async function POST(req: NextRequest) {
  try {
    if (!verifyAdminAuth(req)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Admin authorization required" },
        { status: 401 }
      );
    }

    const body: Partial<HeroData> & { force?: boolean } = await req.json();
    const current = await readCurrent();

    // Optimistic concurrency / conflict detection
    if (body.updatedAt && current.updatedAt && !body.force) {
      const clientTime = new Date(body.updatedAt).getTime();
      const serverTime = new Date(current.updatedAt).getTime();
      if (serverTime - clientTime > 2000) {
        return NextResponse.json(
          {
            success: false,
            conflict: true,
            error: "Conflict detected: The hero section was recently updated by another administrator. Please refresh before saving.",
            serverUpdatedAt: current.updatedAt,
          },
          { status: 409 }
        );
      }
    }

    const normalizedHero: HeroData = {
      ...current,
      ...body,
      id: "default",
      updatedAt: new Date().toISOString(),
    };

    // 1. Convert any base64 images to Vercel Blob
    if (Array.isArray(normalizedHero.slides)) {
      const { uploadBase64ToBlob } = await import("@/lib/blobStorage");
      for (const s of normalizedHero.slides) {
        if (s.url && s.url.startsWith("data:image/")) {
          s.url = await uploadBase64ToBlob(s.url, "hero", "slide");
        }
      }
    }

    // 2. Persist to Turso (single source of truth); failures must surface to the admin
    const { tursoSaveHero } = await import("@/lib/tursoSync");
    await tursoSaveHero(normalizedHero);

    try { revalidatePath("/"); } catch {}
    return NextResponse.json({ success: true, hero: normalizedHero, source: "turso" });
  } catch (err: any) {
    console.error("POST /api/hero error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// PUT: Identical to POST for idempotent updates
export async function PUT(req: NextRequest) {
  return POST(req);
}

// DELETE: Reset Hero back to Default PPGIT Configuration
export async function DELETE(req: NextRequest) {
  try {
    if (!verifyAdminAuth(req)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Admin authorization required" },
        { status: 401 }
      );
    }

    // Reset in Turso
    const { tursoSaveHero } = await import("@/lib/tursoSync");
    await tursoSaveHero(DEFAULT_HERO_DATA);

    try { revalidatePath("/"); } catch {}
    return NextResponse.json({
      success: true,
      hero: DEFAULT_HERO_DATA,
      message: "Hero section reset to default PPGIT configuration",
    });
  } catch (err: any) {
    console.error("DELETE /api/hero error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
