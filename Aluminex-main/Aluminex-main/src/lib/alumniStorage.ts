import { AlumniProfile, College, AlumniEventParticipation } from "@/types/alumnex";
import { COLLEGES_DATA } from "@/data/mockData";
import { INSTITUTION_ALUMNI_PROFILES } from "@/data/institutionAlumni";
import { computeAlumniRanks } from "@/lib/algorithms/rankingAlgorithm";

export const STORAGE_KEY = "alumnex_custom_alumni_profiles";

export function mergeMissingCustomAlumniProfiles(profiles: AlumniProfile[]): AlumniProfile[] {
  const merged = [...profiles];
  const ids = new Set(merged.map((profile) => profile.id));
  const identities = new Set(
    merged.map((profile) => {
      const batchYear = profile.batchYear.match(/\b(?:19|20)\d{2}\b/)?.[0] || profile.batchYear;
      return `${profile.name.trim().toLowerCase()}:${profile.collegeId.trim().toLowerCase()}:${batchYear.trim().toLowerCase()}`;
    })
  );

  for (const profile of INSTITUTION_ALUMNI_PROFILES.filter((item) => item.id.startsWith("custom-alumni-"))) {
    const batchYear = profile.batchYear.match(/\b(?:19|20)\d{2}\b/)?.[0] || profile.batchYear;
    const identity = `${profile.name.trim().toLowerCase()}:${profile.collegeId.trim().toLowerCase()}:${batchYear.trim().toLowerCase()}`;
    if (ids.has(profile.id) || identities.has(identity)) continue;
    merged.push(profile);
    ids.add(profile.id);
    identities.add(identity);
  }

  return merged;
}

export interface CreateAlumniInput {
  /** Pre-generated id so the profile saved locally matches the one stored in Supabase */
  id?: string;
  name: string;
  email?: string;
  avatarUrl?: string;
  collegeId: string;
  collegeRollNumber?: string;
  degree: string;
  batchYear: string;
  currentRole: string;
  company: string;
  location: string;
  domain: AlumniProfile["domain"];
  postStory?: string;
  linkedinUrl?: string;
  canMentor?: boolean;
  canRefer?: boolean;
  mentorshipAreas?: string[];
  approvalStatus?: "approved" | "pending" | "rejected";
}

export function getCustomAlumni(): AlumniProfile[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    // Filter out deleted IDs and deduplicate profiles (preferring higher overall score)
    const deletedRaw = localStorage.getItem("alumnex_deleted_alumni_ids");
    const rawDeletedList: string[] = deletedRaw ? JSON.parse(deletedRaw) : [];
    // Only genuine deleted IDs should be excluded; never exclude valid active profiles
    const deletedIds = new Set<string>([
      ...rawDeletedList.filter((id) => id !== "custom-alumni-1789730253356-ik2fb"),
      "custom-alumni-1789632663650-sc0ew",
      "custom-alumni-1789993971233-swmng",
    ]);

    const seenIds = new Set<string>();
    const seenPersons = new Set<string>();
    const cleaned: AlumniProfile[] = [];

    const sorted = [...parsed].sort((a, b) => (b.starRating || 0) - (a.starRating || 0));
    for (const p of sorted) {
      if (!p || deletedIds.has(p.id) || seenIds.has(p.id)) continue;

      const normName = (p.name || "").trim().toLowerCase();
      const normBatch = (p.batchYear || "").trim().toLowerCase();
      const personKey = normName && normBatch ? `${normName}:${normBatch}` : "";

      if (personKey && seenPersons.has(personKey)) continue;

      seenIds.add(p.id);
      if (personKey) seenPersons.add(personKey);
      cleaned.push(p);
    }

    if (cleaned.length !== parsed.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
    }
    return cleaned;
  } catch (err) {
    console.error("Failed to read custom alumni from localStorage:", err);
    return [];
  }
}

export function deleteCustomAlumni(id: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const deletedRaw = localStorage.getItem("alumnex_deleted_alumni_ids");
    const deletedIds: string[] = deletedRaw ? JSON.parse(deletedRaw) : [];
    if (!deletedIds.includes(id)) {
      deletedIds.push(id);
      localStorage.setItem("alumnex_deleted_alumni_ids", JSON.stringify(deletedIds));
    }

    const customList = getCustomAlumni();
    const filtered = customList.filter((a) => a.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    window.dispatchEvent(new Event("alumnex_directory_updated"));
    window.dispatchEvent(new Event("alumnex_data_sync"));
    return true;
  } catch (err) {
    console.error("Failed to delete custom alumni:", err);
    return false;
  }
}

