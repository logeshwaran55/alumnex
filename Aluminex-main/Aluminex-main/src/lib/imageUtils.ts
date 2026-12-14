/**
 * Image Upload, Validation, and Optimization Utility
 * Provides safe file validation, client-side dimension clamping, and URL validation.
 */

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
];

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export interface ImageValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validate image file type and size before reading or uploading
 */
export function validateImageFile(
  file: File,
  maxSizeBytes: number = MAX_IMAGE_SIZE_BYTES
): ImageValidationResult {
  if (!file) {
    return { valid: false, error: "No file was selected." };
  }

  // 1. MIME type validation
  const fileType = (file.type || "").toLowerCase();
  const fileName = (file.name || "").toLowerCase();
  const validExtension = /\.(jpe?g|png|webp|gif|svg)$/i.test(fileName);

  if (!ALLOWED_IMAGE_TYPES.includes(fileType) && !validExtension) {
    return {
      valid: false,
      error: "Invalid file format. Please upload a JPEG, PNG, WebP, or GIF image.",
    };
  }

  // 2. Size validation
  if (file.size > maxSizeBytes) {
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);
    const maxInMB = (maxSizeBytes / (1024 * 1024)).toFixed(0);
    return {
      valid: false,
      error: `File size (${sizeInMB}MB) exceeds the maximum allowed limit of ${maxInMB}MB.`,
    };
  }

  return { valid: true };
}

/**
 * Check if a string is a valid image URL, relative path, or data URI
 */
export function isValidImageUrl(url?: string | null): boolean {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (trimmed.length === 0) return false;

  // Local static paths (e.g. /images/...)
  if (trimmed.startsWith("/")) return true;

  // Data URIs
  if (trimmed.startsWith("data:image/")) return true;

  // HTTP/HTTPS URLs
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Client-side image compression and resizing using Canvas
 * Prevents multi-megabyte base64 strings from exhausting localStorage or crashing payloads
 */
export function compressAndResizeImage(
  file: File,
  maxWidth: number = 800,
  maxHeight: number = 800,
  quality: number = 0.85
): Promise<string> {
  return new Promise((resolve, reject) => {
    const validation = validateImageFile(file);
    if (!validation.valid) {
      return reject(new Error(validation.error || "Invalid image file"));
    }

    // SVG files do not need raster canvas resizing
    if (file.type === "image/svg+xml") {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error("Failed to read SVG file"));
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Calculate clamped aspect-ratio preserving dimensions
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          return resolve(reader.result as string);
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, width, height);

        // Export as JPEG with controlled quality
        const compressedDataUrl = canvas.toDataURL("image/jpeg", quality);
        resolve(compressedDataUrl);
      };

      img.onerror = () => {
        reject(new Error("Failed to decode image data"));
      };

      img.src = reader.result as string;
    };

    reader.onerror = () => {
      reject(new Error("Failed to read image file from disk"));
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Upload an image File directly to Vercel Blob via /api/upload
 * Returns the public persistent CDN URL (e.g. https://...blob.vercel-storage.com/...)
 */
export async function uploadImageToBlob(
  file: File,
  folder: string = "uploads"
): Promise<string> {
  const validation = validateImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.error || "Invalid image file");
  }

  const formData = new FormData();
  formData.append("file", file);

  const url = `/api/upload?filename=${encodeURIComponent(file.name)}&folder=${encodeURIComponent(folder)}`;
  const res = await fetch(url, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const errorJson = await res.json().catch(() => ({}));
    throw new Error(errorJson.error || `Upload failed with HTTP ${res.status}`);
  }

  const data = await res.json();
  if (!data.success || !data.url) {
    throw new Error(data.error || "Vercel Blob did not return an image URL");
  }

  return data.url;
}
