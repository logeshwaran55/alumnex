import { StaffTributePost, AlumniProfile, FooterData, HeroData } from "@/types/alumnex";
import { AlumniArticle, EventItem, NewsItem, DEFAULT_PPGIT_FOOTER, DEFAULT_HERO_DATA } from "@/lib/adminDataStore";
import { withBasePath } from "@/lib/basePath";

/**
 * PPGIT Alumnex - Data Synchronization Service (Turso-backed API client)
 * Handles live syncing between the Turso backend (via /api routes) and the React frontend.
 * NOTE: function names keep their historical "...Supabase" suffix so existing imports keep working.
 * Single source of truth for Alumni, Profiles, Ratings, Articles, Events, Faculty Tributes, Dispatches, and Hero Metrics.
 */

// 0. GET de-duplication: many sections request the same endpoint at once on page load (alumni alone is fetched by
// five components). Concurrent identical GETs share one network request; the result is reused for a short window.
// Realtime events and writes call invalidateFetchCache() so fresh data is never masked.
const GET_TTL_MS = 15000;
const getCache = new Map<string, { at: number; promise: Promise<Response> }>();

export function invalidateFetchCache() {
  getCache.clear();
}

function dedupedGet(url: string, init: RequestInit = { cache: "no-store" }): Promise<Response> {
  const hit = getCache.get(url);
  if (hit && Date.now() - hit.at < GET_TTL_MS) return hit.promise.then((r) => r.clone());
  const promise = fetch(url, init).then((r) => {
    if (!r.ok) getCache.delete(url);
    return r;
  });
  promise.catch(() => getCache.delete(url));
  getCache.set(url, { at: Date.now(), promise });
  return promise.then((r) => r.clone());
}

// 1. Change-feed subscription bus (Turso has no websocket push: poll the tiny /api/changes version endpoint)
type TableName = "staff_tributes" | "events" | "alumni_profiles" | "news_items" | "alumni_articles" | "footer" | "hero";
type TableListener = (payload: { eventType: string; new: any; old: any }) => void;

const POLL_INTERVAL_MS = 20000;
const listeners = new Map<TableName, Set<TableListener>>();
let lastVersions: Record<string, string> | null = null;
let pollTimer: ReturnType<typeof setInterval> | null = null;

async function pollChanges() {
  if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
  try {
    const res = await fetch(withBasePath("/api/changes"), { cache: "no-store" });
    if (!res.ok) return;
    const json = await res.json();
    const versions: Record<string, string> = json?.versions || {};
    const previous = lastVersions;
    lastVersions = versions;
    if (!previous) return; // first poll only establishes the baseline
    for (const [table, version] of Object.entries(versions)) {
      if (previous[table] !== undefined && previous[table] !== version) {
        invalidateFetchCache();
        listeners.get(table as TableName)?.forEach((cb) => {
          try { cb({ eventType: "UPDATE", new: null, old: null }); } catch { /* listener errors must not stop polling */ }
        });
      }
    }
  } catch {
    // offline / transient: try again next tick
  }
}

export function subscribeToTableUpdates(tableName: TableName, callback: TableListener) {
  if (typeof window === "undefined") return () => { };
  let set = listeners.get(tableName);
  if (!set) {
    set = new Set();
    listeners.set(tableName, set);
  }
  set.add(callback);
  if (!pollTimer) {
    void pollChanges();
    pollTimer = setInterval(pollChanges, POLL_INTERVAL_MS);
  }
  return () => {
    set!.delete(callback);
    const anyLeft = Array.from(listeners.values()).some((l) => l.size > 0);
    if (!anyLeft && pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
      lastVersions = null;
    }
  };
}

// 2. Fetch Alumni Profiles with Sub-Entities from Supabase / REST API
export async function fetchAlumniFromSupabase(collegeId?: string, status: string = "approved"): Promise<AlumniProfile[] | null> {
  // First try direct API endpoint
  try {
    let url = `/api/alumni?status=${encodeURIComponent(status)}`;
    if (collegeId && collegeId !== "all") {
      url += `&collegeId=${encodeURIComponent(collegeId)}`;
    }
    const res = await dedupedGet(withBasePath(url));
    if (res.ok) {
      const json = await res.json();
      if (json.success && Array.isArray(json.alumni)) {
        return json.alumni;
      }
    }
  } catch (err) {
    console.warn("API /api/alumni fetch failed:", err);
  }

  return null;
}

// 3. Fetch Articles
export async function fetchArticlesFromSupabase(tag?: string, status: string = "approved"): Promise<AlumniArticle[]> {
  try {
    let url = `/api/articles?status=${encodeURIComponent(status)}`;
    if (tag && tag !== "All") url += `&tag=${encodeURIComponent(tag)}`;
    const res = await dedupedGet(withBasePath(url));
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.articles)) {
        return data.articles;
      }
    }
  } catch (err) {
    console.warn("fetchArticlesFromSupabase error:", err);
  }
  return [];
}