export function updateCustomAlumni(id: string, updates: Partial<AlumniProfile>): boolean {
  if (typeof window === "undefined") return false;
  try {
    const customList = getCustomAlumni();
    const index = customList.findIndex((a) => a.id === id);
    if (index === -1) return false;
    customList[index] = { ...customList[index], ...updates };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customList));
    window.dispatchEvent(new Event("alumnex_directory_updated"));
    window.dispatchEvent(new Event("alumnex_data_sync"));
    return true;
  } catch (err) {
    console.error("Failed to update custom alumni:", err);
    return false;
  }
}

export function updateAlumniApprovalStatus(id: string, status: "approved" | "pending" | "rejected"): void {
  if (typeof window === "undefined") return;
  try {
    // 1. Check custom profiles
    const customList = getCustomAlumni();
    const customIndex = customList.findIndex((a) => a.id === id);
    if (customIndex !== -1) {
      customList[customIndex].approvalStatus = status;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customList));
    }

    // 2. Check base storage
    const raw = localStorage.getItem("alumnex_ppgit_alumni_data");
    if (raw) {
      const base: AlumniProfile[] = JSON.parse(raw);
      const baseIndex = base.findIndex((a) => a.id === id);
      if (baseIndex !== -1) {
        base[baseIndex].approvalStatus = status;
        localStorage.setItem("alumnex_ppgit_alumni_data", JSON.stringify(base));
      }
    }

    window.dispatchEvent(new Event("alumnex_directory_updated"));
    window.dispatchEvent(new Event("alumnex_data_sync"));
  } catch (err) {
    console.error("Failed to update alumni approval status:", err);
  }
}

