import crypto from "crypto";
import { NextRequest } from "next/server";

/**
 * Server-verifiable user sessions for content submission.
 *
 * Login/Register (api/users) returns a signed token (HMAC-SHA256, 30 days). The browser sends it as
 * `Authorization: Bearer <token>` with every upload / edit / delete. The server checks the signature and that the
 * account still exists and is not disabled, so "who is this user" can never be forged from the client.
 */

const SECRET =
  process.env.USER_SESSION_SECRET ||
  process.env.ADMIN_SECRET_KEY ||
  "ppgit-alumnex-user-session-2026";

export interface AuthedUser {
  id: string;
  username: string;
  name: string;
  email: string;
  batch: string;
}

const b64 = (buf: Buffer | string) => Buffer.from(buf).toString("base64url");

function sign(payload: string): string {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
}

export function signUserToken(user: { id: string; username: string }, ttlDays = 30): string {
  const payload = b64(JSON.stringify({ id: user.id, u: user.username, exp: Date.now() + ttlDays * 86_400_000 }));
  return `${payload}.${sign(payload)}`;
}

export function verifyUserToken(token: string): { id: string; username: string } | null {
  const [payload, sig] = String(token || "").split(".");
  if (!payload || !sig) return null;
  const expected = sign(payload);
  const a = Buffer.from(sig);
  const e = Buffer.from(expected);
  if (a.length !== e.length || !crypto.timingSafeEqual(a, e)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8"));
    if (!data?.id || typeof data.exp !== "number" || data.exp < Date.now()) return null;
    return { id: String(data.id), username: String(data.u || "") };
  } catch {
    return null;
  }
}

export function getTokenFromRequest(req: NextRequest): string | null {
  const auth = req.headers.get("authorization") || "";
  if (auth.toLowerCase().startsWith("bearer ")) return auth.slice(7).trim();
  return req.headers.get("x-user-token");
}

async function findUserById(id: string): Promise<any | null> {
  try {
    const { tursoGetUserById } = await import("@/lib/tursoSync");
    return (await tursoGetUserById(id)) || null;
  } catch {
    return null;
  }
}

/** Verified, active user behind the request, or null (=> respond 401). */
export async function getAuthedUser(req: NextRequest): Promise<AuthedUser | null> {
  const token = getTokenFromRequest(req);
  if (!token) return null;
  const claims = verifyUserToken(token);
  if (!claims) return null;
  const row = await findUserById(claims.id);
  if (!row) return null;
  if ((row.status || "active") === "disabled") return null;
  return {
    id: row.id,
    username: row.username || claims.username,
    name: row.name || claims.username,
    email: row.email || "",
    batch: row.batch || "",
  };
}
