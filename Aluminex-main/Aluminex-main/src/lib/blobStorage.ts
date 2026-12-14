import { put } from "@vercel/blob";

/**
 * Server-side helper to ensure all uploaded images (data URIs or buffers)
 * are stored on Vercel Blob CDN rather than embedded as large database strings.
 */
export async function uploadBase64ToBlob(
  dataUriOrUrl: string,
  folder: string = "uploads",
  prefix: string = "media"
): Promise<string> {
  if (!dataUriOrUrl || typeof dataUriOrUrl !== "string") return dataUriOrUrl;

  // Already a remote CDN/storage URL
  if (dataUriOrUrl.startsWith("http://") || dataUriOrUrl.startsWith("https://")) {
    return dataUriOrUrl;
  }

  // Relative static asset path (/images/...)
  if (dataUriOrUrl.startsWith("/")) {
    return dataUriOrUrl;
  }

  // Detect Data URI
  const match = dataUriOrUrl.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) return dataUriOrUrl;

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    console.warn("BLOB_READ_WRITE_TOKEN not set; skipping Vercel Blob upload");
    return dataUriOrUrl;
  }

  try {
    const rawExt = match[1].toLowerCase().replace("jpeg", "jpg");
    const ext = ["jpg", "png", "webp", "gif"].includes(rawExt) ? rawExt : "jpg";
    const buffer = Buffer.from(match[2], "base64");
    const blob = await put(`${folder}/${prefix}-${Date.now()}.${ext}`, buffer, {
      access: "public",
      token,
      addRandomSuffix: true,
    });
    return blob.url;
  } catch (err: any) {
    console.error("Failed to upload base64 to Vercel Blob:", err?.message);
    return dataUriOrUrl;
  }
}
