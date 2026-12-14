"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Calendar, FileText, ArrowRight, TrendingUp, Zap, Bookmark } from "lucide-react";
import { NewsItem } from "@/lib/adminDataStore";
import { selectNewsLayout } from "@/lib/newsLayout";
import { useNewsSettings } from "@/lib/newsSettings";
import { withBasePath } from "@/lib/basePath";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

interface NewsCardEditorialGridProps {
  news: NewsItem[];
  onSelectNews: (item: NewsItem) => void;
}

const AUTOPLAY_MS = 7000;
const MARQUEE_MIN_STORIES = 6; // enough rows to always fill the column

export const NewsCardEditorialGrid: React.FC<NewsCardEditorialGridProps> = ({
  news,
  onSelectNews,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const settings = useNewsSettings();
  const MARQUEE_SECONDS_PER_STORY = Math.max(2, settings.trendingSecondsPerStory || 6);

  // Admin-controlled placement, order and visibility (falls back to the automatic selection)
  const { main: mainStories, editor: editorPicks, trending: trendingStories } = useMemo(
    () => selectNewsLayout(news),
    [news]
  );

  const [activeMainIndex, setActiveMainIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [saved, setSaved] = useState<Record<string, boolean>>({});

  const mainCount = mainStories.length;
  const currentMainStory = mainStories[activeMainIndex % Math.max(1, mainCount)] || news[0];

  const handlePrevMain = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveMainIndex((prev) => (prev > 0 ? prev - 1 : mainCount - 1));
  };

  const handleNextMain = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveMainIndex((prev) => (prev + 1) % mainCount);
  };

  // Gentle auto-advance; stops while the pointer / keyboard focus is on the hero or when motion is reduced.
  useEffect(() => {
    if (mainCount < 2 || heroPaused || prefersReducedMotion) return;
    const t = window.setInterval(() => setActiveMainIndex((p) => (p + 1) % mainCount), AUTOPLAY_MS);
    return () => window.clearInterval(t);
  }, [mainCount, heroPaused, prefersReducedMotion]);

  // Trending marquee rows: repeat short lists so the loop is always taller than the viewport.
  const isStaticTrending = trendingStories.length <= 1;
  const trendingRows = useMemo(() => {
    if (trendingStories.length === 0 || isStaticTrending) return [];
    const reps = Math.max(1, Math.ceil(MARQUEE_MIN_STORIES / trendingStories.length));
    return Array.from({ length: reps * trendingStories.length }, (_, i) => ({
      item: trendingStories[i % trendingStories.length],
      rank: (i % trendingStories.length) + 1,
    }));
  }, [trendingStories, isStaticTrending]);

  const titleWords = (settings.mainTitle || "").trim().split(/\s+/);
  const mainTitleLast = titleWords.length > 1 ? titleWords[titleWords.length - 1] : "";
  const mainTitleLead = titleWords.length > 1 ? titleWords.slice(0, -1).join(" ") : titleWords[0] || "";
  const showEditor = settings.showEditor && editorPicks.length > 0;
  const showTrending = settings.showTrending && trendingStories.length > 0;
  const mainSpan = showEditor && showTrending ? "lg:col-span-6" : showEditor || showTrending ? "lg:col-span-9" : "lg:col-span-12";

  if (!news || news.length === 0 || (mainStories.length === 0 && editorPicks.length === 0 && trendingStories.length === 0)) return null;

  const marqueeStyle = { animationDuration: `${trendingRows.length * MARQUEE_SECONDS_PER_STORY}s` };

  const renderTrendingRow = (row: { item: NewsItem; rank: number }, key: string, hidden = false) => (
    <div
      key={key}
      role="button"
      tabIndex={hidden ? -1 : 0}
      aria-hidden={hidden || undefined}
      onClick={() => onSelectNews(row.item)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelectNews(row.item);
        }
      }}
      className="group flex items-center gap-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 p-3 shadow-[0_2px_10px_-6px_rgba(15,23,42,0.25)] hover:shadow-[0_14px_28px_-14px_rgba(110,30,34,0.35)] hover:border-[#892C30]/30 hover:-translate-y-0.5 transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#892C30]/50"
    >
      <span className="w-9 shrink-0 text-center font-serif text-2xl font-bold text-slate-400 dark:text-slate-600 group-hover:text-[#892C30] transition-colors">
        {String(row.rank).padStart(2, "0")}
      </span>
      <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-800">
        <Image
          src={withBasePath(row.item.imageUrl || "/images/ppg-tech-campus.jpg")}
          alt=""
          fill
          sizes="96px"
          className="object-cover group-hover:scale-110 transition-transform duration-500"
        />
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="text-[13px] font-bold text-slate-900 dark:text-slate-100 leading-snug line-clamp-3 group-hover:text-[#892C30] dark:group-hover:text-rose-300 transition-colors">
          {row.item.title}
        </h4>
        <p className="mt-1 text-[11px] text-slate-400 font-medium">{row.item.date}</p>
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-6 items-stretch">

        {/* ============================================================ */}
        {/* COLUMN 1: MAIN STORIES                                        */}
        {/* ============================================================ */}
        <div className={`sm:col-span-2 ${mainSpan} flex flex-col`}>
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-0.5 w-10 bg-[#6E1E22]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.35em] text-slate-500 dark:text-slate-400">{settings.mainKicker}</span>
              </div>
              <h2 className="mt-1 text-4xl sm:text-5xl font-extrabold tracking-tight font-serif text-slate-900 dark:text-white">
                {mainTitleLead}
                {mainTitleLast && <span className="text-[#892C30] dark:text-rose-300"> {mainTitleLast}</span>}
              </h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                {settings.mainSubtitle}
              </p>
            </div>

            {mainCount > 1 && (
              <div className="flex items-center gap-2 shrink-0 pt-1">
                <button
                  onClick={handlePrevMain}
                  className="w-11 h-11 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 hover:border-[#892C30] hover:text-[#892C30] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Previous main story"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNextMain}
                  className="w-11 h-11 rounded-full bg-[#892C30] text-white shadow-md hover:bg-[#6E1E22] hover:scale-105 active:scale-95 flex items-center justify-center transition-all cursor-pointer"
                  aria-label="Next main story"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {currentMainStory && (
            <div
              onClick={() => onSelectNews(currentMainStory)}
              onMouseEnter={() => setHeroPaused(true)}
              onMouseLeave={() => setHeroPaused(false)}
              onFocus={() => setHeroPaused(true)}
              onBlur={() => setHeroPaused(false)}
              className="relative flex-1 rounded-[28px] overflow-hidden group cursor-pointer shadow-[0_18px_40px_-18px_rgba(110,30,34,0.45)] min-h-[440px] sm:min-h-[540px] bg-slate-900"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={currentMainStory.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                  className="absolute inset-0"
                >
                  <Image
                    src={withBasePath(currentMainStory.imageUrl || "/images/ppg-tech-campus.jpg")}
                    alt={currentMainStory.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-[1200ms] ease-out"
                    priority
                  />
                </motion.div>
              </AnimatePresence>

              {/* Top badges + counter */}
              <div className="absolute top-4 inset-x-4 z-10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#892C30] px-3.5 py-1.5 text-[11px] font-black uppercase tracking-wide text-white shadow-md">
                    <Zap className="w-3.5 h-3.5" />
                    {currentMainStory.category}
                  </span>
                  <span className="rounded-full bg-slate-800/80 backdrop-blur px-3.5 py-1.5 text-[11px] font-bold text-white">Featured</span>
                </div>
                <span className="rounded-full bg-white/85 backdrop-blur px-3 py-1 text-xs font-semibold text-slate-600">
                  <strong className="text-slate-900">{String((activeMainIndex % Math.max(1, mainCount)) + 1).padStart(2, "0")}</strong> / {String(Math.max(1, mainCount)).padStart(2, "0")}
                </span>
              </div>

              {/* Curved maroon story panel */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentMainStory.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                  className="absolute inset-x-0 bottom-0 z-10"
                >
                  <div
                    className="bg-gradient-to-br from-[#4a1013]/95 via-[#6E1E22]/95 to-[#892C30]/95 px-6 sm:px-9 pb-7 pt-24 sm:pt-28 text-white [clip-path:polygon(0_22%,100%_0,100%_100%,0_100%)]"
                  >
                    <h3 className="font-serif text-2xl sm:text-[34px] font-bold leading-[1.15] line-clamp-3">
                      {currentMainStory.title}
                    </h3>
                    <p className="mt-3 text-sm sm:text-[15px] text-white/85 line-clamp-2 leading-relaxed">
                      {currentMainStory.summary}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-white/85">
                      <span className="inline-flex items-center gap-2"><Calendar className="w-4 h-4" />{currentMainStory.date}</span>
                      <span className="h-4 w-px bg-white/30" />
                      <span className="inline-flex items-center gap-2"><FileText className="w-4 h-4" />{currentMainStory.author || "PPG Press Office"}</span>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-slate-900 shadow-lg group-hover:gap-3 group-hover:bg-amber-50 transition-all">
                      Read Full Dispatch <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* ============================================================ */}
        {/* COLUMN 2: EDITOR'S PICK (static, interactive on hover)       */}
        {/* ============================================================ */}
        {showEditor && (
        <div className="sm:col-span-1 lg:col-span-3 flex flex-col">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800 lg:mt-1">
            <div className="flex items-center gap-2.5 border-l-4 border-[#1BAFBA] pl-3">
              <h2 className="text-sm font-extrabold uppercase tracking-[0.2em] text-slate-900 dark:text-white">{settings.editorTitle}</h2>
            </div>
            <Link href="/news" className="inline-flex items-center gap-1 text-xs font-semibold text-[#892C30] dark:text-rose-300 hover:gap-2 transition-all">
              {settings.editorLinkLabel} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex-1 flex flex-col gap-4">
            {editorPicks.map((item, idx) => (
              <div
                key={item.id || idx}
                role="button"
                tabIndex={0}
                onClick={() => onSelectNews(item)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectNews(item);
                  }
                }}
                className="flex-1 bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200/70 dark:border-slate-800 shadow-[0_4px_18px_-10px_rgba(15,23,42,0.25)] hover:shadow-[0_22px_40px_-18px_rgba(27,175,186,0.45)] hover:-translate-y-1.5 hover:border-[#1BAFBA]/40 transition-all duration-300 p-3.5 flex flex-col justify-between group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1BAFBA]/60"
              >
                <div>
                  <div className="relative h-40 sm:h-44 w-full rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 mb-3.5">
                    <Image
                      src={withBasePath(item.imageUrl || "/images/ppg-tech-campus.jpg")}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 25vw"
                      className="object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                    <button
                      type="button"
                      aria-label={saved[item.id] ? "Remove bookmark" : "Bookmark story"}
                      aria-pressed={!!saved[item.id]}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSaved((s) => ({ ...s, [item.id]: !s[item.id] }));
                      }}
                      className="absolute top-2.5 right-2.5 w-9 h-9 rounded-xl bg-white/90 backdrop-blur flex items-center justify-center text-slate-700 hover:scale-110 active:scale-95 transition-transform cursor-pointer"
                    >
                      <Bookmark className={`w-4 h-4 ${saved[item.id] ? "fill-[#892C30] text-[#892C30]" : ""}`} />
                    </button>
                    <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-[#1BAFBA] px-2.5 py-1 text-[11px] font-black uppercase tracking-wide text-white shadow-sm">
                      {settings.editorTitle}
                    </span>
                  </div>

                  <h3 className="font-serif text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-[#892C30] dark:group-hover:text-rose-300 transition-colors line-clamp-2 leading-snug">
                    {item.title}
                  </h3>
                </div>

                <div className="mt-3 flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                  <span className="inline-flex items-center gap-1.5 min-w-0"><Calendar className="w-3.5 h-3.5 shrink-0" /><span className="truncate">{item.date}</span></span>
                  <span className="h-4 w-px bg-slate-200 dark:bg-slate-700" />
                  <span className="inline-flex items-center gap-1.5 min-w-0"><FileText className="w-3.5 h-3.5 shrink-0" /><span className="truncate">{item.author || "PPG Gazette"}</span></span>
                </div>
              </div>
            ))}
          </div>
        </div>

        )}

        {/* ============================================================ */}
        {/* COLUMN 3: TRENDING STORIES (bottom-to-top marquee)           */}
        {/* ============================================================ */}
        {showTrending && (
        <div className={`sm:col-span-1 lg:col-span-3 flex flex-col ${isStaticTrending ? "" : "min-h-[520px]"}`}>
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800 lg:mt-1">
            <div className="flex items-center gap-2.5 border-l-4 border-[#D97706] pl-3">
              <h2 className="text-sm font-extrabold uppercase tracking-[0.2em] text-slate-900 dark:text-white">{settings.trendingTitle}</h2>
            </div>
            <TrendingUp className="w-5 h-5 text-[#D97706]" />
          </div>

          <div
            className={`relative flex-1 min-h-0 ${prefersReducedMotion || isStaticTrending ? "overflow-y-auto" : "overflow-hidden trend-marquee-wrap"}`}
            aria-label="Trending stories"
          >
            {prefersReducedMotion || isStaticTrending ? (
              <div className="flex flex-col gap-3">
                {trendingStories.map((item, i) => renderTrendingRow({ item, rank: i + 1 }, `s-${item.id}-${i}`))}
              </div>
            ) : (
              <div className="trend-marquee absolute inset-x-0 top-0 flex flex-col" style={marqueeStyle}>
                {/* two identical copies: translating by -50% loops seamlessly; hover pauses it */}
                <div className="flex flex-col gap-3 pb-3">
                  {trendingRows.map((row, i) => renderTrendingRow(row, `a-${row.item.id}-${i}`))}
                </div>
                <div className="flex flex-col gap-3 pb-3" aria-hidden="true">
                  {trendingRows.map((row, i) => renderTrendingRow(row, `b-${row.item.id}-${i}`, true))}
                </div>
              </div>
            )}
          </div>
        </div>
        )}

      </div>
    </div>
  );
};