export function saveCustomAlumni(input: CreateAlumniInput): AlumniProfile {
  const customList = getCustomAlumni();

  const collegeInfo: College | undefined = COLLEGES_DATA.find((c) => c.id === input.collegeId);
  const collegeName = collegeInfo ? collegeInfo.name : "PPG Institute of Technology";
  const collegeShort = collegeInfo ? collegeInfo.shortName : "PPGIT";

  const initials = input.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("") || "AL";

  const defaultAvatar =
    input.avatarUrl && input.avatarUrl.trim() !== ""
      ? input.avatarUrl.trim()
      : "";

  const newProfile: AlumniProfile = {
    id: input.id || `custom-alumni-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    rank: 1, // Featured at top of community additions
    name: input.name.trim(),
    email: input.email?.trim().toLowerCase() || undefined,
    avatarUrl: defaultAvatar,
    fallbackInitials: initials,
    collegeId: input.collegeId || "ppgit",
    collegeName,
    collegeShort,
    collegeRollNumber: input.collegeRollNumber?.trim() || undefined,
    degree: input.degree.trim() || "B.E. Engineering",
    batchYear: input.batchYear.trim() || "2023",
    currentRole: input.currentRole.trim() || "Alumni Professional",
    company: input.company.trim() || "Independent / Tech",
    location: input.location.trim() || "Coimbatore, India",
    domain: input.domain || "DeepTech / AI",
    overallScore: 94,
    starRating: 0.0,
    originalRating: 0.0,
    participatedEvents: [],
    scorecard: {
      leadershipInnovation: 27,
      mentorshipContribution: 25,
      industryImpact: 24,
      almaMaterSupport: 18,
    },
    endorsement: {
      quote:
        input.postStory && input.postStory.trim() !== ""
          ? `"${input.postStory.trim().slice(0, 160)}${input.postStory.length > 160 ? "..." : ""}"`
          : "Verified alumni member actively contributing to the PPG collegiate ecosystem.",
      endorsedBy: "PPG Alumni Relations Directorate",
      designation: "Institutional Verification Board",
      date: "Active Member",
    },
    bio:
      input.postStory && input.postStory.trim() !== ""
        ? input.postStory.trim()
        : `${input.name} graduated from ${collegeShort} in ${input.batchYear} and currently works as ${input.currentRole} at ${input.company}. Open to alumni networking and student mentorship.`,
    careerMilestones: [
      {
        year: input.batchYear || "2023",
        title: `Graduated with ${input.degree}`,
        company: collegeShort,
        description: "Completed undergraduate degree program at Saravanampatti campus.",
      },
      {
        year: "Present",
        title: input.currentRole,
        company: input.company,
        description: `Active professional role based out of ${input.location}.`,
      },
    ],
    mentorshipAvailable: input.canMentor ?? true,
    mentorshipAreas:
      input.mentorshipAreas && input.mentorshipAreas.length > 0
        ? input.mentorshipAreas
        : ["Career Guidance", "Campus-to-Corporate Transition", "Mock Interviews"],
    featured: false,
    linkedinUrl: input.linkedinUrl?.trim() || undefined,
    // Default user-created profile to pending approval
    approvalStatus: input.approvalStatus || "pending",
    submittedAt: new Date().toISOString(),
  };

  const updated = [newProfile, ...customList.filter((p) => p.id !== newProfile.id)];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("alumnex_directory_updated"));
      window.dispatchEvent(new Event("alumnex_data_sync"));
      import("@/services/supabaseSync").then(({ saveAlumniToSupabase }) => {
        saveAlumniToSupabase(newProfile).catch((err) => console.warn("Supabase background save:", err));
      });
    }
  } catch (err) {
    console.error("Failed to save custom alumni to localStorage:", err);
  }

  return newProfile;
}

import {
  deduplicateParticipations,
  calculateAlumniStarRating,
  getAlumniRatingSummary,
  HOMEPAGE_FEATURED_STAR_THRESHOLD,
  POP_ANIMATION_MAX_STAR_THRESHOLD,
  shouldQualifyForHomepage,
  shouldShowPopAnimation,
} from "@/lib/algorithms/scorecardAlgorithm";
export {
  deduplicateParticipations,
  calculateAlumniStarRating,
  getAlumniRatingSummary,
  HOMEPAGE_FEATURED_STAR_THRESHOLD,
  POP_ANIMATION_MAX_STAR_THRESHOLD,
  shouldQualifyForHomepage,
  shouldShowPopAnimation,
};



/**
 * Logs a new college alumni event participation for an alumnus.
 * Strictly checks and prevents duplicate data!
 */
export function logAlumniEventParticipation(
  alumniId: string,
  eventData: Omit<AlumniEventParticipation, "id" | "verifiedAt">
): AlumniProfile | null {
  if (typeof window === "undefined") return null;

  try {
    const normNewTitle = eventData.eventTitle.trim().toLowerCase().replace(/\s+/g, " ");

    const updateProfile = (profile: AlumniProfile): AlumniProfile => {
      const existing = deduplicateParticipations(profile.participatedEvents || []);

      // Strict duplicate prevention
      const isDuplicate = existing.some((e) => {
        const existingTitle = (e.eventTitle || "").trim().toLowerCase().replace(/\s+/g, " ");
        const existingId = (e.eventId || "").trim().toLowerCase();
        const newId = (eventData.eventId || "").trim().toLowerCase();
        return (newId && existingId === newId) || (existingTitle && existingTitle === normNewTitle);
      });

      if (isDuplicate) {
        console.warn(`Event "${eventData.eventTitle}" is already recorded for ${profile.name}. Duplicate prevented.`);
        return profile;
      }

      const newParticipation: AlumniEventParticipation = {
        ...eventData,
        id: `part-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        verifiedAt: new Date().toISOString(),
      };

      const updatedParticipations = deduplicateParticipations([newParticipation, ...existing]);
      const newRating = calculateAlumniStarRating(updatedParticipations);

      return {
        ...profile,
        participatedEvents: updatedParticipations,
        starRating: newRating,
        featured: profile.featured || newRating >= 10.0,
      };
    };

    let updatedTarget: AlumniProfile | null = null;

    // Check custom alumni
    const customList = getCustomAlumni();
    const customIndex = customList.findIndex((a) => a.id === alumniId);
    if (customIndex !== -1) {
      customList[customIndex] = updateProfile(customList[customIndex]);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customList));
      updatedTarget = customList[customIndex];
    }

    // Check base storage
    const raw = localStorage.getItem("alumnex_ppgit_alumni_data");
    const baseList: AlumniProfile[] = raw ? JSON.parse(raw) : [];
    const baseIndex = baseList.findIndex((a) => a.id === alumniId);
    if (baseIndex !== -1) {
      baseList[baseIndex] = updateProfile(baseList[baseIndex]);
      localStorage.setItem("alumnex_ppgit_alumni_data", JSON.stringify(baseList));
      if (!updatedTarget) updatedTarget = baseList[baseIndex];
    }

    window.dispatchEvent(new Event("alumnex_directory_updated"));
    window.dispatchEvent(new Event("alumnex_data_sync"));

    return updatedTarget;
  } catch (err) {
    console.error("Failed to log alumni event participation:", err);
    return null;
  }
}

