import { ScorecardBreakdown, AlumniEventParticipation } from "@/types/alumnex";

export const SCORECARD_CONSTRAINTS = {
  leadershipInnovation: { max: 30, weight: 0.3 },
  mentorshipContribution: { max: 25, weight: 0.25 },
  industryImpact: { max: 25, weight: 0.25 },
  almaMaterSupport: { max: 20, weight: 0.2 },
} as const;

export interface HonorTier {
  tier: "Luminary" | "Distinguished Fellow" | "Senior Vanguard" | "Rising Star" | "Active Member";
  badgeColor: string;
  minScore: number;
}

/**
 * Computes composite 0-100 overall score from the 4-pillar rubric.
 */
export function calculateOverallScore(breakdown: ScorecardBreakdown): number {
  const leadership = Math.min(Math.max(0, Number(breakdown.leadershipInnovation) || 0), SCORECARD_CONSTRAINTS.leadershipInnovation.max);
  const mentorship = Math.min(Math.max(0, Number(breakdown.mentorshipContribution) || 0), SCORECARD_CONSTRAINTS.mentorshipContribution.max);
  const impact = Math.min(Math.max(0, Number(breakdown.industryImpact) || 0), SCORECARD_CONSTRAINTS.industryImpact.max);
  const support = Math.min(Math.max(0, Number(breakdown.almaMaterSupport) || 0), SCORECARD_CONSTRAINTS.almaMaterSupport.max);

  const total = leadership + mentorship + impact + support;
  return Math.min(100, Math.max(0, Math.round(total * 10) / 10));
}

/**
 * Validates whether all breakdown elements conform strictly to the PRD rubric bounds.
 */
