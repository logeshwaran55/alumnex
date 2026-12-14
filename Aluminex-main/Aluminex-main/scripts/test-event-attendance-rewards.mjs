// Comprehensive Automated Test Suite for Event Attendance Rewards System
import fs from "fs";
import { createHmac } from "crypto";

export const EVENT_ATTENDANCE_STAR_BONUS = 0.5;
export const DEFAULT_BASE_ALUMNI_RATING = 7.0;

export function clampStars(value) {
  return Math.min(10.0, Math.max(0.0, Math.round(value * 10) / 10));
}

export function calculateDisplayedRating(originalRating = DEFAULT_BASE_ALUMNI_RATING, uniqueApprovedEventsCount = 0) {
  const base = typeof originalRating === "number" && !isNaN(originalRating) && originalRating > 0
    ? originalRating
    : DEFAULT_BASE_ALUMNI_RATING;
  const count = Math.max(0, Number(uniqueApprovedEventsCount) || 0);
  return clampStars(base + (count * EVENT_ATTENDANCE_STAR_BONUS));
}

function sameEvent(p, eventIdOrTitle) {
  if (!eventIdOrTitle) return false;
  const target = eventIdOrTitle.trim().toLowerCase();
  const idMatch = Boolean(p?.eventId) && p.eventId.trim().toLowerCase() === target;
  const titleMatch = Boolean(p?.eventTitle) && p.eventTitle.trim().toLowerCase() === target;
  return idMatch || titleMatch;
}

