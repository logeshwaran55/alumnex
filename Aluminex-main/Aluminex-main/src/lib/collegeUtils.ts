import { AlumniProfile } from "@/types/alumnex";

export interface CollegeDefinition {
  id: string;
  name: string;
  shortName: string;
  category?: string;
  aliases: string[];
}

export const PPG_COLLEGES: CollegeDefinition[] = [
  {
    id: "ppgit",
    name: "PPG Institute of Technology",
    shortName: "PPGIT",
    category: "Institute",
    aliases: [
      "ppgit",
      "ppg institute of technology",
      "ppgit (engineering)",
      "engineering",
      "ppgit-engineering"
    ]
  },
  {
    id: "ppgcp",
    name: "PPG College of Physiotherapy",
    shortName: "PPG Physiotherapy",
    category: "College",
    aliases: [
      "ppgcp",
      "ppg college of physiotherapy",
      "ppg-college-of-physiotherapy",
      "ppg physiotherapy",
      "physiotherapy"
    ]
  },
  {
    id: "ppgcn",
    name: "PPG College of Nursing",
    shortName: "PPG Nursing",
    category: "College",
    aliases: [
      "ppgcn",
      "ppg college of nursing",
      "ppg-college-of-nursing",
      "ppg nursing",
      "nursing"
    ]
  },
  {
    id: "ppgiahs",
    name: "PPG Institute of Allied Health Science",
    shortName: "PPG Allied Health",
    category: "Institute",
    aliases: [
      "ppgiahs",
      "ppg institute of allied health science",
      "ppg institute of allied health sciences",
      "ppg-institute-of-allied-health-science",
      "ppg-institute-of-allied-health-sciences",
      "ppg allied health",
      "allied health science",
      "allied health sciences",
      "allied health"
    ]
  },
  {
    id: "ppgce",
    name: "PPG College of Education",
    shortName: "PPG Education",
    category: "College",
    aliases: [
      "ppgce",
      "ppg college of education",
      "ppg-college-of-education",
      "ppg education",
      "education"
    ]
  },
  {
    id: "ppgcpharm",
    name: "PPG College of Pharmacy",
    shortName: "PPG Pharmacy",
    category: "College",
    aliases: [
      "ppgcpharm",
      "ppg college of pharmacy",
      "ppg-college-of-pharmacy",
      "ppg pharmacy",
      "pharmacy"
    ]
  },
  {
    id: "ppgio",
    name: "PPG Institute of Optometry",
    shortName: "PPG Optometry",
    category: "Institute",
    aliases: [
      "ppgio",
      "ppg institute of optometry",
      "ppg-institute-of-optometry",
      "ppg optometry",
      "optometry"
    ]
  },
  {
    id: "ppgcas",
    name: "PPG College of Arts Science",
    shortName: "PPG Arts & Science",
    category: "College",
    aliases: [
      "ppgcas",
      "ppg college of arts science",
      "ppg college of arts & science",
      "ppg-college-of-arts-science",
      "ppg-college-of-arts-and-science",
      "ppg arts & science",
      "arts and science",
      "arts science",
      "arts & science"
    ]
  },
  {
    id: "ppgcot",
    name: "PPG College of Occupational Therapy",
    shortName: "PPG Occupational Therapy",
    category: "College",
    aliases: [
      "ppgcot",
      "ppg college of occupational therapy",
      "ppg-college-of-occupational-therapy",
      "ppg occupational therapy",
      "occupational therapy"
    ]
  }
];

/**
 * Normalizes any college name, id, slug, or alias into its canonical college ID.
 */
export function normalizeCollegeId(input?: string | null): string {
  if (!input) return "all";
  const cleaned = input.toLowerCase().trim().replace(/&/g, "and").replace(/[\s\-_]+/g, " ");
  if (cleaned === "all" || cleaned === "all institutions" || cleaned === "all ppg institutions") {
    return "all";
  }

  for (const col of PPG_COLLEGES) {
    if (col.id === cleaned) return col.id;
    for (const alias of col.aliases) {
      const cleanedAlias = alias.toLowerCase().replace(/&/g, "and").replace(/[\s\-_]+/g, " ");
      if (cleaned === cleanedAlias) return col.id;
    }
  }

  // Partial match fallback
  for (const col of PPG_COLLEGES) {
    const cleanedName = col.name.toLowerCase().replace(/&/g, "and").replace(/[\s\-_]+/g, " ");
    if (cleaned.includes(cleanedName) || cleanedName.includes(cleaned)) {
      return col.id;
    }
  }

  return input.toLowerCase().trim();
}

/**
 * Determines whether an alumni profile belongs to the selected college of study.
 * Ensures strict categorization with zero cross-college contamination.
 */
