"use client";

import React, { useState, useEffect } from "react";
import { Sparkles, TrendingUp, Award, Zap, Briefcase, Newspaper } from "lucide-react";
import { getStoredNews, DATA_SYNC_EVENT, DEFAULT_PPGIT_NEWS, NewsItem } from "@/lib/adminDataStore";
import { selectTickerItems } from "@/lib/newsLayout";
import { subscribeToTableUpdates, fetchAllCollectionsFromSupabase } from "@/services/supabaseSync";

export interface TickerDisplayItem {
  id?: string;
  tag: string;
  icon: any;
  text: string;
  college: string;
}

function getCategoryIcon(cat?: string) {
  const norm = (cat || "").toLowerCase();
  if (norm.includes("placement") || norm.includes("job") || norm.includes("referral")) return Briefcase;
  if (norm.includes("endow") || norm.includes("award") || norm.includes("grant")) return Award;
  if (norm.includes("innovat") || norm.includes("ai") || norm.includes("robot")) return Sparkles;
  if (norm.includes("life") || norm.includes("growth") || norm.includes("campus")) return TrendingUp;
  if (norm.includes("accredit") || norm.includes("event")) return Zap;
  return Newspaper;
}

const INITIAL_NEWS_ITEMS: TickerDisplayItem[] = DEFAULT_PPGIT_NEWS.map((n) => ({
  id: n.id,
  tag: n.category || "Campus News",
  icon: getCategoryIcon(n.category),
  text: n.title,
  college: n.date || "PPGIT",
}));

interface MarqueeTickerProps {
  speedSeconds?: number;
}

export const MarqueeTicker: React.FC<MarqueeTickerProps> = ({ speedSeconds = 75 }) => {
  const [tickerItems, setTickerItems] = useState<TickerDisplayItem[]>(INITIAL_NEWS_ITEMS);

  const refreshNewsItems = () => {
    try {
      const storedNews: NewsItem[] = getStoredNews();
      const listToUse = selectTickerItems(Array.isArray(storedNews) && storedNews.length > 0 ? storedNews : DEFAULT_PPGIT_NEWS);
      const mapped: TickerDisplayItem[] = listToUse.map((n) => ({
        id: n.id,
        tag: n.category || "Campus News",
        icon: getCategoryIcon(n.category),
        text: n.tickerText || n.title,
        college: n.date || "PPGIT",
      }));
      setTickerItems(mapped);
    } catch {
      setTickerItems(INITIAL_NEWS_ITEMS);
    }
  };

  useEffect(() => {
    // 1. Initial hydration from local storage
    refreshNewsItems();

    // 2. Fetch live updates from Supabase database
    fetchAllCollectionsFromSupabase().then((d) => {
      if (d && Array.isArray(d.news) && d.news.length > 0) {
        refreshNewsItems();
      }
    });

    // 3. Real-time subscription to news_items table changes in Supabase
    const unsubRealtime = subscribeToTableUpdates("news_items", () => {
      fetchAllCollectionsFromSupabase().then(() => {
        refreshNewsItems();
      });
    });

    // 4. Listen for admin page synchronization events
    const handleSync = () => {
      refreshNewsItems();
    };

    window.addEventListener(DATA_SYNC_EVENT, handleSync);
    window.addEventListener("storage", handleSync);

    return () => {
      unsubRealtime();
      window.removeEventListener(DATA_SYNC_EVENT, handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // Ensure the track has enough duplicated items to scroll seamlessly across wide displays
  const repeatedItems = tickerItems.length > 0
    ? tickerItems.length < 4
      ? [...tickerItems, ...tickerItems, ...tickerItems, ...tickerItems]
      : [...tickerItems, ...tickerItems]
    : [];

  return (
    <div className="relative w-full overflow-hidden bg-white/90 border-y border-slate-200/80 py-3 select-none">
      {/* Side Vignette Fades */}
      <div className="absolute left-0 inset-y-0 w-24 bg-gradient-to-r from-[#FFFFFF] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 inset-y-0 w-24 bg-gradient-to-l from-[#FFFFFF] to-transparent z-10 pointer-events-none" />

      {/* Continuously Animated Infinite Track with Configurable Slow Speed */}
      <div
        className="animate-marquee flex items-center gap-8"
        style={{ animationDuration: `${speedSeconds}s` }}
      >
        {repeatedItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={`${item.id || "item"}-${idx}`}
              onClick={() => {
                if (item.id) {
                  const el = document.getElementById(item.id);
                  if (el) {
                    el.scrollIntoView({ behavior: "smooth", block: "center" });
                  }
                }
              }}
              className="flex items-center gap-3 shrink-0 text-xs font-medium text-slate-700 hover:text-[#892C30] transition-colors cursor-pointer group"
              title="Click to view news story"
            >
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-tech uppercase tracking-wider bg-emerald-50 text-[#0F172A] border border-[#F2D5D6] group-hover:border-emerald-400 transition-colors">
                <Icon className="w-2.5 h-2.5 text-[#892C30]" />
                {item.tag}
              </span>
              <span className="text-slate-800 font-medium group-hover:text-[#892C30] transition-colors">
                {item.text}
              </span>
              <span className="text-slate-400 font-mono text-[11px]">
                [{item.college}]
              </span>
              <span className="text-slate-300 ml-3">•</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
