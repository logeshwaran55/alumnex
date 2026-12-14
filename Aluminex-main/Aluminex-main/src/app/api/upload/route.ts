import { put } from "@vercel/blob";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Universal Vercel Blob Upload Route for Alumnex Media
 * Accepts raw file stream or multipart/form-data with ?filename=...
 */
export async function POST(request: Request): Promise<NextResponse> {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    return NextResponse.json(
      { success: false, error: "BLOB_READ_WRITE_TOKEN is not configured in environment variables." },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const customFilename = searchParams.get("filename");
  const folder = searchParams.get("folder") || "uploads";

  try {
    const contentType = request.headers.get("content-type") || "";

    // Case 1: multipart/form-data
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file") as File | null;
      if (!file) {
        return NextResponse.json({ success: false, error: "No file provided in form data." }, { status: 400 });
      }

      const filename = customFilename || file.name || `media-${Date.now()}.jpg`;
      const blob = await put(`${folder}/${filename}`, file, {
        access: "public",
        token,
        addRandomSuffix: true,
      });

      return NextResponse.json({
        success: true,
        url: blob.url,
        downloadUrl: blob.downloadUrl,
        pathname: blob.pathname,
      });
    }

    // Case 2: raw stream body
    if (!request.body) {
      return NextResponse.json({ success: false, error: "Empty request body." }, { status: 400 });
    }

    const filename = customFilename || `media-${Date.now()}.jpg`;
    const blob = await put(`${folder}/${filename}`, request.body, {
      access: "public",
      token,
      addRandomSuffix: true,
    });

    return NextResponse.json({
      success: true,
      url: blob.url,
      downloadUrl: blob.downloadUrl,
      pathname: blob.pathname,
    });
  } catch (error: any) {
    console.error("Vercel Blob upload failed:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to upload file to Vercel Blob." },
      { status: 500 }
    );
  }
}