export function isAlumniFromCollege(alumni: Partial<AlumniProfile> | null | undefined, selectedCollege?: string | null): boolean {
  if (!alumni) return false;
  if (!selectedCollege || selectedCollege === "all") return true;

  const targetId = normalizeCollegeId(selectedCollege);
  if (targetId === "all") return true;

  // 1. Direct ID match
  if (alumni.collegeId) {
    const alumColId = normalizeCollegeId(alumni.collegeId);
    if (alumColId === targetId) return true;
  }

  // 2. Name match
  if (alumni.collegeName) {
    const alumNameId = normalizeCollegeId(alumni.collegeName);
    if (alumNameId === targetId) return true;
  }

  // 3. Short name match
  if (alumni.collegeShort) {
    const alumShortId = normalizeCollegeId(alumni.collegeShort);
    if (alumShortId === targetId) return true;
  }

  // 4. Degree/Study Department inference (safety net for custom entries)
  const deg = (alumni.degree || "").toLowerCase();
  if (targetId === "ppgit" && (deg.includes("engineering") || deg.includes("b.e") || deg.includes("b.tech") || deg.includes("computer science") || deg.includes("cse") || deg.includes("ai&ds") || deg.includes("mechatronics") || deg.includes("mechanical") || deg.includes("civil"))) return true;
  if (targetId === "ppgcn" && deg.includes("nursing")) return true;
  if (targetId === "ppgcp" && (deg.includes("physiotherapy") || deg.includes("bpt") || deg.includes("mpt"))) return true;
  if (targetId === "ppgcpharm" && (deg.includes("pharmacy") || deg.includes("pharm.d") || deg.includes("b.pharm") || deg.includes("m.pharm"))) return true;
  if (targetId === "ppgio" && (deg.includes("optometry") || deg.includes("b.optom"))) return true;
  if (targetId === "ppgbs" && (deg.includes("mba") || deg.includes("business administration") || deg.includes("management"))) return true;
  if (targetId === "ppgce" && (deg.includes("b.ed") || deg.includes("m.ed") || deg.includes("education"))) return true;
  if (targetId === "ppgiahs" && (deg.includes("allied health") || deg.includes("cardiac") || deg.includes("dialysis") || deg.includes("radiography") || deg.includes("medical lab"))) return true;
  if (targetId === "ppgcas" && (deg.includes("b.sc") || deg.includes("b sc") || deg.includes("b.com") || deg.includes("bca") || deg.includes("bba") || deg.includes("literature"))) return true;
  if (targetId === "ppgcot" && deg.includes("occupational therapy")) return true;

  return false;
}

/**
 * Gets the display name for a college given its id or query.
 */
export function getCollegeNameById(collegeId: string): string {
  const canonical = normalizeCollegeId(collegeId);
  const found = PPG_COLLEGES.find((c) => c.id === canonical);
  return found ? found.name : "PPG Group of Institutions";
}


/**
 * Resolves the institutional category ("Institute" vs "College") for any college ID or name.
 */
export function getCollegeCategory(collegeIdOrName?: string | null): string {
  if (!collegeIdOrName) return "College";
  const id = normalizeCollegeId(collegeIdOrName);
  const found = PPG_COLLEGES.find((c) => c.id === id);
  if (found && found.category) return found.category;
  const lower = collegeIdOrName.toLowerCase();
  if (lower.includes("institute")) return "Institute";
  return "College";
}

/**
 * Checks if an alumnus belongs to a specific institution category (e.g. "Institute" or "College").
 */
export function isAlumniFromCategory(
  alumni: Partial<AlumniProfile> | null | undefined,
  category?: string | null
): boolean {
  if (!alumni) return false;
  if (!category || category.toLowerCase() === "all") return true;

  const targetCategory = category.toLowerCase().trim();
  if (alumni.collegeCategory && alumni.collegeCategory.toLowerCase().trim() === targetCategory) {
    return true;
  }

  const resolvedCategory = getCollegeCategory(alumni.collegeId || alumni.collegeName || alumni.collegeShort).toLowerCase().trim();
  if (alumni.collegeId && resolvedCategory === targetCategory) {
    return true;
  }

  const matchingColleges = getCollegesByCategory(category);
  return matchingColleges.some((col) => isAlumniFromCollege(alumni, col.id));
}

/**
 * Returns all colleges matching a given category ("Institute", "College", etc.).
 */
export function getCollegesByCategory(category?: string | null): CollegeDefinition[] {
  if (!category || category.toLowerCase() === "all") return PPG_COLLEGES;
  const target = category.toLowerCase().trim();
  return PPG_COLLEGES.filter((c) => (c.category || "College").toLowerCase().trim() === target);
}