export function validateScorecard(breakdown: Partial<ScorecardBreakdown>): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (breakdown.leadershipInnovation !== undefined) {
    if (breakdown.leadershipInnovation < 0 || breakdown.leadershipInnovation > SCORECARD_CONSTRAINTS.leadershipInnovation.max) {
      errors.push(`Leadership & Innovation must be between 0 and ${SCORECARD_CONSTRAINTS.leadershipInnovation.max}`);
    }
  }

  if (breakdown.mentorshipContribution !== undefined) {
    if (breakdown.mentorshipContribution < 0 || breakdown.mentorshipContribution > SCORECARD_CONSTRAINTS.mentorshipContribution.max) {
      errors.push(`Mentorship Contribution must be between 0 and ${SCORECARD_CONSTRAINTS.mentorshipContribution.max}`);
    }
  }

  if (breakdown.industryImpact !== undefined) {
    if (breakdown.industryImpact < 0 || breakdown.industryImpact > SCORECARD_CONSTRAINTS.industryImpact.max) {
      errors.push(`Industry Impact must be between 0 and ${SCORECARD_CONSTRAINTS.industryImpact.max}`);
    }
  }

  if (breakdown.almaMaterSupport !== undefined) {
    if (breakdown.almaMaterSupport < 0 || breakdown.almaMaterSupport > SCORECARD_CONSTRAINTS.almaMaterSupport.max) {
      errors.push(`Alma Mater Support must be between 0 and ${SCORECARD_CONSTRAINTS.almaMaterSupport.max}`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Determines honor tier categorization based on overall score.
 */
export function getAlumniHonorTier(overallScore: number): HonorTier {
  if (overallScore >= 95) {
    return { tier: "Luminary", badgeColor: "#892C30", minScore: 95 };
  }
  if (overallScore >= 90) {
    return { tier: "Distinguished Fellow", badgeColor: "#6E1E22", minScore: 90 };
  }
  if (overallScore >= 80) {
    return { tier: "Senior Vanguard", badgeColor: "#2563EB", minScore: 80 };
  }
  if (overallScore >= 70) {
    return { tier: "Rising Star", badgeColor: "#D97706", minScore: 70 };
  }
  return { tier: "Active Member", badgeColor: "#64748B", minScore: 0 };
}

/**
 * Deduplicates event participations for an alumnus.
 * Strictly guarantees no duplicate entries by eventId or normalized eventTitle.
 */
export function deduplicateParticipations(events?: AlumniEventParticipation[]): AlumniEventParticipation[] {
  if (!events || !Array.isArray(events)) return [];
  const seenKeys = new Set<string>();
  const unique: AlumniEventParticipation[] = [];

  for (const item of events) {
    if (!item) continue;
    const normTitle = (item.eventTitle || "").trim().toLowerCase().replace(/\s+/g, " ");
    const idKey = item.eventId ? `id:${item.eventId.toLowerCase().trim()}` : "";
    const titleKey = normTitle ? `title:${normTitle}` : "";

    // Skip duplicates
    if ((idKey && seenKeys.has(idKey)) || (titleKey && seenKeys.has(titleKey))) {
      continue;
    }

    if (idKey) seenKeys.add(idKey);
    if (titleKey) seenKeys.add(titleKey);
    unique.push(item);
  }

  return unique;
}

/**
 * Calculates dynamic star rating based purely on verified college alumni event participations.
 * Official Algorithm:
 * - 0 events participated = 0.0 ★
 * - 1 event participated = half star (0.5 ★)
 * - N events participated = N * 0.5 ★ (or sum of verified event bonuses, in 0.5 increments)
 * - Maximum scale: 0.0 to 10.0 ★
 */
/**
 * Calculates dynamic star rating based on verified participation:
 * Rating = (Events Attended × 0.5) + (Faculty Tribute Comments × 0.1)
 * Maximum rating = 10.0 / 10.
 */
export const TRIBUTE_COMMENT_STAR_BONUS = 0.1;

export function calculateParticipationStarRating(
  eventsAttended: number = 0,
  tributeCommentsCount: number = 0
): number {
  const events = Math.max(0, Number(eventsAttended) || 0);
  const comments = Math.max(0, Number(tributeCommentsCount) || 0);
  const raw = events * EVENT_ATTENDANCE_STAR_BONUS + comments * TRIBUTE_COMMENT_STAR_BONUS;
  const rounded = Math.round(raw * 10) / 10;
  return Math.min(10.0, Math.max(0.0, rounded));
}

export function calculateAlumniStarRating(
  participations?: AlumniEventParticipation[],
  tributeCommentsCount: number = 0
): number {
  const unique = deduplicateParticipations(participations);
  const eventsCount = unique ? unique.length : 0;
  return calculateParticipationStarRating(eventsCount, tributeCommentsCount);
}

/**
 * Milestone Constants:
 * - 10.0 Stars (20 events attended): Qualifies to be featured on Homepage Showcase
 * - Pop animation is restricted: only triggers until alumni reaches 7.0 stars (disabled at >= 7.0 stars)
 */
export const HOMEPAGE_FEATURED_STAR_THRESHOLD = 10.0;
export const POP_ANIMATION_MAX_STAR_THRESHOLD = 7.0;

export function shouldQualifyForHomepage(starRating: number): boolean {
  return starRating >= HOMEPAGE_FEATURED_STAR_THRESHOLD;
}

export function shouldShowPopAnimation(starRating: number): boolean {
  return starRating < POP_ANIMATION_MAX_STAR_THRESHOLD;
}


/** Rating reward for each admin-approved event attendance (half-star increments: 7 → 7.5 → 8). */
export const EVENT_ATTENDANCE_STAR_BONUS = 0.5;
export const DEFAULT_BASE_ALUMNI_RATING = 7.0;

export function clampStars(value: number): number {
  return Math.min(10.0, Math.max(0.0, Math.round(value * 10) / 10));
}

/**
 * Calculates displayed rating according to PRD rule:
 * Displayed Rating = Original Rating + (Number of Approved Unique Events × 0.5)
 * Initial rating defaults to 7.0 ★, capped at 10.0 ★.
 */
export function calculateDisplayedRating(
  originalRating: number = DEFAULT_BASE_ALUMNI_RATING,
  uniqueApprovedEventsCount: number = 0
): number {
  const base = typeof originalRating === "number" && !isNaN(originalRating) && originalRating > 0
    ? originalRating
    : DEFAULT_BASE_ALUMNI_RATING;
  const count = Math.max(0, Number(uniqueApprovedEventsCount) || 0);
  return clampStars(base + (count * EVENT_ATTENDANCE_STAR_BONUS));
}

function sameEvent(p: AlumniEventParticipation, eventIdOrTitle: string): boolean {
  if (!eventIdOrTitle) return false;
  const target = eventIdOrTitle.trim().toLowerCase();
  const idMatch = Boolean(p?.eventId) && p.eventId.trim().toLowerCase() === target;
  const titleMatch = Boolean(p?.eventTitle) && p.eventTitle.trim().toLowerCase() === target;
  return idMatch || titleMatch;
}

/**
 * Adds +0.5 ★ to the alumnus's persisted rating for one admin-approved event.
 * Incremental on top of the stored rating (not a recount), and idempotent per event:
 * approving the same event twice never awards a second half-star.
 */
export function applyEventApproval(
  currentRating: number,
  participations: AlumniEventParticipation[] | undefined,
  event: Omit<AlumniEventParticipation, "id" | "starBonus" | "verifiedAt">
): { rating: number; participations: AlumniEventParticipation[]; changed: boolean } {
  const existing = Array.isArray(participations) ? participations : [];
  const rating = clampStars(Number(currentRating) || 0);
  if (existing.some((p) => sameEvent(p, event.eventId) || (event.eventTitle && sameEvent(p, event.eventTitle)))) {
    return { rating, participations: existing, changed: false };
  }
  const entry: AlumniEventParticipation = {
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

/** Reverses a previously approved event attendance (−0.5 ★, never below 0). */
export function revokeEventApproval(
  currentRating: number,
  participations: AlumniEventParticipation[] | undefined,
  eventId: string
): { rating: number; participations: AlumniEventParticipation[]; changed: boolean } {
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