// 4. Fetch Events
export async function fetchEventsFromSupabase(): Promise<EventItem[]> {
  try {
    const res = await dedupedGet(withBasePath("/api/events"));
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.events)) {
        return data.events;
      }
    }
  } catch (err) {
    console.warn("fetchEventsFromSupabase error:", err);
  }
  return [];
}

// 5. Fetch Staff Tributes
export async function fetchTributesFromSupabase(collegeId?: string, status: string = "approved"): Promise<StaffTributePost[]> {
  try {
    let url = `/api/tributes?status=${encodeURIComponent(status)}`;
    if (collegeId && collegeId !== "all") url += `&collegeId=${encodeURIComponent(collegeId)}`;
    const res = await dedupedGet(withBasePath(url));
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.tributes)) {
        return data.tributes;
      }
    }
  } catch (err) {
    console.warn("fetchTributesFromSupabase error:", err);
  }
  return [];
}

// 6. Fetch News Items (Gazette / Dispatches)
export async function fetchNewsFromSupabase(category?: string): Promise<NewsItem[]> {
  try {
    let url = "/api/news";
    if (category && category !== "All") url += `?category=${encodeURIComponent(category)}`;
    const res = await dedupedGet(withBasePath(url));
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.news)) {
        return data.news;
      }
    }
  } catch (err) {
    console.warn("fetchNewsFromSupabase error:", err);
  }
  return [];
}

// News page settings (headings, labels, block visibility) edited in Admin Portal → News Management
export async function fetchNewsSettings(): Promise<Record<string, any> | null> {
  try {
    const res = await dedupedGet(withBasePath("/api/news-settings"));
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.settings) return data.settings;
    }
  } catch (err) {
    console.warn("fetchNewsSettings error:", err);
  }
  return null;
}

export async function saveNewsSettings(settings: Record<string, any>): Promise<boolean> {
  try {
    invalidateFetchCache();
    const res = await fetch(withBasePath("/api/news-settings"), {
      method: "POST",
      headers: getAdminAuthHeaders(),
      credentials: "same-origin",
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      const data = await res.json();
      return Boolean(data.success);
    }
  } catch (err) {
    console.warn("saveNewsSettings error:", err);
  }
  return false;
}

// 7b. Fetch Footer Content from Supabase API
export async function fetchFooterFromSupabase(): Promise<FooterData> {
  try {
    const res = await dedupedGet(withBasePath("/api/footer"));
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.footer) {
        return data.footer;
      }
    }
  } catch (err) {
    console.warn("fetchFooterFromSupabase error:", err);
  }
  return DEFAULT_PPGIT_FOOTER;
}


// 8. Fetch Hero Platform Metrics
export async function fetchHeroMetrics(): Promise<{
  alumniCount: number;
  referralsCount: number;
  eventsCount: number;
  articlesCount: number;
  departmentsCount: number;
  endowmentAmount: string;
} | null> {
  try {
    const res = await dedupedGet(withBasePath("/api/metrics"));
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.metrics) {
        return data.metrics;
      }
    }
  } catch (err) {
    console.warn("fetchHeroMetrics error:", err);
  }
  return null;
}

// ----------------- Universal Client Sync API Helpers -----------------

function getAdminAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (typeof window !== "undefined") {
    const token = sessionStorage.getItem("ppgit_admin_token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
      headers["x-admin-token"] = token;
    }
  }
  return headers;
}

async function sendSyncRequest(action: string, payload: any): Promise<boolean> {
  try {
    invalidateFetchCache();
    const res = await fetch(withBasePath("/api/admin/sync"), {
      method: "POST",
      headers: getAdminAuthHeaders(),
      credentials: "same-origin",
      body: JSON.stringify({ action, payload }),
    });
    if (!res.ok) {
      console.warn(`Sync request failed for action "${action}":`, await res.text());
      return false;
    }
    const data = await res.json();
    return Boolean(data.success);
  } catch (err) {
    console.error(`Network error during sync action "${action}":`, err);
    return false;
  }
}

// Articles Operations
export async function saveArticleToSupabase(article: any): Promise<boolean> {
  return sendSyncRequest("save_article", article);
}

export async function deleteArticleFromSupabase(id: string): Promise<boolean> {
  return sendSyncRequest("delete_article", { id });
}

export async function updateArticleStatusInSupabase(
  id: string,
  status: "approved" | "pending" | "rejected",
  article?: any
): Promise<boolean> {
  return sendSyncRequest("update_article_status", { id, status, article });
}