/**
 * Removes an event participation record and recalculates rating.
 */
export function removeAlumniEventParticipation(
  alumniId: string,
  participationId: string
): AlumniProfile | null {
  if (typeof window === "undefined") return null;

  try {
    const updateProfile = (profile: AlumniProfile): AlumniProfile => {
      const remaining = (profile.participatedEvents || []).filter((p) => p.id !== participationId);
      const dedupedRemaining = deduplicateParticipations(remaining);
      const newRating = calculateAlumniStarRating(dedupedRemaining);
      return {
        ...profile,
        participatedEvents: dedupedRemaining,
        starRating: newRating,
      };
    };

    let updatedTarget: AlumniProfile | null = null;

    const customList = getCustomAlumni();
    const customIndex = customList.findIndex((a) => a.id === alumniId);
    if (customIndex !== -1) {
      customList[customIndex] = updateProfile(customList[customIndex]);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customList));
      updatedTarget = customList[customIndex];
    }

    const raw = localStorage.getItem("alumnex_ppgit_alumni_data");
    const baseList: AlumniProfile[] = raw ? JSON.parse(raw) : [];
    const baseIndex = baseList.findIndex((a) => a.id === alumniId);
    if (baseIndex !== -1) {
      baseList[baseIndex] = updateProfile(baseList[baseIndex]);
      localStorage.setItem("alumnex_ppgit_alumni_data", JSON.stringify(baseList));
      if (!updatedTarget) updatedTarget = baseList[baseIndex];
    }

    window.dispatchEvent(new Event("alumnex_directory_updated"));
    window.dispatchEvent(new Event("alumnex_data_sync"));

    return updatedTarget;
  } catch (err) {
    console.error("Failed to remove alumni event participation:", err);
    return null;
  }
}

export function getAllAlumniProfiles(includePending: boolean = false): AlumniProfile[] {
  if (typeof window === "undefined") return computeAlumniRanks(INSTITUTION_ALUMNI_PROFILES);
  try {
    const deletedRaw = localStorage.getItem("alumnex_deleted_alumni_ids");
    const deletedIdsList: string[] = deletedRaw ? JSON.parse(deletedRaw) : [];
    if (!deletedIdsList.includes("custom-alumni-1789632663650-sc0ew")) {
      deletedIdsList.push("custom-alumni-1789632663650-sc0ew");
    }
    if (!deletedIdsList.includes("custom-alumni-1789993971233-swmng")) {
      deletedIdsList.push("custom-alumni-1789993971233-swmng");
    }
    localStorage.setItem("alumnex_deleted_alumni_ids", JSON.stringify(deletedIdsList));
    const deletedIds = new Set<string>(deletedIdsList);

    const raw = localStorage.getItem("alumnex_ppgit_alumni_data");
    let base: AlumniProfile[] = [];
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          base = parsed.filter(
            (p: AlumniProfile) => p && !deletedIds.has(p.id)
          );
        }
      } catch {
        base = [];
      }
    }
    if (base.length === 0) {
      base = INSTITUTION_ALUMNI_PROFILES.filter((p) => !deletedIds.has(p.id));
    }
    const custom = getCustomAlumni().filter(
      (c) => !deletedIds.has(c.id)
    );

    let combined = base;
    if (custom && custom.length > 0) {
      const baseMap = new Map(base.map((b) => [b.id, b]));

      // Update custom profiles in localStorage if base has newer authoritative data
      let customChanged = false;
      const updatedCustom = custom.map((c) => {
        const live = baseMap.get(c.id);
        if (live) {
          if (live.starRating !== c.starRating || live.approvalStatus !== c.approvalStatus) {
            customChanged = true;
            return { ...c, ...live };
          }
        }
        return c;
      });
      if (customChanged) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedCustom));
        } catch {}
      }

      // Truly custom only: profiles that only exist locally and are not yet in base
      const trulyCustomOnly = updatedCustom.filter((c) => !baseMap.has(c.id));
      combined = [...base, ...trulyCustomOnly];
    }

    // STRICT DEDUPLICATION: Ensure zero duplicate alumni profiles by ID, company+role, or normalized identity
    const seenAlumniIds = new Set<string>();
    const seenPersonKeys = new Set<string>();
    const sanitizedList: AlumniProfile[] = [];

    // Prioritize highest star rating first
    const prioritizedCombined = [...combined].sort((a, b) => (b.starRating || 0) - (a.starRating || 0));

    for (const profile of prioritizedCombined) {
      if (!profile || seenAlumniIds.has(profile.id) || deletedIds.has(profile.id)) continue;

      const normComp = (profile.company || "").trim().toLowerCase();
      const normRole = (profile.currentRole || "").trim().toLowerCase();
      const personKey = normComp && normRole ? `${normComp}:${normRole}` : "";

      if (personKey && seenPersonKeys.has(personKey)) {
        continue;
      }

      seenAlumniIds.add(profile.id);
      if (personKey) seenPersonKeys.add(personKey);

      const uniqueEvents = deduplicateParticipations(profile.participatedEvents);
      const commentCount = getLocalTributeCommentCountForAlumnus(
        profile.id,
        profile.email,
        profile.name
      );
      const { effectiveRating } = getAlumniRatingSummary(profile.starRating, uniqueEvents);

      sanitizedList.push({
        ...profile,
        participatedEvents: uniqueEvents,
        starRating: effectiveRating,
        featured: Boolean(profile.featured) || effectiveRating >= 10,
        tributeCommentsCount: commentCount,
      });
    }

    if (includePending) {
      return computeAlumniRanks(sanitizedList);
    }

    // Public website ONLY shows approved profiles
    return computeAlumniRanks(sanitizedList.filter(
      (profile) => !profile.approvalStatus || profile.approvalStatus === "approved"
    ));
  } catch {
    return [];
  }
}

