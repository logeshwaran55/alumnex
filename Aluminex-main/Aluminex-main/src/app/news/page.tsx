"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MarqueeTicker } from "@/components/common/MarqueeTicker";
import { GlobalSearchModal } from "@/components/modals/GlobalSearchModal";
import { CategoryContentBar } from "@/components/common/CategoryContentBar";
import { JoinAlumnexModal } from "@/components/modals/JoinAlumnexModal";
import { SubmitTributeModal } from "@/components/modals/SubmitTributeModal";
import { NewsCardTopStoriesTicker } from "@/components/news/NewsCardTopStoriesTicker";
import { NewsCardEditorialGrid } from "@/components/news/NewsCardEditorialGrid";
import { NewsArticleModal } from "@/components/news/NewsArticleModal";
import { useNewsSettings } from "@/lib/newsSettings";
import { Newspaper, ShieldCheck } from "lucide-react";
import { getStoredNews, saveStoredNews, DATA_SYNC_EVENT, NewsItem, DEFAULT_PPGIT_NEWS } from "@/lib/adminDataStore";
import { fetchNewsFromSupabase, subscribeToTableUpdates } from "@/services/supabaseSync";
import { withBasePath } from "@/lib/basePath";

const CATEGORY_FILTERS = [
  { label: "Campus Life", values: ["campus life", "campus"] },
  { label: "Placements", values: ["placement", "placements"] },
  { label: "Research", values: ["research", "accreditation"] },
  { label: "Alumni Events", values: ["alumni events", "alumni event"] },
  { label: "Funding", values: ["funding", "endowment"] },
  { label: "Industry", values: ["industry", "innovation"] },
];

const getCategoryLabel = (category: string) => {
  const normalized = category.trim().toLowerCase();
  return CATEGORY_FILTERS.find(({ values }) => values.includes(normalized))?.label || category;
};

const getCategoryAccent = (category: string) => {
  const label = getCategoryLabel(category);
  if (label === "Funding") return "#A8570A";
  if (label === "Placements" || label === "Industry") return "#1F5FBF";
  if (label === "Research") return "#5B49C2";
  if (label === "Alumni Events") return "#A81F52";
  return "#0B6E69";
};