// Alumni Profiles Operations
export async function saveAlumniToSupabase(profile: AlumniProfile): Promise<boolean> {
  return sendSyncRequest("save_alumni", profile);
}

export async function deleteAlumniFromSupabase(id: string): Promise<boolean> {
  return sendSyncRequest("delete_alumni", { id });
}

export async function updateAlumniStatusInSupabase(
  id: string,
  status: "approved" | "pending" | "rejected"
): Promise<boolean> {
  return sendSyncRequest("update_alumni_status", { id, status });
}

// Events Operations
export async function saveEventToSupabase(event: any): Promise<boolean> {
  return sendSyncRequest("save_event", event);
}

export async function deleteEventFromSupabase(id: string): Promise<boolean> {
  return sendSyncRequest("delete_event", { id });
}

export async function rsvpEventInSupabase(
  eventId: string,
  alumniName: string,
  email: string,
  batchYear?: string
): Promise<boolean> {
  try {
    invalidateFetchCache();
    const res = await fetch(withBasePath("/api/events"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "rsvp", eventId, alumniName, email, batchYear }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// News Operations
export async function saveNewsToSupabase(news: any): Promise<boolean> {
  return sendSyncRequest("save_news", news);
}

export async function deleteNewsFromSupabase(id: string): Promise<boolean> {
  return sendSyncRequest("delete_news", { id });
}

// Tributes Operations
export async function saveTributeToSupabase(tribute: StaffTributePost): Promise<boolean> {
  return sendSyncRequest("save_tribute", tribute);
}

export async function submitTributeToSupabase(post: StaffTributePost): Promise<boolean> {
  return saveTributeToSupabase(post);
}

export async function deleteTributeFromSupabase(id: string): Promise<boolean> {
  return sendSyncRequest("delete_tribute", { id });
}

export async function updateTributeStatusInSupabase(
  id: string,
  status: "approved" | "pending" | "rejected",
  tribute?: any
): Promise<boolean> {
  return sendSyncRequest("update_tribute_status", { id, status, tribute });
}

export async function toggleCelebrateInSupabase(tributeId: string, isIncrement: boolean = true): Promise<number | null> {
  try {
    invalidateFetchCache();
    const res = await fetch(withBasePath("/api/tributes"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: isIncrement ? "celebrate" : "uncelebrate", tributeId, celebrated: isIncrement }),
    });
    if (res.ok) {
      const data = await res.json();
      return data.celebrationCount !== undefined ? data.celebrationCount : null;
    }
  } catch (err) {
    console.warn("toggleCelebrateInSupabase error:", err);
  }
  return null;
}

// Footer Operations
export async function saveFooterToSupabase(footer: FooterData): Promise<boolean> {
  try {
    invalidateFetchCache();
    const res = await fetch(withBasePath("/api/footer"), {
      method: "POST",
      headers: getAdminAuthHeaders(),
      credentials: "same-origin",
      body: JSON.stringify(footer),
    });
    if (res.ok) {
      const data = await res.json();
      return Boolean(data.success);
    }
  } catch (err) {
    console.warn("saveFooterToSupabase error:", err);
  }
  return false;
}

export async function deleteFooterInSupabase(): Promise<boolean> {
  try {
    invalidateFetchCache();
    const res = await fetch(withBasePath("/api/footer"), {
      method: "DELETE",
      headers: getAdminAuthHeaders(),
      credentials: "same-origin",
    });
    if (res.ok) {
      const data = await res.json();
      return Boolean(data.success);
    }
  } catch (err) {
    console.warn("deleteFooterInSupabase error:", err);
  }
  return false;
}

// Hero Operations
export async function fetchHeroFromSupabase(): Promise<HeroData> {
  try {
    const res = await dedupedGet(withBasePath("/api/hero"));
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.hero) {
        return data.hero;
      }
    }
  } catch (err) {
    console.warn("fetchHeroFromSupabase error:", err);
  }
  return DEFAULT_HERO_DATA;
}

export async function saveHeroToSupabase(hero: HeroData): Promise<boolean> {
  try {
    invalidateFetchCache();
    const res = await fetch(withBasePath("/api/hero"), {
      method: "POST",
      headers: getAdminAuthHeaders(),
      credentials: "same-origin",
      body: JSON.stringify(hero),
    });
    if (res.ok) {
      const data = await res.json();
      return Boolean(data.success);
    }
  } catch (err) {
    console.warn("saveHeroToSupabase error:", err);
  }
  return false;
}

