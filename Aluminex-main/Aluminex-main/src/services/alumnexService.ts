import {
  AlumniProfile,
  StaffTributePost,
  College
} from "@/types/alumnex";
import { COLLEGES_DATA } from "@/data/mockData";
import { getAllAlumniProfiles } from "@/lib/alumniStorage";
import { getStoredTributes, addStoredTribute, updateStoredTribute } from "@/lib/adminDataStore";
import {
  fetchAlumniFromSupabase,
  fetchTributesFromSupabase,
  saveTributeToSupabase,
  toggleCelebrateInSupabase,
} from "./supabaseSync";

export async function fetchColleges(): Promise<College[]> {
  return COLLEGES_DATA;
}

export async function fetchRankedAlumni(collegeFilter?: string, query?: string): Promise<AlumniProfile[]> {
  try {
    const liveAlumni = await fetchAlumniFromSupabase(collegeFilter, "approved");
    let results: AlumniProfile[] = (liveAlumni && liveAlumni.length > 0)
      ? liveAlumni
      : getAllAlumniProfiles();

    if (collegeFilter && collegeFilter !== "all") {
      results = results.filter((a) => a.collegeId === collegeFilter);
    }

    if (query && query.trim() !== "") {
      const q = query.toLowerCase().trim();
      results = results.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.company.toLowerCase().includes(q) ||
          a.currentRole.toLowerCase().includes(q) ||
          a.domain.toLowerCase().includes(q)
      );
    }

    return results;
  } catch (err) {
    console.warn("fetchRankedAlumni error:", err);
    return getAllAlumniProfiles();
  }
}

export async function fetchStaffTributes(collegeFilter?: string): Promise<StaffTributePost[]> {
  try {
    const liveTributes = await fetchTributesFromSupabase(collegeFilter, "approved");
    let results = (liveTributes && liveTributes.length > 0)
      ? liveTributes
      : getStoredTributes().filter(
          (tribute) => !tribute.approvalStatus || tribute.approvalStatus === "approved"
        );

    if (collegeFilter && collegeFilter !== "all") {
      results = results.filter((tribute) => tribute.collegeId === collegeFilter);
    }

    return results;
  } catch (err) {
    console.warn("fetchStaffTributes error:", err);
    return getStoredTributes().filter(
      (tribute) => !tribute.approvalStatus || tribute.approvalStatus === "approved"
    );
  }
}

export async function submitStaffTribute(
  payload: Omit<StaffTributePost, "id" | "celebrationCount" | "userCelebrated" | "date">
): Promise<StaffTributePost> {
  const newPost: StaffTributePost = {
    ...payload,
    id: `trib-${Date.now()}`,
    celebrationCount: 1,
    userCelebrated: true,
    date: "Just now",
    approvalStatus: "pending",
    submittedAt: new Date().toISOString(),
  };

  addStoredTribute(newPost);
  saveTributeToSupabase(newPost).catch((err) => console.warn("Supabase tribute save:", err));

  return newPost;
}

export async function toggleCelebrateTribute(
  tributeId: string,
  currentlyCelebrated: boolean = false
): Promise<{ id: string; count: number; celebrated: boolean }> {
  const nextCelebrated = !currentlyCelebrated;
  const tributes = getStoredTributes();
  const tribute = tributes.find((t) => t.id === tributeId);
  const baselineCount = tribute?.celebrationCount ?? 0;
  const localTarget = Math.max(0, baselineCount + (nextCelebrated ? 1 : -1));

  // Sync to backend database
  const count = await toggleCelebrateInSupabase(tributeId, nextCelebrated);
  const finalCount = count !== null ? count : localTarget;

  // Persist immediately in local store
  if (tribute) {
    updateStoredTribute({
      ...tribute,
      celebrationCount: finalCount,
      userCelebrated: nextCelebrated,
    });
  }

  return {
    id: tributeId,
    count: finalCount,
    celebrated: nextCelebrated,
  };
}

export interface SearchResults {
  alumni: AlumniProfile[];
  tributes: StaffTributePost[];
}

export async function searchAlumnexDirectory(query: string): Promise<SearchResults> {
  const q = query.toLowerCase().trim();
  if (!q) {
    return { alumni: [], tributes: [] };
  }

  const [liveAlumni, liveTributes] = await Promise.all([
    fetchAlumniFromSupabase(undefined, "approved").catch(() => null),
    fetchTributesFromSupabase(undefined, "approved").catch(() => []),
  ]);

  const allAlumni = (liveAlumni && liveAlumni.length > 0) ? liveAlumni : getAllAlumniProfiles();
  const allTributes = (liveTributes && liveTributes.length > 0) ? liveTributes : getStoredTributes();

  const alumni = allAlumni.filter(
    (a) =>
            (a.name.toLowerCase().includes(q) ||
        a.company.toLowerCase().includes(q) ||
        a.collegeName.toLowerCase().includes(q) ||
        a.currentRole.toLowerCase().includes(q) ||
        a.domain.toLowerCase().includes(q))
  );

  const tributes = allTributes.filter(
    (t) =>
      (!t.approvalStatus || t.approvalStatus === "approved") &&
      (t.professorName.toLowerCase().includes(q) ||
        t.authorName.toLowerCase().includes(q) ||
        t.department.toLowerCase().includes(q) ||
        t.collegeName.toLowerCase().includes(q) ||
        (t.tags && t.tags.some((tag) => tag.toLowerCase().includes(q))))
  );

  return { alumni, tributes };
}
