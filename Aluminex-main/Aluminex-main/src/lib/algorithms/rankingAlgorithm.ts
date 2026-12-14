import { AlumniProfile } from "@/types/alumnex";

/**
 * Deterministic comparator for ordering alumni priority.
 */
export function compareAlumniPriority(a: AlumniProfile, b: AlumniProfile): number {
  // 1. Primary: Star Rating (highest first: 0.0 - 10.0 ★)
  const aRating = a.starRating || 0;
  const bRating = b.starRating || 0;
  if (bRating !== aRating) {
    return bRating - aRating;
  }

  // 3. Tie-break 2: Industry Impact Score
  const aImpact = a.scorecard?.industryImpact || 0;
  const bImpact = b.scorecard?.industryImpact || 0;
  if (bImpact !== aImpact) {
    return bImpact - aImpact;
  }

  // 4. Tie-break 3: Featured status
  if (a.featured !== b.featured) {
    return a.featured ? -1 : 1;
  }

  // 5. Tie-break 4: Name alphabetical
  return a.name.localeCompare(b.name);
}

/**
 * Recalculates and assigns sequential ranks (1, 2, 3...) across a collection of alumni.
 */
export function computeAlumniRanks(profiles: AlumniProfile[]): AlumniProfile[] {
  const sorted = [...profiles].sort(compareAlumniPriority);

  return sorted.map((profile, index) => ({
    ...profile,
    rank: index + 1,
  }));
}