export async function deleteHeroInSupabase(): Promise<boolean> {
  try {
    invalidateFetchCache();
    const res = await fetch(withBasePath("/api/hero"), {
      method: "DELETE",
      headers: getAdminAuthHeaders(),
      credentials: "same-origin",
    });
    if (res.ok) {
      const data = await res.json();
      return Boolean(data.success);
    }
  } catch (err) {
    console.warn("deleteHeroInSupabase error:", err);
  }
  return false;
}


// Bulk Sync All Local Data to Supabase Database
export async function syncAllDataToSupabase(collections: {
  alumni?: any[];
  articles?: any[];
  events?: any[];
  news?: any[];
  tributes?: any[];
}): Promise<boolean> {
  return sendSyncRequest("sync_all", collections);
}

// Fetch All Collections from Supabase
export async function fetchAllCollectionsFromSupabase(): Promise<{
  articles: any[];
  alumni: any[];
  events: any[];
  news: any[];
  tributes: any[];
} | null> {
  try {
    const res = await dedupedGet(withBasePath("/api/admin/sync"), { cache: "no-store", headers: getAdminAuthHeaders(), credentials: "same-origin" });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error("Failed to fetch collections from Supabase:", err);
    return null;
  }
}

// Event attendance rewards: +0.5 ★ per admin-approved event, persisted in Supabase by the server.
export interface AttendanceResult {
  success: boolean;
  changed?: boolean;
  starRating?: number;
  participatedEvents?: AlumniProfile["participatedEvents"];
  code?: string;
  error?: string;
}

export async function setEventAttendanceInSupabase(
  action: "approve" | "revoke",
  alumniId: string,
  event: { id: string; title: string; date: string; type: string }
): Promise<AttendanceResult> {
  try {
    invalidateFetchCache();
    const res = await fetch(withBasePath("/api/admin/attendance"), {
      method: "POST",
      headers: getAdminAuthHeaders(),
      credentials: "same-origin",
      body: JSON.stringify({
        action,
        alumniId,
        eventId: event.id,
        eventTitle: event.title,
        eventDate: event.date,
        eventType: event.type,
      }),
    });
    const data = await res.json().catch(() => null);
    return data || { success: false, error: "Unexpected server response." };
  } catch (err) {
    console.error("Network error during event attendance update:", err);
    return { success: false, error: "Network error. Please try again." };
  }
}

/**
 * Submit event attendance request to Supabase / API
 */
export async function submitAttendanceRequestToSupabase(payload: {
  fullName: string;
  email: string;
  collegeName: string;
  eventName: string;
  eventDate: string;
  eventTime: string;
}): Promise<{ success: boolean; requestId?: string; message?: string; error?: string }> {
  try {
    invalidateFetchCache();
    const res = await fetch(withBasePath("/api/events/attendance"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return await res.json();
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to submit attendance request." };
  }
}

/**
 * Fetch all attendance requests for Admin
 */
export async function fetchAttendanceRequestsFromSupabase(
  status: string = "all",
  search: string = ""
): Promise<any[]> {
  try {
    let url = `/api/admin/attendance-requests?status=${encodeURIComponent(status)}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    const res = await fetch(withBasePath(url), {
      headers: getAdminAuthHeaders(),
      cache: "no-store",
    });
    const data = await res.json();
    if (data?.success && Array.isArray(data.requests)) {
      return data.requests;
    }
  } catch (err) {
    console.warn("fetchAttendanceRequestsFromSupabase error:", err);
  }
  return [];
}


// Admin Portal: emails of all alumni profiles (admin-only endpoint; never part of public responses)
export async function fetchAlumniEmailsFromSupabase(): Promise<Record<string, string>> {
  try {
    const res = await fetch(withBasePath("/api/admin/alumni-emails"), {
      headers: getAdminAuthHeaders(),
      credentials: "same-origin",
      cache: "no-store",
    });
    if (!res.ok) return {};
    const data = await res.json();
    return data?.emails && typeof data.emails === "object" ? data.emails : {};
  } catch {
    return {};
  }
}

// Public "Create Alumni Profile" submission: stored in Supabase as a pending profile (email required and unique)
export async function submitAlumniProfileToSupabase(
  profile: AlumniProfile & { email: string }
): Promise<{ ok: boolean; status: number; code?: string; error?: string }> {
  try {
    const userToken = typeof window !== "undefined" ? localStorage.getItem("alumnex_user_token") : null;
    invalidateFetchCache();
    const res = await fetch(withBasePath("/api/alumni"), {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(userToken ? { Authorization: `Bearer ${userToken}` } : {}) },
      body: JSON.stringify(profile),
    });
    const data = await res.json().catch(() => null);
    return { ok: Boolean(res.ok && data?.success), status: res.status, code: data?.code, error: data?.error };
  } catch {
    return { ok: false, status: 0, error: "Network error. Please try again." };
  }
}
