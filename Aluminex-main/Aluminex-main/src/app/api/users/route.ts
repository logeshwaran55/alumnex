import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/auth";
import { signUserToken } from "@/lib/serverUserAuth";
import crypto from "crypto";

/**
 * Alumni member accounts (Create Account / Sign In) — surfaced in the Admin Portal.
 * Persistence: Turso table `alumnex_users`. Passwords are stored only as salted scrypt hashes.
 */

interface StoredUser {
  id: string;
  name: string;
  email: string;
  username: string;
  batch: string;
  passwordHash: string;
  status: "active" | "disabled";
  createdAt: string;
  lastLoginAt: string | null;
  loginCount: number;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}

function rowToUser(r: any): StoredUser {
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    username: r.username,
    batch: r.batch || "",
    passwordHash: r.password_hash,
    status: r.status === "disabled" ? "disabled" : "active",
    createdAt: r.created_at,
    lastLoginAt: r.last_login_at || null,
    loginCount: Number(r.login_count) || 0,
  };
}

function userToRow(u: StoredUser) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    username: u.username,
    batch: u.batch,
    password_hash: u.passwordHash,
    status: u.status,
    created_at: u.createdAt,
    last_login_at: u.lastLoginAt,
    login_count: u.loginCount,
  };
}

async function readUsers(): Promise<StoredUser[]> {
  const { tursoGetAllUsers } = await import("@/lib/tursoSync");
  const rows = await tursoGetAllUsers();
  return Array.isArray(rows) ? rows.map(rowToUser) : [];
}

async function saveUser(user: StoredUser, _all?: StoredUser[]): Promise<void> {
  const { tursoSaveUser } = await import("@/lib/tursoSync");
  await tursoSaveUser(userToRow(user));
}

function toPublic(u: StoredUser) {
  const { passwordHash: _omit, ...rest } = u;
  return rest;
}

function toSession(u: StoredUser) {
  return {
    id: u.id,
    username: u.username,
    name: u.name,
    email: u.email,
    role: "PPGIT Alumni Member",
    batch: u.batch || "",
    collegeShort: "PPGIT",
  };
}

const DEMO = { username: "karthik.s", password: "ppgit2026", name: "S. Karthikeyan", batch: "2018" };

export async function GET() {
  const users = await readUsers();
  const list = users
    .map(toPublic)
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  return NextResponse.json({ success: true, users: list });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const users = await readUsers();

    if (body.action === "register") {
      const name = String(body.name || "").trim();
      const email = String(body.email || "").trim().toLowerCase();
      const username = String(body.username || "").trim().toLowerCase();
      const batch = String(body.batch || "").trim();
      const password = String(body.password || "");

      if (name.length < 2) return NextResponse.json({ success: false, error: "Please enter your full name." }, { status: 400 });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ success: false, error: "Please enter a valid email address." }, { status: 400 });
      if (!/^[a-z0-9._-]{3,30}$/.test(username)) return NextResponse.json({ success: false, error: "Username must be 3-30 characters (letters, numbers, . _ -)." }, { status: 400 });
      if (batch && !/^\d{4}$/.test(batch)) return NextResponse.json({ success: false, error: "Batch year must be 4 digits (e.g. 2022)." }, { status: 400 });
      if (password.length < 6) return NextResponse.json({ success: false, error: "Password must be at least 6 characters long." }, { status: 400 });

      if (users.some((u) => u.email === email)) return NextResponse.json({ success: false, error: "An account with this email already exists." }, { status: 409 });
      if (users.some((u) => u.username === username)) return NextResponse.json({ success: false, error: "That username is already taken." }, { status: 409 });

      const now = new Date().toISOString();
      const user: StoredUser = {
        id: `user-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
        name,
        email,
        username,
        batch,
        passwordHash: hashPassword(password),
        status: "active",
        createdAt: now,
        lastLoginAt: null, // Account created; not signed in yet
        loginCount: 0,
      };
      await saveUser(user, users);
      return NextResponse.json({ success: true, user: toSession(user), token: signUserToken(user) });
    }

    if (body.action === "login") {
      const identifier = String(body.identifier || "").trim().toLowerCase();
      const password = String(body.password || "");
      if (!identifier || !password) {
        return NextResponse.json({ success: false, error: "Please enter your username/email and password." }, { status: 400 });
      }

      let user = users.find((u) => u.username === identifier || u.email === identifier);

      // Built-in demo account (shown as "Auto Fill" in the sign-in dialog): created on first use.
      if (!user && identifier === DEMO.username && password === DEMO.password) {
        user = {
          id: "user-demo-karthik",
          name: DEMO.name,
          email: "karthik.s@alumnex.ppg",
          username: DEMO.username,
          batch: DEMO.batch,
          passwordHash: hashPassword(DEMO.password),
          status: "active",
          createdAt: new Date().toISOString(),
          lastLoginAt: null,
          loginCount: 0,
        };
      }

      if (!user || !verifyPassword(password, user.passwordHash)) {
        return NextResponse.json({ success: false, error: "Invalid username or password." }, { status: 401 });
      }
      if (user.status === "disabled") {
        return NextResponse.json({ success: false, error: "This account has been disabled. Please contact the alumni office." }, { status: 403 });
      }

      const updated: StoredUser = { ...user, lastLoginAt: new Date().toISOString(), loginCount: user.loginCount + 1 };
      await saveUser(updated, users);
      return NextResponse.json({ success: true, user: toSession(updated), token: signUserToken(updated) });
    }

    return NextResponse.json({ success: false, error: "Unknown action." }, { status: 400 });
  } catch (err: any) {
    console.error("POST /api/users error:", err);
    return NextResponse.json({ success: false, error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

// Admin Portal: enable / disable an account
export async function PATCH(req: NextRequest) {
  try {
    if (!verifyAdminAuth(req)) {
      return NextResponse.json({ success: false, error: "Unauthorized: Admin session required." }, { status: 401 });
    }
    const { id, status } = await req.json();
    if (!id || typeof id !== "string" || (status !== "active" && status !== "disabled")) {
      return NextResponse.json({ success: false, error: "Invalid request payload." }, { status: 400 });
    }
    const users = await readUsers();
    const user = users.find((u) => u.id === id);
    if (!user) return NextResponse.json({ success: false, error: "User not found." }, { status: 404 });
    await saveUser({ ...user, status }, users);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// Admin Portal: delete an account
export async function DELETE(req: NextRequest) {
  try {
    if (!verifyAdminAuth(req)) {
      return NextResponse.json({ success: false, error: "Unauthorized: Admin session required." }, { status: 401 });
    }
    const id = new URL(req.url).searchParams.get("id");
    if (!id || typeof id !== "string") return NextResponse.json({ success: false, error: "Missing or invalid user id." }, { status: 400 });
    const { tursoDeleteRow } = await import("@/lib/tursoSync");
    await tursoDeleteRow("alumnex_users", id);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
