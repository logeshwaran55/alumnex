"use client";

import { useEffect } from "react";
import { fetchAllCollectionsFromSupabase, subscribeToTableUpdates } from "@/services/supabaseSync";
import { hydrateCollectionsFromSupabase, cleanUnwantedCache } from "@/lib/adminDataStore";

/**
 * GlobalDataSyncProvider
 * Ensures PostgreSQL/Supabase backend is the single source of truth across all pages.
 * - Purges stale/fallback mock records from browser cache on initial boot.
 * - Fetches live database collections (Alumni, Articles, Events, News, Jobs, Tributes).
 * - Hydrates local storage cache with live database records.
 * - Listens to real-time WebSocket database changes and broadcasts updates to React components.
 */
export function GlobalDataSyncProvider() {
  useEffect(() => {
    // 1. Clean unwanted cache, legacy test keys and enforce valid IDs
    cleanUnwantedCache();

    // Purge stale mock data and test duplicate sessions from browser localStorage
    try {
      const purgeMockIds = (key: string) => {
        const raw = localStorage.getItem(key);
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              const cleaned = parsed.filter(
                (item: any) =>
                  item &&
                                    item.id !== "custom-alumni-1789993971233-swmng" &&
                  item.id !== "custom-alumni-1789632663650-sc0ew" &&
                  item.id !== "art-1789994011437" &&
                  item.id !== "test-art-1" &&
                  item.id !== "test-anon-j1"
              );
              if (cleaned.length !== parsed.length) {
                localStorage.setItem(key, JSON.stringify(cleaned));
              }
            }
          } catch {}
        }
      };

      purgeMockIds("alumnex_ppgit_alumni_data");
      purgeMockIds("alumnex_custom_alumni_profiles");
      purgeMockIds("alumnex_ppgit_articles_data");
      purgeMockIds("alumnex_ppgit_jobs_data");

      // Record in deleted IDs so it never re-appears (ensure active profile is never in deleted list)
      const deletedRaw = localStorage.getItem("alumnex_deleted_alumni_ids");
      const deletedList: string[] = deletedRaw ? JSON.parse(deletedRaw) : [];
      const cleanedDeletedList = deletedList.filter((id) => id !== "custom-alumni-1789730253356-ik2fb");
      if (!cleanedDeletedList.includes("custom-alumni-1789993971233-swmng")) {
        cleanedDeletedList.push("custom-alumni-1789993971233-swmng");
      }
      if (!cleanedDeletedList.includes("custom-alumni-1789632663650-sc0ew")) {
        cleanedDeletedList.push("custom-alumni-1789632663650-sc0ew");
      }
      localStorage.setItem("alumnex_deleted_alumni_ids", JSON.stringify(cleanedDeletedList));
    } catch {}

    // 2. Fetch live database records from backend API
    const syncFromDatabase = async () => {
      try {
        const dbData = await fetchAllCollectionsFromSupabase();
        if (dbData) {
          hydrateCollectionsFromSupabase(dbData);
        }
      } catch (err) {
        console.warn("Global database sync error:", err);
      }
    };

    syncFromDatabase();

    // Several tables can change in one burst: coalesce them into a single refetch.
    let syncTimer: ReturnType<typeof setTimeout> | null = null;
    const scheduleSync = () => {
      if (syncTimer) clearTimeout(syncTimer);
      syncTimer = setTimeout(syncFromDatabase, 400);
    };

    // 3. Real-time WebSocket table subscriptions
    const unsubAlumni = subscribeToTableUpdates("alumni_profiles", () => scheduleSync());
    const unsubTributes = subscribeToTableUpdates("staff_tributes", () => scheduleSync());
    const unsubEvents = subscribeToTableUpdates("events", () => scheduleSync());
    const unsubNews = subscribeToTableUpdates("news_items", () => scheduleSync());
    const unsubArticles = subscribeToTableUpdates("alumni_articles", () => scheduleSync());

    return () => {
      if (syncTimer) clearTimeout(syncTimer);
      unsubAlumni();
      unsubTributes();
      unsubEvents();
      unsubNews();
      unsubArticles();
    };
  }, []);

  return null;
}
