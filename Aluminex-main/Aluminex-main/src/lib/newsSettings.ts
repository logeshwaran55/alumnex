"use client";

import { useEffect, useState } from "react";
import { fetchNewsSettings } from "@/services/supabaseSync";

/** Editable text and visibility for every block of the News page (managed from Admin Portal → News Management). */
export interface NewsSettings {
  pageBadge: string;
  pageTitle: string;
  pageSubtitle: string;
  showBanner: boolean;
  bannerLabel: string;
  bannerTitle: string;
  bannerText: string;
  showTicker: boolean;
  tickerLabel: string;
  mainKicker: string;
  mainTitle: string;
  mainSubtitle: string;
  showEditor: boolean;
  editorTitle: string;
  editorLinkLabel: string;
  showTrending: boolean;
  trendingTitle: string;
  trendingSecondsPerStory: number;
}

export const DEFAULT_NEWS_SETTINGS: NewsSettings = {
  pageBadge: "PPG Institutional Press Office • Est. 2008",
  pageTitle: "PPG Campus Gazette",
  pageSubtitle: "The Decennial Journal of Record • PPG Institute of Technology • Saravanampatti IT Corridor",
  showBanner: true,
  bannerLabel: "Accredited Academic Network",
  bannerTitle: "Approved by AICTE New Delhi • Affiliated to Anna University",
  bannerText: "12,500+ Verified Engineers across 8 Apex Engineering Departments",
  showTicker: true,
  tickerLabel: "Top Stories",
  mainKicker: "Campus Stories",
  mainTitle: "Main Stories",
  mainSubtitle: "Top updates, innovations, events and achievements from across the PPG community.",
  showEditor: true,
  editorTitle: "Editor's Pick",
  editorLinkLabel: "View All",
  showTrending: true,
  trendingTitle: "Trending Stories",
  trendingSecondsPerStory: 6,
};

const STORAGE_KEY = "alumnex_news_settings";
export const NEWS_SETTINGS_EVENT = "alumnex_news_settings_sync";

export function normalizeNewsSettings(raw: Partial<NewsSettings> | null | undefined): NewsSettings {
  return { ...DEFAULT_NEWS_SETTINGS, ...(raw || {}) };
}

export function getStoredNewsSettings(): NewsSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return normalizeNewsSettings(JSON.parse(raw));
  } catch {}
  return DEFAULT_NEWS_SETTINGS;
}

export function storeNewsSettings(settings: NewsSettings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {}
  window.dispatchEvent(new Event(NEWS_SETTINGS_EVENT));
}

/** Current settings: defaults on the server render, then the cached copy, then the live database copy. */
export function useNewsSettings(): NewsSettings {
  const [settings, setSettings] = useState<NewsSettings>(DEFAULT_NEWS_SETTINGS);

  useEffect(() => {
    let cancelled = false;
    const loadCached = () => setSettings(getStoredNewsSettings());
    loadCached();
    fetchNewsSettings()
      .then((live) => {
        if (cancelled || !live) return;
        const merged = normalizeNewsSettings(live);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {}
        setSettings(merged);
      })
      .catch(() => {});
    window.addEventListener(NEWS_SETTINGS_EVENT, loadCached);
    window.addEventListener("storage", loadCached);
    return () => {
      cancelled = true;
      window.removeEventListener(NEWS_SETTINGS_EVENT, loadCached);
      window.removeEventListener("storage", loadCached);
    };
  }, []);

  return settings;
}