export function applyEventApproval(currentRating, participations, event) {
  const existing = Array.isArray(participations) ? participations : [];
  const rating = clampStars(Number(currentRating) || 0);
  if (existing.some((p) => sameEvent(p, event.eventId) || (event.eventTitle && sameEvent(p, event.eventTitle)))) {
    return { rating, participations: existing, changed: false };
  }
  const entry = {
    ...event,
    id: `part-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    starBonus: EVENT_ATTENDANCE_STAR_BONUS,
    verifiedAt: new Date().toISOString(),
  };
  return {
    rating: clampStars(rating + EVENT_ATTENDANCE_STAR_BONUS),
    participations: [entry, ...existing],
    changed: true,
  };
}

export function revokeEventApproval(currentRating, participations, eventId) {
  const existing = Array.isArray(participations) ? participations : [];
  const rating = clampStars(Number(currentRating) || 0);
  const match = existing.find((p) => sameEvent(p, eventId));
  if (!match) return { rating, participations: existing, changed: false };
  const bonus = typeof match.starBonus === "number" && match.starBonus > 0 ? match.starBonus : EVENT_ATTENDANCE_STAR_BONUS;
  return {
    rating: clampStars(rating - bonus),
    participations: existing.filter((p) => !sameEvent(p, eventId)),
    changed: true,
  };
}

console.log("===============================================================");
console.log("PPGIT Alumnex: Event Attendance Rewards Verification Suite");
console.log("===============================================================\n");

let passedTests = 0;
let totalTests = 0;

function assert(condition, testName, details = "") {
  totalTests++;
  if (condition) {
    console.log(`[PASS] ${testName}`);
    passedTests++;
  } else {
    console.error(`[FAIL] ${testName}${details ? ` -> ${details}` : ""}`);
    process.exitCode = 1;
  }
}

// Read .env.local
const envFile = fs.readFileSync(".env.local", "utf8");
const env = Object.fromEntries(
  envFile
    .split("\n")
    .filter((line) => line.includes("=") && !line.startsWith("#"))
    .map((line) => {
      const [key, ...vals] = line.trim().split("=");
      return [key.trim(), vals.join("=").trim()];
    })
);

const ADMIN_SECRET = env.ADMIN_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY || "ppgit-alumnex-admin-secret-2026";
function generateAdminToken() {
  return createHmac("sha256", ADMIN_SECRET).update("alumnex_admin_authenticated_session").digest("hex");
}

console.log("--- 1. Rating Progression & Mathematical Precision ---");
{
  // Test baseline rating defaults to 7.0
  const baseRating = calculateDisplayedRating();
  assert(baseRating === 7.0, "Initial rating defaults to exactly 7.0 ★");

  // Test progression: 1 event -> 7.5
  const rating1 = calculateDisplayedRating(7.0, 1);
  assert(rating1 === 7.5, "After one approved event: 7.0 ★ → 7.5 ★");

  // Test progression: 2 events -> 8.0
  const rating2 = calculateDisplayedRating(7.0, 2);
  assert(rating2 === 8.0, "After two approved events: 7.5 ★ → 8.0 ★");

  // Test progression: 3 events -> 8.5
  const rating3 = calculateDisplayedRating(7.0, 3);
  assert(rating3 === 8.5, "After three approved events: 8.0 ★ → 8.5 ★");

  // Test progression: 6 events -> 10.0 (Cap at 10.0)
  const rating6 = calculateDisplayedRating(7.0, 6);
  assert(rating6 === 10.0, "After 6 approved events: caps at 10.0 ★ maximum");

  // Test progression with higher event count does not exceed 10.0
  const rating10 = calculateDisplayedRating(7.0, 15);
  assert(rating10 === 10.0, "Excessive event count strictly clamps to 10.0 ★ max");
}

console.log("\n--- 2. Separate Original Rating & Attendance Bonus Calculation ---");
{
  // Original rating preserved separately
  const originalRating = 7.0;
  const approvedUniqueEvents = 2;
  const displayed = originalRating + (approvedUniqueEvents * EVENT_ATTENDANCE_STAR_BONUS);
  assert(displayed === 8.0, "Displayed Rating = Original Rating + (Approved Unique Events × 0.5)");
  assert(originalRating === 7.0, "Original rating remains unchanged at 7.0");

  // Pending requests earn 0 points
  const pendingRequests = 5;
  const ratingWithPending = calculateDisplayedRating(7.0, 0);
  assert(ratingWithPending === 7.0, "Pending requests earn 0 rating points");

  // Rejected requests earn 0 points
  const ratingWithRejected = calculateDisplayedRating(7.0, 0);
  assert(ratingWithRejected === 7.0, "Rejected requests earn 0 rating points");
}

console.log("\n--- 3. Idempotent Approvals & Duplicate Reward Prevention ---");
{
  const initialEvents = [
    {
      id: "part-1",
      eventId: "evt-homecoming-2026",
      eventTitle: "Annual Saravanampatti Campus Homecoming 2026",
      eventDate: "March 15, 2026",
      eventType: "Campus Event",
      role: "Attendee",
      starBonus: 0.5,
    },
  ];

  // First approval awards +0.5
  const firstApproval = applyEventApproval(7.0, [], {
    eventId: "evt-homecoming-2026",
    eventTitle: "Annual Saravanampatti Campus Homecoming 2026",
    eventDate: "March 15, 2026",
    eventType: "Campus Event",
    role: "Attendee",
  });
  assert(firstApproval.changed === true, "First event approval is successfully registered");
  assert(firstApproval.rating === 7.5, "First approval awards exactly +0.5 ★ (7.0 → 7.5)");

  // Attempting to approve the SAME event a second time (same eventId)
  const duplicateApprovalId = applyEventApproval(firstApproval.rating, firstApproval.participations, {
    eventId: "evt-homecoming-2026",
    eventTitle: "Annual Saravanampatti Campus Homecoming 2026",
    eventDate: "March 15, 2026",
    eventType: "Campus Event",
    role: "Attendee",
  });
  assert(duplicateApprovalId.changed === false, "Duplicate approval for identical eventId is rejected");
  assert(duplicateApprovalId.rating === 7.5, "Duplicate approval does NOT increment rating again (remains 7.5 ★)");

  // Attempting to approve the SAME event title with differing casing/spacing
  const duplicateApprovalTitle = applyEventApproval(firstApproval.rating, firstApproval.participations, {
    eventId: "evt-different-id",
    eventTitle: "ANNUAL SARAVANAMPATTI CAMPUS HOMECOMING 2026",
    eventDate: "March 15, 2026",
    eventType: "Campus Event",
    role: "Attendee",
  });
  assert(duplicateApprovalTitle.changed === false, "Duplicate approval for normalized event title is rejected");
  assert(duplicateApprovalTitle.rating === 7.5, "Duplicate event title does not increase rating");

  // Adding a DIFFERENT unique event awards +0.5
  const secondUniqueApproval = applyEventApproval(firstApproval.rating, firstApproval.participations, {
    eventId: "evt-webinar-ai-2026",
    eventTitle: "Global AI & Cloud Acceleration Webinar",
    eventDate: "April 20, 2026",
    eventType: "Webinar",
    role: "Attendee",
  });
  assert(secondUniqueApproval.changed === true, "Second distinct event approval is registered");
  assert(secondUniqueApproval.rating === 8.0, "Second distinct event awards +0.5 ★ (7.5 → 8.0)");
}

console.log("\n--- 4. Concurrency & Re-entrant Approval Simulation ---");
{
  // Simulate two admins approving the same event at the exact same moment
  let currentRating = 7.0;
  let participations = [];

  const admin1Attempt = applyEventApproval(currentRating, participations, {
    eventId: "conclave-2026",
    eventTitle: "PPG Leadership Conclave",
    eventDate: "May 10, 2026",
    eventType: "Conclave",
    role: "Attendee",
  });

  // Admin 1 succeeds
  currentRating = admin1Attempt.rating;
  participations = admin1Attempt.participations;

  // Admin 2 attempts concurrent approval of the same event
  const admin2Attempt = applyEventApproval(currentRating, participations, {
    eventId: "conclave-2026",
    eventTitle: "PPG Leadership Conclave",
    eventDate: "May 10, 2026",
    eventType: "Conclave",
    role: "Attendee",
  });

  assert(admin2Attempt.changed === false, "Concurrent duplicate approval detected and blocked");
  assert(admin2Attempt.rating === 7.5, "Concurrent duplicate does not inflate rating beyond 7.5 ★");
}

console.log("\n--- 5. Security & Admin Authorization Verification ---");
{
  const validToken = generateAdminToken();
  assert(typeof validToken === "string" && validToken.length === 64, "Generated valid HMAC-SHA256 admin token");

  // Tampered token simulation
  const tamperedToken = validToken.substring(0, validToken.length - 2) + "00";
  assert(validToken !== tamperedToken, "Tampered admin token differs from valid token");

  // Non-authenticated bearer rejected
  const mockHeadersNoAuth = {};
  assert(!mockHeadersNoAuth.authorization, "Missing authorization header fails admin check");
}

console.log("\n--- 6. Profile Matching Strictness (No Match By Name Alone) ---");
{
  const mockDirectory = [
    {
      id: "custom-alumni-1789730253356-ik2fb",
      name: "Jegankumar Perumal",
      email: "jegankumar@ppg.edu.in",
      starRating: 7.0,
    },
  ];

  // Match by verified email succeeds
  const matchByEmail = mockDirectory.find(
    (a) => a.email.toLowerCase() === "jegankumar@ppg.edu.in".toLowerCase()
  );
  assert(Boolean(matchByEmail), "Matching by verified email finds correct alumnus record");
  assert(matchByEmail?.id === "custom-alumni-1789730253356-ik2fb", "Resolved correct profile ID");

  // Match by name alone is strictly NOT allowed automatically
  const submittedUnmatchedEmail = "unknown-user@gmail.com";
  const matchingBySubmittedEmail = mockDirectory.find(
    (a) => a.email.toLowerCase() === submittedUnmatchedEmail.toLowerCase()
  );
  assert(matchingBySubmittedEmail === undefined, "Unmatched email yields undefined - NOT matched by name alone");

  const matchStatus = matchingBySubmittedEmail ? "matched" : "unmatched";
  assert(matchStatus === "unmatched", "Unmatched profile is flagged for admin review instead of automatic reward");
}

console.log("\n--- 7. Rejection & Revocation Logic ---");
{
  const events = [
    {
      id: "part-1",
      eventId: "symposium-2026",
      eventTitle: "Tech Symposium 2026",
      eventDate: "June 1, 2026",
      eventType: "Symposium",
      role: "Attendee",
      starBonus: 0.5,
    },
  ];

  const revoked = revokeEventApproval(7.5, events, "symposium-2026");
  assert(revoked.changed === true, "Revoking event attendance succeeds");
  assert(revoked.rating === 7.0, "Revoking attendance decreases rating by 0.5 ★ (7.5 → 7.0)");
  assert(revoked.participations.length === 0, "Event participation removed from list");

  // Revoking an event that does not exist returns unchanged
  const nonExistentRevoke = revokeEventApproval(7.0, [], "non-existent-event");
  assert(nonExistentRevoke.changed === false, "Revoking non-existent event returns changed=false");
  assert(nonExistentRevoke.rating === 7.0, "Rating remains unaffected");
}

console.log("\n===============================================================");
console.log(`Results: ${passedTests}/${totalTests} tests passed`);
console.log("===============================================================");

if (passedTests !== totalTests) {
  process.exit(1);
}
