/**
 * Event attendance verification: a submission is only "verified" when BOTH the email and the name match an
 * existing Alumni Directory profile. Used when a request is submitted, when the Admin Portal lists requests,
 * and again at approval time (so a stale status can never award a reward).
 */

import { turso } from "@/lib/turso";

export interface DirectoryProfile {
  id: string;
  name: string;
  email: string;
  starRating: number;
}

export interface ProfileDirectory {
  profiles: DirectoryProfile[];
  /** false when alumni_profiles.email does not exist yet (database migration not run) */
  emailColumnReady: boolean;
}

export type VerificationStatus = "verified" | "name_mismatch" | "email_not_found";

export interface RequestVerification {
  status: VerificationStatus;
  profileId?: string;
  profileName?: string;
  profileRating?: number;
  message: string;
}

export function normalizeEmail(value: string): string {
  return (value || "").trim().toLowerCase();
}

/** lowercase, letters/digits only, single spaces — "  Jegan-Kumar  P." => "jegan kumar p" */
export function normalizePersonName(value: string): string {
  return (value || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Names match when they are identical after normalisation, or when every word of the shorter name appears in the
 * longer one ("Jegankumar Perumal" ~ "Jegankumar P Perumal"). A single shared first name is NOT enough.
 */
export function namesMatch(a: string, b: string): boolean {
  const x = normalizePersonName(a);
  const y = normalizePersonName(b);
  if (!x || !y) return false;
  if (x === y) return true;
  const tx = x.split(" ");
  const ty = y.split(" ");
  const [short, long] = tx.length <= ty.length ? [tx, ty] : [ty, tx];
  if (short.length < 2) return false;
  return short.every((t) => long.includes(t));
}

export async function fetchProfileDirectory(): Promise<ProfileDirectory> {
  if (!turso) return { profiles: [], emailColumnReady: false };
  try {
    const res = await turso.execute("SELECT id, name, email, star_rating FROM alumni_profiles");
    const profiles: DirectoryProfile[] = res.rows.map((r: any) => ({
      id: String(r.id),
      name: String(r.name || ""),
      email: normalizeEmail(String(r.email || "")),
      starRating: Number(r.star_rating) || 0,
    }));
    return { emailColumnReady: true, profiles };
  } catch (err) {
    console.warn("fetchProfileDirectory failed:", err);
    return { profiles: [], emailColumnReady: false };
  }
}

export function verifyRequest(
  request: { fullName: string; email: string },
  directory: ProfileDirectory
): RequestVerification {
  const email = normalizeEmail(request.email);
  const byEmail = email ? directory.profiles.find((p) => p.email && p.email === email) : undefined;

  if (!byEmail) {
    return {
      status: "email_not_found",
      message: directory.emailColumnReady
        ? "No alumni profile has this email address."
        : "Profile emails are not stored in the database yet (run the database migration, then add emails to the profiles).",
    };
  }
  if (!namesMatch(request.fullName, byEmail.name)) {
    return {
      status: "name_mismatch",
      profileId: byEmail.id,
      profileName: byEmail.name,
      profileRating: byEmail.starRating,
      message: `The email belongs to "${byEmail.name}", but the submitted name is "${request.fullName}".`,
    };
  }
  return {
    status: "verified",
    profileId: byEmail.id,
    profileName: byEmail.name,
    profileRating: byEmail.starRating,
    message: "Name and email match the alumni profile.",
  };
}
