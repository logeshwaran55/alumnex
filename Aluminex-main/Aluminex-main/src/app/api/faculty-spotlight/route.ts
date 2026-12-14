import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { DEFAULT_FACULTY_SPOTLIGHT } from "@/lib/adminDataStore";
import { FacultySpotlightSectionData } from "@/types/alumnex";
import { verifyAdminAuth } from "@/lib/auth";
import { tursoGetSetting, tursoSetSetting } from "@/lib/tursoSync";
import fs from "fs";
import path from "path";

const PERSISTENT_FILE_PATH = path.join(process.cwd(), "src", "data", "faculty-spotlight.json");

function readPersistentFile(): FacultySpotlightSectionData {
  try {
    if (fs.existsSync(PERSISTENT_FILE_PATH)) {
      const content = fs.readFileSync(PERSISTENT_FILE_PATH, "utf-8");
      const parsed = JSON.parse(content);
      return {
        ...DEFAULT_FACULTY_SPOTLIGHT,
        ...parsed,
        cards: Array.isArray(parsed.cards) ? parsed.cards : DEFAULT_FACULTY_SPOTLIGHT.cards,
      };
    }
  } catch (err) {
    console.warn("Failed reading faculty-spotlight.json, falling back to defaults:", err);
  }
  return DEFAULT_FACULTY_SPOTLIGHT;
}

// GET: Return current Faculty Spotlight section configuration
export async function GET() {
  let fileData = readPersistentFile();

  try {
    const stored = await tursoGetSetting("faculty_spotlight");
    if (stored) {
      return NextResponse.json({ ...fileData, ...stored }, {
        headers: { "Cache-Control": "no-store" },
      });
    }
  } catch (err) {
    console.warn("Turso faculty_spotlight read failed, using bundled defaults:", err);
  }

  return NextResponse.json(fileData, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

// POST: Save updated Faculty Spotlight section configuration
export async function POST(req: NextRequest) {
  const isAuthorized = verifyAdminAuth(req);
  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized. Admin privileges required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid payload format." }, { status: 400 });
    }

    const updatedData: FacultySpotlightSectionData = {
      ...DEFAULT_FACULTY_SPOTLIGHT,
      ...body,
      cards: Array.isArray(body.cards) ? body.cards : DEFAULT_FACULTY_SPOTLIGHT.cards,
      updatedAt: new Date().toISOString(),
    };

    // Persist to Turso (single source of truth)
    await tursoSetSetting("faculty_spotlight", updatedData);

    // Revalidate frontend cache for homepage and tributes
    revalidatePath("/");
    revalidatePath("/tributes");

    return NextResponse.json({
      success: true,
      message: "Faculty spotlight section updated successfully.",
      data: updatedData,
    });
  } catch (error) {
    console.error("Faculty spotlight save error:", error);
    return NextResponse.json({ error: "Internal server error occurred while saving." }, { status: 500 });
  }
}

