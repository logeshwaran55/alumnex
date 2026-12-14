import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { DEFAULT_ARTICLES_HERO_DATA } from "@/lib/adminDataStore";
import { ArticlesHeroData } from "@/types/alumnex";
import { verifyAdminAuth } from "@/lib/auth";
import { tursoGetSetting, tursoSetSetting } from "@/lib/tursoSync";
import fs from "fs";
import path from "path";

const PERSISTENT_FILE_PATH = path.join(process.cwd(), "src", "data", "articles-hero.json");

function readPersistentFile(): ArticlesHeroData {
  try {
    if (fs.existsSync(PERSISTENT_FILE_PATH)) {
      const content = fs.readFileSync(PERSISTENT_FILE_PATH, "utf-8");
      const parsed = JSON.parse(content);
      return {
        ...DEFAULT_ARTICLES_HERO_DATA,
        ...parsed,
        featuredArticleIds: Array.isArray(parsed.featuredArticleIds)
          ? parsed.featuredArticleIds
          : DEFAULT_ARTICLES_HERO_DATA.featuredArticleIds,
      };
    }
  } catch (err) {
    console.warn("Failed reading articles-hero.json, falling back to defaults:", err);
  }
  return DEFAULT_ARTICLES_HERO_DATA;
}

// GET: Return current Articles & Research Hero configuration
export async function GET() {
  const fileData = readPersistentFile();

  try {
    const stored = await tursoGetSetting("articles_hero");
    if (stored) {
      return NextResponse.json({ ...fileData, ...stored }, {
        headers: { "Cache-Control": "no-store" },
      });
    }
  } catch (err) {
    console.warn("Turso articles_hero read failed, using bundled defaults:", err);
  }

  return NextResponse.json(fileData, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

// POST: Save updated Articles & Research Hero configuration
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

    const updatedData: ArticlesHeroData = {
      ...DEFAULT_ARTICLES_HERO_DATA,
      ...body,
      featuredArticleIds: Array.isArray(body.featuredArticleIds)
        ? body.featuredArticleIds
        : DEFAULT_ARTICLES_HERO_DATA.featuredArticleIds,
      updatedAt: new Date().toISOString(),
    };

    // Persist to Turso (single source of truth)
    await tursoSetSetting("articles_hero", updatedData);

    // Revalidate frontend cache for articles page and homepage
    revalidatePath("/articles");
    revalidatePath("/");

    return NextResponse.json({
      success: true,
      message: "Research & articles hero section updated successfully.",
      data: updatedData,
    });
  } catch (error) {
    console.error("Articles hero save error:", error);
    return NextResponse.json({ error: "Internal server error occurred while saving." }, { status: 500 });
  }
}

