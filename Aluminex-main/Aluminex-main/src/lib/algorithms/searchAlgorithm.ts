import { AlumniProfile } from "@/types/alumnex";

export interface SearchMatchResult {
  profile: AlumniProfile;
  relevanceScore: number;
  matchedFields: string[];
}

/**
 * Calculates search relevance score based on weighted token matches.
 */
export function calculateRelevanceScore(profile: AlumniProfile, rawQuery: string): { score: number; fields: string[] } {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return { score: 1, fields: [] };

  const tokens = query.split(/\s+/).filter(Boolean);
  let totalScore = 0;
  const matchedFields: string[] = [];

  const nameLower = (profile.name || "").toLowerCase();
  const companyLower = (profile.company || "").toLowerCase();
  const roleLower = (profile.currentRole || "").toLowerCase();
  const domainLower = (profile.domain || "").toLowerCase();
  const bioLower = (profile.bio || "").toLowerCase();
  const areas = (profile.mentorshipAreas || []).map((a) => a.toLowerCase());

  for (const token of tokens) {
    let tokenMatched = false;

    // Exact name match
    if (nameLower === query) {
      totalScore += 120;
      matchedFields.push("name-exact");
      tokenMatched = true;
    } else if (nameLower.includes(token)) {
      totalScore += 70;
      matchedFields.push("name");
      tokenMatched = true;
    }

    // Company match
    if (companyLower.includes(token)) {
      totalScore += 50;
      matchedFields.push("company");
      tokenMatched = true;
    }

    // Role match
    if (roleLower.includes(token)) {
      totalScore += 40;
      matchedFields.push("role");
      tokenMatched = true;
    }

    // Domain match
    if (domainLower.includes(token)) {
      totalScore += 30;
      matchedFields.push("domain");
      tokenMatched = true;
    }

    // Mentorship Areas match
    if (areas.some((area) => area.includes(token))) {
      totalScore += 25;
      matchedFields.push("mentorshipAreas");
      tokenMatched = true;
    }

    // Bio match
    if (bioLower.includes(token)) {
      totalScore += 15;
      matchedFields.push("bio");
      tokenMatched = true;
    }

    // If query has multiple tokens and any token is missing completely, penalize
    if (!tokenMatched) {
      totalScore -= 20;
    }
  }

  // Small tie-break boost for higher starRating
  if (totalScore > 0) {
    totalScore += (profile.starRating || 0);
  }

  return {
    score: Math.max(0, totalScore),
    fields: Array.from(new Set(matchedFields)),
  };
}

/**
 * Filters and orders alumni profiles by search relevance.
 */
export function filterAndRankAlumni(
  profiles: AlumniProfile[],
  query: string,
  domainFilter?: string
): AlumniProfile[] {
  let filtered = profiles;

  if (domainFilter && domainFilter !== "all") {
    filtered = filtered.filter((p) => p.domain === domainFilter);
  }

  if (!query.trim()) {
    return filtered;
  }

  const scored: SearchMatchResult[] = [];

  for (const profile of filtered) {
    const { score, fields } = calculateRelevanceScore(profile, query);
    if (score > 0) {
      scored.push({ profile, relevanceScore: score, matchedFields: fields });
    }
  }

  scored.sort((a, b) => b.relevanceScore - a.relevanceScore);
  return scored.map((item) => item.profile);
}
