import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { DEFAULT_PPGIT_FOOTER } from "@/lib/adminDataStore";
import { FooterData } from "@/types/alumnex";
import { verifyAdminAuth } from "@/lib/auth";
import fs from "fs";
import path from "path";

const PERSISTENT_FILE_PATH = path.join(process.cwd(), "src", "data", "footer-data.json");

function readPersistentFile(): FooterData {
  try {
    if (fs.existsSync(PERSISTENT_FILE_PATH)) {
      const content = fs.readFileSync(PERSISTENT_FILE_PATH, "utf-8");
      const parsed = JSON.parse(content);
      if (parsed && typeof parsed === "object") {
        return {
          ...DEFAULT_PPGIT_FOOTER,
          ...parsed,
          departments: Array.isArray(parsed.departments) ? parsed.departments : DEFAULT_PPGIT_FOOTER.departments,
          chapters: Array.isArray(parsed.chapters) ? parsed.chapters : DEFAULT_PPGIT_FOOTER.chapters,
          initiatives: Array.isArray(parsed.initiatives) ? parsed.initiatives : DEFAULT_PPGIT_FOOTER.initiatives,
          legalLinks: Array.isArray(parsed.legalLinks) ? parsed.legalLinks : DEFAULT_PPGIT_FOOTER.legalLinks,
        };
      }
    }
  } catch (err) {
    console.warn("Could not read persistent footer file:", err);
  }
  return DEFAULT_PPGIT_FOOTER;
}

/** Current stored footer: Turso is the source of truth; the bundled JSON file only supplies defaults. */
async function readCurrent(): Promise<FooterData> {
  try {
    const { isTursoConfigured } = await import("@/lib/turso");
    if (isTursoConfigured) {
      const { tursoGetFooter } = await import("@/lib/tursoSync");
      const stored = await tursoGetFooter();
      if (stored) return stored;
    }
  } catch (err: any) {
    console.warn("Turso footer read notice:", err?.message);
  }
  return readPersistentFile();
}

// GET: Read Footer Data from Turso
export async function GET() {
  try {
    // 1. Attempt to query Turso 'footer' table
    try {
      const { isTursoConfigured } = await import("@/lib/turso");
      if (isTursoConfigured) {
        const { tursoGetFooter } = await import("@/lib/tursoSync");
        const tursoFooter = await tursoGetFooter();
        if (tursoFooter) {
          return NextResponse.json({ success: true, footer: tursoFooter, source: "turso" });
        }
      }
    } catch (e: any) {
      console.warn("Turso footer fetch check:", e?.message);
    }

    // Nothing stored in Turso yet: serve the bundled defaults
    const fileData = readPersistentFile();
    return NextResponse.json({ success: true, footer: fileData, source: "defaults" });
  } catch (err: any) {
    console.warn("GET /api/footer fallback to persistent file:", err.message);
    const fileData = readPersistentFile();
    return NextResponse.json(
      { success: true, footer: fileData, source: "fallback" },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  }
}

// POST: Upsert / Save Footer Data to Turso
export async function POST(req: NextRequest) {
  try {
    if (!verifyAdminAuth(req)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Admin authorization required" },
        { status: 401 }
      );
    }

    const body: Partial<FooterData> & { force?: boolean } = await req.json();
    const current = await readCurrent();

    // Concurrency / conflict detection
    if (body.updatedAt && current.updatedAt && !body.force) {
      const clientTime = new Date(body.updatedAt).getTime();
      const serverTime = new Date(current.updatedAt).getTime();
      if (serverTime - clientTime > 2000) {
        return NextResponse.json(
          {
            success: false,
            conflict: true,
            error: "Conflict detected: The footer section was recently modified by another administrator. Please refresh before saving.",
            serverUpdatedAt: current.updatedAt,
          },
          { status: 409 }
        );
      }
    }

    const normalizedFooter: FooterData = {
      ...current,
      ...body,
      id: "default",
      updatedAt: new Date().toISOString(),
    };

    // Persist to Turso (single source of truth); failures must surface to the admin
    const { tursoSaveFooter } = await import("@/lib/tursoSync");
    await tursoSaveFooter(normalizedFooter);

    try { revalidatePath("/"); } catch {}
    return NextResponse.json({ success: true, footer: normalizedFooter, source: "turso" });
  } catch (err: any) {
    console.error("POST /api/footer error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// PUT: Identical to POST for idempotent updates
export async function PUT(req: NextRequest) {
  return POST(req);
}

// DELETE: Reset Footer back to Default PPGIT Configuration
export async function DELETE(req: NextRequest) {
  try {
    if (!verifyAdminAuth(req)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Admin authorization required" },
        { status: 401 }
      );
    }

    const { tursoSaveFooter } = await import("@/lib/tursoSync");
    await tursoSaveFooter(DEFAULT_PPGIT_FOOTER);

    try { revalidatePath("/"); } catch {}
    return NextResponse.json({
      success: true,
      footer: DEFAULT_PPGIT_FOOTER,
      message: "Footer reset to default PPGIT configuration",
    });
  } catch (err: any) {
    console.error("DELETE /api/footer error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
