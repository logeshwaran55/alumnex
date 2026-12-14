/**
 * basePath helpers for serving Alumnex under /alumnex.
 * next/link and router.push add the basePath automatically; plain fetch() calls,
 * image src values and CSS/metadata URLs do not, so root-relative paths go through withBasePath().
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** Prefixes root-relative paths ("/images/x.jpg", "/api/news") with the basePath.
 *  Absolute URLs, protocol-relative URLs, data:/blob: URLs, hashes and already-prefixed paths are returned unchanged. */
export function withBasePath<T>(path: T): T {
  if (typeof path !== "string" || !BASE_PATH) return path;
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  if (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`)) return path;
  return `${BASE_PATH}${path}` as T;
}
