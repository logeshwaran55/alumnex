import { StaffTributePost } from "@/types/alumnex";

/**
 * Computes decay-weighted trending velocity for a tribute post.
 * Algorithm: V = (Celebrations + 1) / (AgeInHours + 2)^Gravity
 */
export function calculateTributeVelocity(tribute: StaffTributePost, gravity: number = 1.4): number {
  const celebrations = Math.max(0, tribute.celebrationCount || 0);

  // Parse date or fallback to default 24h
  let ageInHours = 24;
  if (tribute.date) {
    const parsed = Date.parse(tribute.date);
    if (!isNaN(parsed)) {
      const diffMs = Math.max(0, Date.now() - parsed);
      ageInHours = diffMs / (1000 * 60 * 60);
    }
  }

  // Hacker News / Reddit decay velocity formula
  const numerator = celebrations + 1;
  const denominator = Math.pow(ageInHours + 2, gravity);

  return numerator / denominator;
}

/**
 * Sorts tributes by trending velocity (hot/trending first).
 */
export function sortTributesByTrending(tributes: StaffTributePost[]): StaffTributePost[] {
  return [...tributes].sort((a, b) => {
    const scoreA = calculateTributeVelocity(a);
    const scoreB = calculateTributeVelocity(b);
    return scoreB - scoreA;
  });
}
