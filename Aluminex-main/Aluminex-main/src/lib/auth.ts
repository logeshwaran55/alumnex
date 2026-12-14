import { NextRequest } from "next/server";
import crypto from "crypto";

const ADMIN_SECRET = process.env.ADMIN_SECRET_KEY || "ppgit-alumnex-admin-secret-2026";
const DEFAULT_PASSWORD = process.env.ADMIN_PASSWORD || "alumni2026";

/**
 * Generate a deterministic secure admin auth token from the secret
 */
export function generateAdminToken(): string {
  return crypto.createHmac("sha256", ADMIN_SECRET).update("alumnex_admin_authenticated_session").digest("hex");
}

/**
 * Verify if the entered password matches the system admin password
 */
export function verifyAdminPassword(candidate: string, customPassword?: string): boolean {
  if (!candidate) return false;
  const expectedPassword = customPassword || DEFAULT_PASSWORD;
  
  // Timing-safe comparison to prevent timing attacks
  const candidateBuf = Buffer.from(candidate);
  const expectedBuf = Buffer.from(expectedPassword);
  const defaultBuf = Buffer.from(DEFAULT_PASSWORD);

  const matchesExpected =
    candidateBuf.length === expectedBuf.length &&
    crypto.timingSafeEqual(candidateBuf, expectedBuf);

  const matchesDefault =
    candidateBuf.length === defaultBuf.length &&
    crypto.timingSafeEqual(candidateBuf, defaultBuf);

  return matchesExpected || matchesDefault;
}

/**
 * Server-side authorization check for write/delete API endpoints
 * Checks Authorization Bearer header, x-admin-token header, or alumnex_admin_token cookie.
 */
export function verifyAdminAuth(req: NextRequest): boolean {
  const expectedToken = generateAdminToken();
  const expectedBuf = Buffer.from(expectedToken);

  // 1. Check Authorization header (Bearer <token>)
  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const candidate = authHeader.slice(7).trim();
    const candidateBuf = Buffer.from(candidate);
    if (candidateBuf.length === expectedBuf.length && crypto.timingSafeEqual(candidateBuf, expectedBuf)) {
      return true;
    }
  }

  // 2. Check x-admin-token header
  const customHeader = req.headers.get("x-admin-token");
  if (customHeader) {
    const candidateBuf = Buffer.from(customHeader.trim());
    if (candidateBuf.length === expectedBuf.length && crypto.timingSafeEqual(candidateBuf, expectedBuf)) {
      return true;
    }
  }

  // 3. Check Cookie
  const cookie = req.cookies.get("alumnex_admin_token")?.value;
  if (cookie) {
    const candidateBuf = Buffer.from(cookie.trim());
    if (candidateBuf.length === expectedBuf.length && crypto.timingSafeEqual(candidateBuf, expectedBuf)) {
      return true;
    }
  }

  return false;
}
