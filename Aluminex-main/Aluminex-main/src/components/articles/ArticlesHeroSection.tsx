"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Search,
  Plus,
  ArrowRight,
  Clock,
  Download,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  FileText,
  User,
  Tag
} from "lucide-react";
import {
  AlumniArticle,
  getStoredArticlesHero,
  saveStoredArticlesHero,
  DEFAULT_ARTICLES_HERO_DATA,
  ARTICLES_HERO_SYNC_EVENT,
  DATA_SYNC_EVENT,
} from "@/lib/adminDataStore";
import { ArticlesHeroData } from "@/types/alumnex";
import { withBasePath } from "@/lib/basePath";
import { CategoryContentBar } from "@/components/common/CategoryContentBar";

interface ArticlesHeroSectionProps {
  articles: AlumniArticle[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedTag?: string;
  onTagSelect?: (tag: string) => void;
  allTags?: string[];
  onOpenSubmitArticle: () => void;
  onSelectArticle: (article: AlumniArticle) => void;
  totalArticlesCount: number;
}

export const ArticlesHeroSection: React.FC<ArticlesHeroSectionProps> = ({
  articles,
  searchQuery,
  onSearchChange,
  selectedTag,
  onTagSelect,
  allTags,
  onOpenSubmitArticle,
  onSelectArticle,
  totalArticlesCount,
}) => {
  const [heroData, setHeroData] = useState<ArticlesHeroData>(DEFAULT_ARTICLES_HERO_DATA);
  const [activeArticleIndex, setActiveArticleIndex] = useState(0);

  useEffect(() => {
    // 1. Initial cached state
    const cached = getStoredArticlesHero();
    if (cached) setHeroData(cached);

    // 2. Fetch live config from server API
    fetch(withBasePath("/api/articles/hero"))
      .then((res) => (res.ok ? res.json() : null))
      .then((live) => {
        if (live && typeof live.isVisible === "boolean") {
          setHeroData(live);
          saveStoredArticlesHero(live);
        }
      })
      .catch(() => {});

    // 3. Listen for sync events
    const handleSync = (e?: any) => {
      if (e?.detail) {
        setHeroData(e.detail);
      } else {
        setHeroData(getStoredArticlesHero());
      }
    };

    window.addEventListener(ARTICLES_HERO_SYNC_EVENT, handleSync);
    window.addEventListener(DATA_SYNC_EVENT, handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener(ARTICLES_HERO_SYNC_EVENT, handleSync);
      window.removeEventListener(DATA_SYNC_EVENT, handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  const displayList = useMemo(() => {
    if (!articles || articles.length === 0) return [];
    if (heroData.featuredArticleIds && heroData.featuredArticleIds.length > 0) {
      const map = new Map(articles.map((a) => [a.id, a]));
      const featured = heroData.featuredArticleIds
        .map((id) => map.get(id))
        .filter((a): a is AlumniArticle => Boolean(a));
      if (featured.length > 0) return featured;
    }
    const marked = articles.filter((a) => a.isFeaturedMonograph);
    return marked.length > 0 ? marked : articles;
  }, [articles, heroData.featuredArticleIds]);

  const currentArticle = displayList[activeArticleIndex % Math.max(1, displayList.length)];

  const handleNext = () => {
    if (displayList.length <= 1) return;
    setActiveArticleIndex((prev) => (prev + 1) % displayList.length);
  };

  const handlePrev = () => {
    if (displayList.length <= 1) return;
    setActiveArticleIndex((prev) => (prev > 0 ? prev - 1 : displayList.length - 1));
  };

  if (!heroData.isVisible) {
    return null;
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#EFF6FF] via-white to-[#F0FDFA] dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 border-b border-slate-200/90 dark:border-slate-800 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20">
      {/* Subtle Academic Drafting Grid Overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(#14213D_1px,transparent_1px)] [background-size:28px_28px] opacity-[0.035] dark:opacity-[0.06] pointer-events-none" />

      {/* Ambient Lighting Gradient Blooms */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#0F766E]/[0.06] rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -right-32 w-96 h-96 bg-blue-500/[0.04] rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* ============================================================ */}
          {/* LEFT COLUMN: EDITORIAL LEAD, SEARCH & ACTION HUB            */}
          {/* ============================================================ */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            
            {/* Journal Masthead Eyebrow */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700 shadow-2xs mb-5 w-fit">
              <BookOpen className="w-3.5 h-3.5 text-[#14213D]" />
              <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 tracking-wide font-sans">
                {heroData.eyebrowBadge}
              </span>
            </div>

            {/* Creative Typography Headline */}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#202938] dark:text-white leading-[1.08] mb-4">
              {heroData.headingPrefix}{" "}
              <span className="font-serif italic font-normal text-[#14213D] dark:text-rose-400">
                {heroData.headingHighlight}
              </span>{" "}
              {heroData.headingSuffix}
            </h1>

            {/* Narrative Editorial Description */}
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mb-6">
              {heroData.description}
            </p>

            {/* ============================================================ */}
            {/* INTEGRATED JOURNAL SEARCH BAR                                */}
            {/* ============================================================ */}
            <div className="relative mb-6">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={heroData.searchPlaceholder || "Search technical papers, topics, or alumni authors..."}
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-hidden focus:border-[#14213D] focus:ring-2 focus:ring-[#14213D]/20 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 shadow-xs transition-all"
              />
            </div>

            {/* ============================================================ */}
            {/* ACTION BUTTONS & COMMUNITY SUBMISSIONS HUB                   */}
            {/* ============================================================ */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenSubmitArticle}
                className="px-5 py-2.5 rounded-2xl font-bold font-sans text-xs sm:text-sm text-white bg-gradient-to-r from-[#14213D] to-[#202938] hover:from-[#3157A4] hover:to-[#202938] shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <Plus className="w-4 h-4 text-amber-300" />
                <span>{heroData.primaryCtaText || "Submit Technical Article / White Paper"}</span>
              </button>

              <CategoryContentBar
                category="article"
                showAdd={false}
                className="justify-start"
              />

              <a
                href={heroData.secondaryCtaHref || "#publications"}
                className="px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold shadow-2xs flex items-center gap-1.5 transition-colors"
              >
                <span>{heroData.secondaryCtaText ? `${heroData.secondaryCtaText} (${totalArticlesCount})` : `Browse All (${totalArticlesCount})`}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </a>
            </div>

            {/* Micro-Stats Proof Row */}
            <div className="mt-8 pt-6 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-3 gap-4 text-left">
              <div>
                <div className="text-lg sm:text-2xl font-black text-[#202938] dark:text-white font-mono">
                  {heroData.stat1Value || `${totalArticlesCount}+ Papers`}
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  {heroData.stat1Label || "Published Monographs"}
                </div>
              </div>

              <div>
                <div className="text-lg sm:text-2xl font-black text-[#14213D] dark:text-rose-400 font-mono">
                  {heroData.stat2Value || "14,800+"}
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  {heroData.stat2Label || "Citations & Downloads"}
                </div>
              </div>

              <div>
                <div className="text-lg sm:text-2xl font-black text-amber-600 dark:text-amber-400 font-mono">
                  {heroData.stat3Value || "100%"}
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  {heroData.stat3Label || "Peer-Reviewed"}
                </div>
              </div>
            </div>

          </div>

          {/* ============================================================ */}
          {/* RIGHT COLUMN: FEATURED RESEARCH PAPER SHOWCASE CARD          */}
          {/* ============================================================ */}
          <div className="lg:col-span-5 flex flex-col justify-center relative">
            
            {/* Top Selector Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-[#14213D]" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono">
                  Featured Research Monograph
                </span>
              </div>

              {/* Prev / Next controls */}
              {displayList.length > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-[#14213D] hover:text-white flex items-center justify-center transition-colors cursor-pointer text-slate-600 dark:text-slate-300 shadow-2xs"
                    aria-label="Previous paper"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono font-bold text-slate-400 px-1">
                    {activeArticleIndex + 1}/{displayList.length}
                  </span>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-[#14213D] hover:text-white flex items-center justify-center transition-colors cursor-pointer text-slate-600 dark:text-slate-300 shadow-2xs"
                    aria-label="Next paper"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Featured Article Academic Card */}
            {currentArticle && (
              <div
                onClick={() => onSelectArticle(currentArticle)}
                className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#202938] via-[#1E293B] to-[#0A0E1A] text-white border border-slate-700 shadow-2xl p-6 sm:p-7 group cursor-pointer flex flex-col justify-between min-h-[440px] sm:min-h-[480px]"
              >
                {/* Academic Drafting Lines Background */}
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff15_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

                {/* Top Journal Badges */}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-[#14213D] text-white shadow-xs">
                    {currentArticle.domain}
                  </span>

                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono text-amber-300 bg-amber-400/10 border border-amber-400/20">
                    <Sparkles className="w-3 h-3" />
                    Peer-Reviewed
                  </span>
                </div>

                {/* Paper Title & Abstract */}
                <div className="relative z-10 my-auto py-4">
                  <h3 className="text-lg sm:text-xl font-bold font-sans text-white group-hover:text-amber-300 transition-colors leading-snug mb-3">
                    {currentArticle.title}
                  </h3>

                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs mb-3">
                    <p className="text-xs text-slate-300 italic leading-relaxed line-clamp-3">
                      &ldquo;{currentArticle.abstract}&rdquo;
                    </p>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {currentArticle.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/10 text-slate-300 border border-white/15"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Author Card & Footer Actions */}
                <div className="relative z-10 pt-4 border-t border-white/15 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-10 h-10 rounded-xl overflow-hidden shrink-0 border border-white/20 bg-slate-800">
                        <Image
                          src={currentArticle.authorAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80"}
                          alt={currentArticle.authorName}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-white leading-tight truncate">
                          {currentArticle.authorName}
                        </div>
                        <div className="text-[11px] text-slate-400 leading-tight truncate mt-0.5">
                          {currentArticle.authorRole}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-[10px] font-mono font-bold text-amber-300 flex items-center gap-1 justify-end">
                        <Clock className="w-3 h-3" />
                        <span>{currentArticle.readTime}</span>
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                        {currentArticle.publishedDate}
                      </div>
                    </div>
                  </div>

                  {/* Read Monograph Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectArticle(currentArticle);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#14213D] via-[#BA382C] to-[#E25822] hover:brightness-110 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                  >
                    <span>Read Full Technical Monograph</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Bottom Floating Academic Accreditation */}
            <div className="mt-3 flex items-center justify-between px-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>{heroData.directorateBadgeText || "PPGIT Research Directorate Verified"}</span>
              </span>
              <span>{heroData.issnArchiveText || "ISSN 2008-2026 Archive"}</span>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};

