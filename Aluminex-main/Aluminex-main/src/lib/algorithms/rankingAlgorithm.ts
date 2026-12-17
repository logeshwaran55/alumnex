import { AlumniProfile } from "@/types/alumnex";

/**
 * Deterministic comparator for ordering alumni priority.
 */
export function compareAlumniPriority(a: AlumniProfile, b: AlumniProfile): number {
  const aRating = a.starRating || 0;
  const bRating = b.starRating || 0;
  if (bRating !== aRating) return bRating - aRating;

  const aImpact = a.scorecard?.industryImpact || 0;
  const bImpact = b.scorecard?.industryImpact || 0;
  if (bImpact !== aImpact) return bImpact - aImpact;

  if (a.featured !== b.featured) return a.featured ? -1 : 1;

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
