"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Quote,
  GraduationCap,
  Sparkles,
  ArrowRight,
  BookOpen,
  Share2,
  ChevronLeft,
  ChevronRight,
  Award,
} from "lucide-react";
import { StaffTributePost, FacultySpotlightSectionData, FacultySpotlightCard } from "@/types/alumnex";
import { STAFF_TRIBUTES } from "@/data/mockData";
import { withBasePath } from "@/lib/basePath";
import { CategoryContentBar } from "@/components/common/CategoryContentBar";
import { toggleCelebrateTribute } from "@/services/alumnexService";
import { fireCardBurst } from "@/lib/confetti";
import { SocialSharePopover } from "@/components/common/SocialSharePopover";
import {
  DEFAULT_FACULTY_SPOTLIGHT,
  getStoredFacultySpotlight,
  saveStoredFacultySpotlight,
  FACULTY_SPOTLIGHT_SYNC_EVENT,
  DATA_SYNC_EVENT,
} from "@/lib/adminDataStore";

interface TributesHeroSectionProps {
  tributes?: StaffTributePost[];
  onOpenSubmitModal?: () => void;
  onSelectTribute?: (tribute: StaffTributePost | FacultySpotlightCard) => void;
  onTributeUpdated?: (updated: StaffTributePost) => void;
}