const getNewsTimestamp = (date: string) => {
  const timestamp = Date.parse(date);
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

const NewsDispatchCard: React.FC<{
  news: NewsItem;
  onSelect: (news: NewsItem) => void;
}> = ({ news, onSelect }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const accent = getCategoryAccent(news.category);

  return (
    <button
      type="button"
      onClick={() => onSelect(news)}
      className="group flex h-full w-full flex-col overflow-hidden rounded-[14px] border border-[#DDE2EA] bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3157A4] focus-visible:ring-offset-2"
    >
      <div
        className="relative h-[170px] w-full shrink-0"
        style={{ background: `linear-gradient(135deg, ${accent}, #14213D)` }}
      >
        {news.imageUrl && !imageFailed && (
          <Image
            src={withBasePath(news.imageUrl)}
            alt={news.title}
            fill
            loading="lazy"
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
            onError={() => setImageFailed(true)}
          />
        )}
        <span className="absolute left-3 top-3 rounded-md bg-white px-2.5 py-1 text-[11px] font-bold text-[#14213D]">
          {news.date}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-[18px]">
        <span
          className="text-[11px] font-bold uppercase tracking-[0.08em]"
          style={{ color: accent }}
        >
          {getCategoryLabel(news.category)}
        </span>
        <h3 className="m-0 line-clamp-3 text-[19px] font-bold leading-[1.3] text-[#14213D]">
          {news.title}
        </h3>
        <p className="m-0 line-clamp-2 text-sm leading-relaxed text-[#4A5568]">
          {news.summary}
        </p>
        <div className="mt-auto border-t border-[#DDE2EA] pt-3">
          <p className="mb-3 text-xs text-[#4A5568]">
            PPGIT Gazette <span aria-hidden="true">·</span> {news.readTime || "2 min read"}
          </p>
          <span className="flex h-10 w-full items-center justify-center rounded-md bg-[#1554A5] text-xs font-extrabold tracking-wide text-white transition group-hover:bg-[#12488E]">
            READ MORE ›
          </span>
        </div>
      </div>
    </button>
  );
};

export default function NewsPage() {
  const settings = useNewsSettings();
  const [newsList, setNewsList] = useState<NewsItem[]>(DEFAULT_PPGIT_NEWS);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [visibleCount, setVisibleCount] = useState(9);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isSubmitTributeOpen, setIsSubmitTributeOpen] = useState(false);
  const [selectedNewsModal, setSelectedNewsModal] = useState<NewsItem | null>(null);

  const publishedNews = useMemo(
    () => newsList.filter((item) => item.status !== "draft"),
    [newsList]
  );
  const availableCategories = useMemo(() => {
    const categories = new Set(publishedNews.map((item) => getCategoryLabel(item.category)));
    const predefined = CATEGORY_FILTERS
      .map(({ label }) => label)
      .filter((label) => categories.has(label));
    const otherCategories = [...categories].filter(
      (category) => !CATEGORY_FILTERS.some(({ label }) => label === category)
    );
    return [...predefined, ...otherCategories];
  }, [publishedNews]);
  const filteredNews = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return [...publishedNews]
      .filter((item) => selectedCategory === "All" || getCategoryLabel(item.category) === selectedCategory)
      .filter((item) => {
        if (!query) return true;
        return [item.title, item.summary, item.category, item.author || ""]
          .some((value) => value.toLowerCase().includes(query));
      })
      .sort((a, b) => {
        const difference = getNewsTimestamp(a.date) - getNewsTimestamp(b.date);
        return sortOrder === "newest" ? -difference : difference;
      });
  }, [publishedNews, searchQuery, selectedCategory, sortOrder]);

  useEffect(() => {
    const cached = getStoredNews();
    if (cached.length > 0) setNewsList(cached);

    const loadLive = async () => {
      const live = await fetchNewsFromSupabase();
      if (live && live.length > 0) {
        setNewsList(live);
        saveStoredNews(live);
      }
    };

    loadLive();

    const unsub = subscribeToTableUpdates("news_items", () => loadLive());

    const handleSync = () => {
      setNewsList(getStoredNews());
    };

    window.addEventListener(DATA_SYNC_EVENT, handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      unsub();
      window.removeEventListener(DATA_SYNC_EVENT, handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  return (
    <main className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#202938]">
      <Header
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenWriteTribute={() => setIsSubmitTributeOpen(true)}
        onOpenJoinModal={() => setIsJoinModalOpen(true)}
      />

      {/* ============================================================ */}
      {/* 1. INSTITUTIONAL GAZETTE MASTHEAD & ACCREDITATION BANNER     */}
      {/* ============================================================ */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Left Masthead Branding */}
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#14213D]/10 text-[#14213D] text-[11px] font-extrabold uppercase tracking-widest mb-1.5">
                <Newspaper className="w-3.5 h-3.5" />
                <span>{settings.pageBadge}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#202938] tracking-tight font-display">
                {settings.pageTitle}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                {settings.pageSubtitle}
              </p>
              <div className="mt-3">
                <CategoryContentBar category="news" addLabel="Share News" />
              </div>
            </div>

            {/* Right Accreditation Callout Banner (Matching NewsCard Pro Banner Area) */}
            {settings.showBanner && (
            <div className="w-full lg:w-auto">
              <div className="rounded-xl p-3.5 sm:p-4 bg-gradient-to-r from-[#111827] via-[#0F766E] to-[#0D9488] text-white shadow-sm flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center shrink-0 border border-white/20">
                    <ShieldCheck className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-amber-200">
                      {settings.bannerLabel}
                    </div>
                    <div className="text-xs sm:text-sm font-extrabold leading-tight">
                      {settings.bannerTitle}
                    </div>
                    <div className="text-[11px] text-white/80 hidden sm:block mt-0.5">
                      {settings.bannerText}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            )}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 2. TOP STORIES TICKER BAR (NewsCard Pro Slanted Live Marquee) */}
      {/* ============================================================ */}
      <NewsCardTopStoriesTicker
        news={newsList}
        onSelectNews={(item) => setSelectedNewsModal(item)}
      />

      {/* ============================================================ */}
      {/* 3. NEWSCARD PRO 3-COLUMN EDITORIAL PUBLICATION GRID          */}
      {/* ============================================================ */}
      <section className="py-8 bg-slate-50/70 border-b border-slate-200 flex-1">
        <NewsCardEditorialGrid
          news={newsList}
          onSelectNews={(item) => setSelectedNewsModal(item)}
        />
      </section>

      <section id="latest-dispatches" aria-labelledby="latest-dispatches-title" className="border-b border-slate-200 bg-white py-8 sm:py-10">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2
                id="latest-dispatches-title"
                className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl"
              >
                Latest Dispatches
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Every story from the PPG Gazette, newest first.
              </p>
            </div>
            <Link
              href="#latest-dispatches"
              className="self-start text-sm font-bold text-[#14213D] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3157A4] focus-visible:ring-offset-2"
            >
              Gazette Archive →
            </Link>
          </div>

          <div className="mb-6 flex flex-col gap-3">
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Filter stories by category"
            >
              <button
                type="button"
                aria-pressed={selectedCategory === "All"}
                onClick={() => {
                  setSelectedCategory("All");
                  setVisibleCount(9);
                }}
                className={`rounded-full border px-3 py-1.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3157A4] focus-visible:ring-offset-2 ${
                  selectedCategory === "All"
                    ? "border-[#14213D] bg-[#14213D] text-white"
                    : "border-[#DDE2EA] bg-white text-[#14213D] hover:bg-slate-50"
                }`}
              >
                All
              </button>
              {availableCategories.map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={selectedCategory === category}
                  onClick={() => {
                    setSelectedCategory(category);
                    setVisibleCount(9);
                  }}
                  className={`rounded-full border px-3 py-1.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3157A4] focus-visible:ring-offset-2 ${
                    selectedCategory === category
                      ? "border-[#14213D] bg-[#14213D] text-white"
                      : "border-[#DDE2EA] bg-white text-[#14213D] hover:bg-slate-50"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="flex-1">
                <label htmlFor="news-story-search" className="sr-only">
                  Search stories
                </label>
                <input
                  id="news-story-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    setVisibleCount(9);
                  }}
                  placeholder="Search stories"
                  className="h-10 w-full rounded-lg border border-[#DDE2EA] bg-white px-3 text-sm text-[#14213D] placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3157A4] focus-visible:ring-offset-1"
                />
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="news-story-sort" className="text-sm font-semibold text-[#14213D]">
                  Sort
                </label>
                <select
                  id="news-story-sort"
                  value={sortOrder}
                  onChange={(event) => {
                    setSortOrder(event.target.value === "oldest" ? "oldest" : "newest");
                    setVisibleCount(9);
                  }}
                  className="h-10 rounded-lg border border-[#DDE2EA] bg-white px-3 text-sm text-[#14213D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3157A4] focus-visible:ring-offset-1"
                >
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                </select>
              </div>
            </div>
          </div>

          {filteredNews.length > 0 ? (
            <>
              <div
                className="grid gap-6"
                style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))" }}
              >
                {filteredNews.slice(0, visibleCount).map((item) => (
                  <NewsDispatchCard
                    key={item.id}
                    news={item}
                    onSelect={setSelectedNewsModal}
                  />
                ))}
              </div>
              {filteredNews.length > visibleCount && (
                <div className="mt-8 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((count) => count + 9)}
                    className="rounded-lg border border-[#14213D] bg-white px-5 py-2.5 text-sm font-bold text-[#14213D] transition hover:bg-[#14213D] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3157A4] focus-visible:ring-offset-2"
                  >
                    Load more stories
                  </button>
                </div>
              )}
            </>
          ) : (
            <p className="rounded-xl border border-[#DDE2EA] bg-slate-50 px-4 py-10 text-center text-sm font-medium text-[#4A5568]">
              No stories match your search.
            </p>
          )}
        </div>
      </section>

      {/* Infinite Real-Time Achievement Marquee Ticker */}
      <MarqueeTicker />

      {/* Footer */}
      <Footer />

      {/* Interactive News Article Modal Reader */}
      <NewsArticleModal
        news={selectedNewsModal}
        isOpen={!!selectedNewsModal}
        onClose={() => setSelectedNewsModal(null)}
      />

      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectAlumni={() => {}}
        onSelectCollege={() => {}}
      />

      <JoinAlumnexModal
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
      />

      <SubmitTributeModal
        isOpen={isSubmitTributeOpen}
        onClose={() => setIsSubmitTributeOpen(false)}
        onTributeAdded={() => {}}
      />
    </main>
  );
}
