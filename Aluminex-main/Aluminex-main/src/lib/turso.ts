import { createClient, Client } from "@libsql/client";

const tursoUrl = process.env.TURSO_DATABASE_URL || "";
const tursoAuthToken = process.env.TURSO_AUTH_TOKEN || "";

export const isTursoConfigured = Boolean(
  tursoUrl &&
  tursoAuthToken &&
  !tursoUrl.includes("your-db-org")
);

export const turso: Client | null = isTursoConfigured
  ? createClient({
      url: tursoUrl,
      authToken: tursoAuthToken,
    })
  : null;

/**
 * Safely parse JSON strings stored in SQLite TEXT columns
 */
export function safeJsonParse<T>(value: any, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "object") return value as T;
  if (typeof value !== "string") return fallback;
  try {
    const parsed = JSON.parse(value);
    return parsed as T;
  } catch {
    return fallback;
  }
}

/**
 * Safely stringify objects or arrays for SQLite TEXT columns
 */
export function safeJsonStringify(value: any, fallback: string = "[]"): string {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value);
  } catch {
    return fallback;
  }
}