export const TributesHeroSection: React.FC<TributesHeroSectionProps> = ({
  tributes = STAFF_TRIBUTES,
  onOpenSubmitModal,
  onSelectTribute,
  onTributeUpdated,
}) => {
  const [spotlightData, setSpotlightData] = useState<FacultySpotlightSectionData>(DEFAULT_FACULTY_SPOTLIGHT);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [showHeartBurst, setShowHeartBurst] = useState(false);

  // Local celebration state for currently displayed card
  const [celebratedCards, setCelebratedCards] = useState<Record<string, boolean>>({});
  const [cardLikes, setCardLikes] = useState<Record<string, number>>({});

  useEffect(() => {
    // 1. Initial cached configuration
    const cached = getStoredFacultySpotlight();
    if (cached) {
      setSpotlightData(cached);
    }

    // 2. Fetch live data from API
    fetch(withBasePath("/api/faculty-spotlight"))
      .then((res) => (res.ok ? res.json() : null))
      .then((live) => {
        if (live && live.cards) {
          setSpotlightData(live);
        }
      })
      .catch(() => {});

    // 3. Listen for admin live sync events
    const handleSync = () => {
      setSpotlightData(getStoredFacultySpotlight());
    };

    window.addEventListener(FACULTY_SPOTLIGHT_SYNC_EVENT, handleSync);
    window.addEventListener(DATA_SYNC_EVENT, handleSync);
    window.addEventListener("storage", handleSync);

    return () => {
      window.removeEventListener(FACULTY_SPOTLIGHT_SYNC_EVENT, handleSync);
      window.removeEventListener(DATA_SYNC_EVENT, handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // Filter only active cards (or fallback to defaults if none active)
  const activeCards = useMemo(() => {
    const list = (spotlightData.cards || []).filter((c) => c.isActive !== false);
    return list.length > 0 ? list : DEFAULT_FACULTY_SPOTLIGHT.cards;
  }, [spotlightData.cards]);

  const currentCard = activeCards[activeIndex % activeCards.length] || activeCards[0];

  const currentCelebrated =
    celebratedCards[currentCard?.id] ?? currentCard?.userCelebrated ?? false;
  const currentCount =
    cardLikes[currentCard?.id] ?? currentCard?.celebrationCount ?? 150;

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % activeCards.length);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : activeCards.length - 1));
  };

  const handleCelebrate = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentCard) return;

    const nextCelebrated = !currentCelebrated;
    const nextCount = nextCelebrated ? currentCount + 1 : Math.max(0, currentCount - 1);

    setCelebratedCards((prev) => ({ ...prev, [currentCard.id]: nextCelebrated }));
    setCardLikes((prev) => ({ ...prev, [currentCard.id]: nextCount }));

    if (nextCelebrated) {
      const rect = e.currentTarget.getBoundingClientRect();
      const xRatio = (rect.left + rect.width / 2) / window.innerWidth;
      const yRatio = (rect.top + rect.height / 2) / window.innerHeight;
      fireCardBurst(xRatio, yRatio);

      setShowHeartBurst(true);
      setTimeout(() => setShowHeartBurst(false), 900);
    }

    try {
      // Update in server/alumnex service if matching ID exists
      await toggleCelebrateTribute(currentCard.id, currentCelebrated);
    } catch {
      // Local state preserved
    }
  };

  // If admin toggled visibility off, cleanly unmount section
  if (spotlightData.isVisible === false) {
    return null;
  }

  const photoUrl =
    currentCard?.photoUrl ||
    "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop&q=80";

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#EFF6FF] via-white to-[#F0FDFA] dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 border-b border-slate-200/90 dark:border-slate-800 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20">
      {/* Subtle Background Academic Drafting Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(#14213D_1px,transparent_1px)] [background-size:28px_28px] opacity-[0.03] dark:opacity-[0.06] pointer-events-none" />

      {/* Warm Ambient Radial Blooms */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#14213D]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -right-32 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* ============================================================ */}
          {/* LEFT COLUMN: EDITORIAL STORYTELLING & ACTION HUB             */}
          {/* ============================================================ */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            
            {/* Live Eyebrow Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white dark:bg-slate-800/90 border border-amber-200/80 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 shadow-2xs mb-5 w-fit">
              <Heart className="w-3.5 h-3.5 text-[#14213D] fill-[#14213D]" />
              <span className="text-[11px] font-bold tracking-wide font-sans">
                {spotlightData.badgeText || "The Living Archive of Mentorship, Gratitude & Classroom Wisdom"}
              </span>
            </div>

            {/* Creative Typography Headline */}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#202938] dark:text-white leading-[1.08] mb-4">
              {spotlightData.headlinePrefix || "Honoring the Professors Who"}{" "}
              <span className="font-serif italic font-normal text-[#14213D] dark:text-rose-400">
                {spotlightData.headlineHighlight || "Believed in Us First."}
              </span>
            </h1>

            {/* Emotional Narrative Storyline */}
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mb-6">
              {spotlightData.description ||
                "Behind every successful PPG engineer, tech founder, and research scholar stands a professor who stayed late in the laboratory, personally polished presentation slides, and instilled an unyielding standard of engineering integrity."}
            </p>

            {/* ============================================================ */}
            {/* FEATURED ALUMNI QUOTE CARD (Warm Tactile Highlight)         */}
            {/* ============================================================ */}
            {currentCard && (
              <motion.div
                whileHover={{ scale: 1.01 }}
                onClick={() => onSelectTribute?.(currentCard)}
                className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-50/80 via-white to-rose-50/60 dark:from-amber-950/20 dark:via-slate-900 dark:to-rose-950/20 border border-amber-200/80 dark:border-amber-900/40 shadow-xs mb-6 relative overflow-hidden group cursor-pointer"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#14213D] to-[#BA382C] text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                    <Quote className="w-5 h-5 text-amber-300" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 italic leading-relaxed line-clamp-2">
                      &ldquo;{currentCard.quoteText}&rdquo;
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2 pt-2 border-t border-amber-200/40 dark:border-slate-800">
                      <span className="text-[11px] font-bold text-[#14213D] dark:text-amber-300 truncate font-mono">
                        — Dedicated to {currentCard.professorName} by {currentCard.authorName} ({currentCard.authorBatch})
                      </span>
                      <span className="text-[11px] font-bold text-slate-500 group-hover:text-[#14213D] flex items-center gap-1 shrink-0 transition-colors">
                        <span>Read Story</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ============================================================ */}
            {/* ACTION BUTTONS & COMMUNITY SUBMISSION HUB                   */}
            {/* ============================================================ */}
            <div className="flex flex-wrap items-center gap-3">
              {onOpenSubmitModal ? (
                <button
                  type="button"
                  onClick={onOpenSubmitModal}
                  className="px-5 py-2.5 rounded-2xl font-bold font-sans text-xs sm:text-sm text-white bg-gradient-to-r from-[#14213D] to-[#BA382C] hover:from-[#3157A4] hover:to-[#A03439] shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  <Heart className="w-4 h-4 text-amber-300 fill-amber-300" />
                  <span>{spotlightData.primaryCtaText || "Write a Faculty Tribute Story"}</span>
                </button>
              ) : (
                <Link
                  href={spotlightData.primaryCtaHref || "/tributes"}
                  className="px-5 py-2.5 rounded-2xl font-bold font-sans text-xs sm:text-sm text-white bg-gradient-to-r from-[#14213D] to-[#BA382C] hover:from-[#3157A4] hover:to-[#A03439] shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  <Heart className="w-4 h-4 text-amber-300 fill-amber-300" />
                  <span>{spotlightData.primaryCtaText || "Write a Faculty Tribute Story"}</span>
                </Link>
              )}

              <CategoryContentBar
                category="tribute"
                showAdd={false}
                className="justify-start"
              />

              <Link
                href={spotlightData.secondaryCtaHref || "/tributes"}
                className="px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold shadow-2xs flex items-center gap-1.5 transition-colors"
              >
                <span>{spotlightData.secondaryCtaText || "Browse All Chronicles"}</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>
            </div>

            {/* Micro-Stats Proof Row */}
            <div className="mt-8 pt-6 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-3 gap-4 text-left">
              <div>
                <div className="text-lg sm:text-2xl font-black text-[#202938] dark:text-white font-mono">
                  {spotlightData.stat1Number || "120+"}
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  {spotlightData.stat1Label || "Professors Honored"}
                </div>
              </div>

              <div>
                <div className="text-lg sm:text-2xl font-black text-[#14213D] dark:text-rose-400 font-mono">
                  {spotlightData.stat2Number || "4,200+"}
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  {spotlightData.stat2Label || "Gratitude Letters"}
                </div>
              </div>

              <div>
                <div className="text-lg sm:text-2xl font-black text-amber-600 dark:text-amber-400 font-mono">
                  {spotlightData.stat3Number || "Est. 2008"}
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  {spotlightData.stat3Label || "Saravanampatti Heritage"}
                </div>
              </div>
            </div>

          </div>

          {/* ============================================================ */}
          {/* RIGHT COLUMN: INTERACTIVE VISUAL TRIBUTE SPOTLIGHT CARD      */}
          {/* ============================================================ */}
          <div className="lg:col-span-5 flex flex-col justify-center relative">
            
            {/* Top Selector Tabs */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[#14213D]" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono">
                  Faculty Spotlight
                </span>
              </div>

              {/* Prev / Next controls */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-[#14213D] hover:text-white flex items-center justify-center transition-colors cursor-pointer text-slate-600 dark:text-slate-300 shadow-2xs"
                  aria-label="Previous tribute spotlight"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono font-bold text-slate-400 px-1">
                  {activeIndex + 1}/{activeCards.length}
                </span>
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-[#14213D] hover:text-white flex items-center justify-center transition-colors cursor-pointer text-slate-600 dark:text-slate-300 shadow-2xs"
                  aria-label="Next tribute spotlight"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Showcase Main Card with Dynamic Crossfade */}
            {currentCard && (
              <div
                onClick={() => onSelectTribute?.(currentCard)}
                className="relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xl group cursor-pointer"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentCard.id}
                    initial={{ opacity: 0.3, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.3 }}
                    transition={{ duration: 0.3 }}
                    className="relative h-[430px] sm:h-[470px] w-full flex flex-col justify-end"
                  >
                    {/* High-Resolution Nostalgic Campus / Laboratory Photo */}
                    <Image
                      src={withBasePath(photoUrl)}
                      alt={`${currentCard.professorName} archival tribute`}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                    />

                    {/* Contrast Gradient Overlays */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/25" />

                    {/* Floating Top Badge */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#14213D] text-white shadow-md">
                        <GraduationCap className="w-3 h-3 text-amber-300" />
                        {currentCard.collegeName || "PPGIT"}
                      </span>

                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-black/60 backdrop-blur-md text-amber-300 border border-amber-300/30 shadow-xs">
                        <Sparkles className="w-3 h-3" />
                        {currentCard.dossierNumber || `Archival Dossier #${String(activeIndex + 1).padStart(2, "0")}`}
                      </span>
                    </div>

                    {/* Heart Burst Popup on Like */}
                    <AnimatePresence>
                      {showHeartBurst && (
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1.6, opacity: 1 }}
                          exit={{ scale: 2.2, opacity: 0 }}
                          transition={{ duration: 0.6 }}
                          className="absolute inset-0 flex items-center justify-center pointer-events-none z-30"
                        >
                          <Heart className="w-20 h-20 text-rose-500 fill-rose-500 drop-shadow-[0_0_25px_rgba(244,63,94,0.9)]" />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Event Foreground Content */}
                    <div className="relative z-10 p-5 sm:p-6 text-white flex flex-col justify-end">
                      
                      {/* Department Tag */}
                      <div className="text-xs text-amber-300 font-bold mb-1.5 font-mono">
                        {currentCard.department}
                      </div>

                      {/* Professor Name & Title */}
                      <h3 className="text-xl sm:text-2xl font-black text-white leading-snug line-clamp-1 mb-1 font-display drop-shadow-xs group-hover:text-amber-300 transition-colors">
                        {currentCard.professorName}
                      </h3>
                      <p className="text-xs font-medium text-slate-300 mb-3 truncate">
                        {currentCard.professorTitle}
                      </p>

                      {/* Tribute Quote Box */}
                      <div className="bg-white/10 backdrop-blur-xs p-3 rounded-xl border border-white/15 mb-4">
                        <Quote className="w-3.5 h-3.5 text-amber-400 mb-1" />
                        <p className="text-xs text-slate-200 line-clamp-2 leading-relaxed italic">
                          &ldquo;{currentCard.quoteText}&rdquo;
                        </p>
                      </div>

                      {/* Action Row */}
                      <div className="pt-3 border-t border-white/15 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#14213D] to-amber-500 flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                            {currentCard.authorInitials || "AL"}
                          </div>
                          <div className="text-[11px] text-slate-300 truncate">
                            <span className="text-white font-bold">{currentCard.authorName}</span>
                            <span className="text-slate-400"> ({currentCard.authorBatch})</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {/* Celebrate Button */}
                          <button
                            type="button"
                            onClick={handleCelebrate}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                              currentCelebrated
                                ? "bg-rose-500 text-white shadow-sm"
                                : "bg-white/15 hover:bg-white/25 text-white"
                            }`}
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${
                                currentCelebrated ? "fill-white text-white" : "text-white"
                              }`}
                            />
                            <span>{currentCount}</span>
                          </button>

                          {/* Share Button */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsShareOpen(!isShareOpen);
                            }}
                            className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
                            aria-label="Share tribute"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            )}

            {/* Bottom Floating Academic Heritage Note */}
            <div className="mt-3 flex items-center justify-between px-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-amber-600" />
                <span>Decennial Teaching Excellence</span>
              </span>
              <span>Saravanampatti Campus Ground</span>
            </div>

          </div>

        </div>
      </div>

      {/* Share Popover */}
      {currentCard && (
        <SocialSharePopover
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
          title={`Faculty Tribute to ${currentCard.professorName}`}
          summary={currentCard.quoteText}
          url={typeof window !== "undefined" ? window.location.href : "https://ppg.edu.in/tributes"}
        />
      )}
    </section>
  );
};