export interface LocalTributeComment {
  id: string;
  tributeId: string;
  alumniId?: string | null;
  authorName: string;
  authorEmail?: string | null;
  commentText: string;
  createdAt: string;
}

const TRIBUTE_COMMENTS_KEY = "alumnex_tribute_comments";

export function getLocalTributeComments(tributeId?: string): LocalTributeComment[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(TRIBUTE_COMMENTS_KEY);
    const list: LocalTributeComment[] = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(list)) return [];
    return tributeId ? list.filter((c) => c.tributeId === tributeId) : list;
  } catch {
    return [];
  }
}

export function addLocalTributeComment(params: {
  tributeId: string;
  alumniId?: string | null;
  authorName: string;
  authorEmail?: string | null;
  commentText: string;
}): { comment: LocalTributeComment; duplicate: boolean } {
  const all = getLocalTributeComments();
  const normText = params.commentText.trim().toLowerCase().replace(/\s+/g, " ");
  const authorKey = (
    params.alumniId ||
    params.authorEmail ||
    params.authorName
  )
    .trim()
    .toLowerCase();

  const existing = all.find(
    (c) =>
      c.tributeId === params.tributeId &&
      c.commentText.trim().toLowerCase().replace(/\s+/g, " ") === normText &&
      (c.alumniId || c.authorEmail || c.authorName).trim().toLowerCase() === authorKey
  );
  if (existing) {
    return { comment: existing, duplicate: true };
  }

  const entry: LocalTributeComment = {
    id: `tcom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    tributeId: params.tributeId,
    alumniId: params.alumniId || null,
    authorName: params.authorName.trim(),
    authorEmail: params.authorEmail ? params.authorEmail.trim().toLowerCase() : null,
    commentText: params.commentText.trim(),
    createdAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(TRIBUTE_COMMENTS_KEY, JSON.stringify([entry, ...all]));
    window.dispatchEvent(new Event("alumnex_directory_updated"));
    window.dispatchEvent(new Event("alumnex_data_sync"));
  } catch {}

  return { comment: entry, duplicate: false };
}

export function getLocalTributeCommentCountForAlumnus(
  alumniId: string,
  email?: string,
  name?: string
): number {
  const all = getLocalTributeComments();
  if (all.length === 0) return 0;
  const normEmail = (email || "").trim().toLowerCase();
  const normName = (name || "").trim().toLowerCase();
  const seen = new Set<string>();
  for (const c of all) {
    const matchById = c.alumniId && c.alumniId === alumniId;
    const matchByEmail = normEmail && (c.authorEmail || "").trim().toLowerCase() === normEmail;
    const matchByName = normName && (c.authorName || "").trim().toLowerCase() === normName;
    if (matchById || matchByEmail || matchByName) {
      const key = `${c.tributeId}:${c.commentText.trim().toLowerCase().replace(/\s+/g, " ")}`;
      seen.add(key);
    }
  }
  return seen.size;
}
