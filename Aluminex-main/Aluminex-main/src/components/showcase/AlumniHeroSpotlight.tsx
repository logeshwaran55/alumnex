"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  ArrowRight,
  GraduationCap,
  Building2,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  UserPlus,
  Star
} from "lucide-react";
import { AlumniProfile, FeaturedAlumniHero } from "@/types/alumnex";
import { withBasePath } from "@/lib/basePath";
import { getStoredHero, DEFAULT_FEATURED_ALUMNI_HERO } from "@/lib/adminDataStore";

interface AlumniHeroSpotlightProps {
  alumniList?: AlumniProfile[];
  onSelectAlumni?: (alumni: AlumniProfile) => void;
  selectedCollegeName?: string;
  customHeroData?: FeaturedAlumniHero;
}

export const AlumniHeroSpotlight: React.FC<AlumniHeroSpotlightProps> = ({
  alumniList = [],
  onSelectAlumni,
  selectedCollegeName,
  customHeroData,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [imgError, setImgError] = useState(false);
  const [heroConfig, setHeroConfig] = useState<FeaturedAlumniHero>(customHeroData || DEFAULT_FEATURED_ALUMNI_HERO);

  useEffect(() => {
    if (customHeroData) {
      setHeroConfig(customHeroData);
      return;
    }
    const loadConfig = () => {
      try {
        const stored = getStoredHero();
        if (stored?.featuredAlumniHero) {
          setHeroConfig(stored.featuredAlumniHero);
        }
      } catch {}
    };
    loadConfig();

    fetch(withBasePath("/api/hero"))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.featuredAlumniHero) {
          setHeroConfig(data.featuredAlumniHero);
        }
      })
      .catch(() => {});

    window.addEventListener("alumnex_data_sync", loadConfig);
    window.addEventListener("storage", loadConfig);
    return () => {
      window.removeEventListener("alumnex_data_sync", loadConfig);
      window.removeEventListener("storage", loadConfig);
    };
  }, [customHeroData]);

  // Filter valid profiles with custom admin ordering support
  const validList = useMemo(() => {
    if (!alumniList || alumniList.length === 0) return [];
    if (heroConfig?.featuredAlumniIds && heroConfig.featuredAlumniIds.length > 0) {
      const map = new Map(alumniList.map((a) => [a.id, a]));
      const ordered: AlumniProfile[] = [];
      for (const id of heroConfig.featuredAlumniIds) {
        const found = map.get(id);
        if (found) {
          ordered.push(found);
          map.delete(id);
        }
      }
      for (const remaining of map.values()) {
        if (ordered.length >= 8) break;
        ordered.push(remaining);
      }
      return ordered.length > 0 ? ordered : alumniList.slice(0, 8);
    }
    return alumniList.slice(0, 8);
  }, [alumniList, heroConfig?.featuredAlumniIds]);
  const currentAlumni = validList[currentIndex] || validList[0];

  // When currentIndex === 0, prioritize the admin-configured Hero
  const isCustomActive = currentIndex === 0 && Boolean(heroConfig);

  const displayName = isCustomActive ? heroConfig.alumniName : currentAlumni?.name || "PPG Alumnus";
  const displayRole = isCustomActive ? heroConfig.alumniRole : currentAlumni?.currentRole || "Alumnus";
  const displayCompany = isCustomActive ? heroConfig.alumniCompany : currentAlumni?.company || "PPG Alumni Network";
  const displayBatch = isCustomActive ? heroConfig.alumniBatch : currentAlumni?.batchYear || "2023";
  const displayDescription = isCustomActive
    ? heroConfig.description
    : currentAlumni?.bio || (currentAlumni?.endorsement && currentAlumni.endorsement.quote) ||
      "Distinguished PPG alumnus leading breakthrough transformations, mentoring the next generation of engineers and research innovators.";
  const displayDegree = isCustomActive ? heroConfig.degree : currentAlumni?.degree || currentAlumni?.collegeShort || "B.E. Computer Science & Engineering";
  const displayLocation = isCustomActive ? heroConfig.location : currentAlumni?.location || "Coimbatore, Tamil Nadu";
  const displayRating = isCustomActive ? heroConfig.rating : `${(currentAlumni?.starRating || 7.0).toFixed(1)}/10.0 Rating`;
  const displayImage = isCustomActive ? (heroConfig.profileImage || currentAlumni?.avatarUrl || "") : currentAlumni?.avatarUrl || "";
  const displayHeadlinePrefix = isCustomActive ? heroConfig.headlinePrefix : "Get ready for";
  const displayHeadlineHighlight = isCustomActive ? heroConfig.headlineHighlight : "next Stage";
  const displayVerificationTitle = isCustomActive ? heroConfig.verificationTitle : "100% Verified";
  const displayVerificationSubtitle = isCustomActive ? heroConfig.verificationSubtitle : "PPG Alumni Directorate";
  const displayPrimaryLabel = isCustomActive ? heroConfig.primaryCtaLabel : "Explore Profile";
  const displayPrimaryHref = isCustomActive ? (heroConfig.primaryCtaHref || "/directory") : "/directory";
  const displaySecondaryLabel = isCustomActive ? heroConfig.secondaryCtaLabel : "Add Your Profile";
  const displaySecondaryHref = isCustomActive ? (heroConfig.secondaryCtaHref || "/directory/create") : "/directory/create";

  useEffect(() => {
    setImgError(false);
  }, [currentIndex, displayImage]);

  // Reset index when alumniList changes significantly
  useEffect(() => {
    setCurrentIndex(0);
  }, [selectedCollegeName]);

  const handleNext = () => {
    if (validList.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % validList.length);
  };

  const handlePrev = () => {
    if (validList.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + validList.length) % validList.length);
  };

  if (heroConfig?.isVisible === false) return null;
  if (!currentAlumni) return null;

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#FCFCFD] to-[#F8FAFC] border-b border-slate-200/80 pt-6 pb-12 sm:pt-10 sm:pb-16 lg:pb-20">
      {/* Subtle ambient lighting */}
      <div className="absolute top-10 right-10 w-96 h-96 bg-gradient-to-bl from-orange-100/40 via-rose-100/30 to-transparent blur-3xl pointer-events-none -z-10 rounded-full" />
      <div className="absolute bottom-0 left-10 w-96 h-96 bg-gradient-to-tr from-sky-100/40 via-amber-100/30 to-transparent blur-3xl pointer-events-none -z-10 rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          
          {/* LEFT COLUMN: Headline, Story & Action Buttons (Inspired by Reference Design) */}
          <div className="lg:col-span-7 flex flex-col items-start text-left z-10">
            
            {/* Playful Floating Yellow Accent Dot */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#FFAE00] shadow-sm shadow-amber-400/30 mb-3"
            />

            {/* Playful Squiggle Vector Above Headline */}
            <svg
              className="w-12 h-4 sm:w-14 sm:h-5 text-sky-400 mb-2"
              viewBox="0 0 54 18"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M2 9C8 3 14 3 20 9C26 15 32 15 38 9C44 3 50 3 52 9"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {/* Institutional Tag / Eyebrow */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FDF4F4] border border-[#F2D5D6] mb-3">
              <span className="w-2 h-2 rounded-full bg-[#892C30] animate-pulse" />
              <span className="text-[11px] sm:text-xs font-bold text-[#892C30] uppercase tracking-wider font-sans flex items-center gap-1">
                {(() => {
                  const text = isCustomActive
                    ? (heroConfig.badgeText || "PPG INSTITUTE OF TECHNOLOGY")
                    : (selectedCollegeName || currentAlumni?.collegeName || "PPG Group of Institutions");
                  const highlight = isCustomActive ? (heroConfig.badgeHighlight || "INSTITUTE") : "INSTITUTE";
                  if (highlight && text.toUpperCase().includes(highlight.toUpperCase())) {
                    const parts = text.split(new RegExp(`(${highlight})`, "gi"));
                    return parts.map((part, i) =>
                      part.toUpperCase() === highlight.toUpperCase() ? (
                        <span key={i} className="px-1.5 py-0.5 rounded bg-[#892C30] text-white font-black text-[10px] tracking-widest">
                          {part}
                        </span>
                      ) : (
                        <span key={i}>{part}</span>
                      )
                    );
                  }
                  return text;
                })()}
              </span>
            </div>

            {/* Main Headline (Matching the Reference Composition "Get ready for next Stage") */}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#0F172A] leading-[1.08] max-w-xl">
              {displayHeadlinePrefix}{" "}
              <span className="bg-gradient-to-r from-[#892C30] via-[#C93B32] to-[#F15E2F] bg-clip-text text-transparent">
                {displayHeadlineHighlight}
              </span>
            </h1>

            {/* Alumnus Identity & Summary */}
            <AnimatePresence mode="wait">
              <motion.div
                key={isCustomActive ? "custom-featured" : currentAlumni?.id || "fallback"}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="mt-4 sm:mt-5 max-w-xl"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold text-slate-800">
                  <span className="text-[#892C30] text-sm sm:text-base font-extrabold">
                    {displayName}
                  </span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-600 font-medium">
                    {displayRole} at <strong className="text-slate-900 font-semibold">{displayCompany}</strong>
                  </span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-500 font-medium">
                    {displayBatch}
                  </span>
                </div>

                <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                  {displayDescription}
                </p>

                {/* College & Location micro-badges */}
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1 font-semibold text-slate-700">
                    <GraduationCap className="w-3.5 h-3.5 text-[#892C30]" />
                    {displayDegree}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {displayLocation}
                  </span>
                  <span className="flex items-center gap-1 font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    {displayRating}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Two Action Buttons (Exact Pair from Reference Image) */}
            <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
              {displayPrimaryHref.startsWith("/") || displayPrimaryHref.startsWith("#") ? (
                <Link
                  href={displayPrimaryHref}
                  className="px-7 sm:px-8 py-3.5 rounded-full text-white font-bold text-xs sm:text-sm bg-gradient-to-r from-[#892C30] via-[#C93B32] to-[#F15E2F] hover:from-[#6E1E22] hover:to-[#E04D1F] shadow-lg shadow-orange-500/20 hover:shadow-orange-500/30 active:scale-98 transition-all duration-300 flex items-center gap-2 cursor-pointer"
                >
                  <span>{displayPrimaryLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => currentAlumni && onSelectAlumni?.(currentAlumni)}
                  className="px-7 sm:px-8 py-3.5 rounded-full text-white font-bold text-xs sm:text-sm bg-gradient-to-r from-[#892C30] via-[#C93B32] to-[#F15E2F] hover:from-[#6E1E22] hover:to-[#E04D1F] shadow-lg shadow-orange-500/20 hover:shadow-orange-500/30 active:scale-98 transition-all duration-300 flex items-center gap-2 cursor-pointer"
                >
                  <span>{displayPrimaryLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <Link
                href={displaySecondaryHref}
                className="px-6 sm:px-7 py-3.5 rounded-full font-bold text-xs sm:text-sm bg-white hover:bg-slate-50 border border-slate-300/90 hover:border-slate-400 text-slate-700 shadow-2xs hover:shadow-xs active:scale-98 transition-all duration-300 flex items-center gap-2 cursor-pointer"
              >
                <UserPlus className="w-4 h-4 text-[#892C30]" />
                <span>{displaySecondaryLabel}</span>
              </Link>
            </div>

            {/* Quick Alumni Switcher Carousel (Thumbnail Bar) */}
            {validList.length > 1 && (
              <div className="mt-8 pt-5 border-t border-slate-200/80 w-full max-w-xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none">
                  {validList.map((alumnus, idx) => {
                    const isActive = idx === currentIndex;
                    return (
                      <button
                        key={alumnus.id}
                        type="button"
                        onClick={() => setCurrentIndex(idx)}
                        className={`relative w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden shrink-0 transition-all cursor-pointer ${
                          isActive
                            ? "ring-2 ring-[#892C30] ring-offset-2 scale-110 shadow-md"
                            : "opacity-60 hover:opacity-100 hover:scale-105"
                        }`}
                        title={`${alumnus.name} (${alumnus.currentRole})`}
                      >
                        {alumnus.avatarUrl ? (
                          <Image
                            src={withBasePath(alumnus.avatarUrl)}
                            alt={alumnus.name}
                            fill
                            sizes="44px"
                            className="object-cover"
                            unoptimized={alumnus.avatarUrl.startsWith("data:") || alumnus.avatarUrl.startsWith("blob:") || !alumnus.avatarUrl.includes("unsplash.com")}
                          />
                        ) : (
                          <div className="w-full h-full bg-[#FDF4F4] text-[#892C30] font-bold text-xs flex items-center justify-center font-sans">
                            {alumnus.fallbackInitials}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous featured profile"
                    className="p-2 rounded-full bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors shadow-2xs cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next featured profile"
                    className="p-2 rounded-full bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors shadow-2xs cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* RIGHT COLUMN: Circular Portrait with Orbital Gradient Rings, Floating Shield & Accents (Exact Reference Image Layout) */}
          <div className="lg:col-span-5 flex justify-center items-center relative mt-4 lg:mt-0">
            <div className="relative w-72 h-72 sm:w-88 sm:h-88 md:w-96 md:h-96 lg:w-[410px] lg:h-[410px] flex items-center justify-center">
              
              {/* Radial Backdrop Glow */}
              <div className="absolute inset-0 bg-gradient-to-tr from-amber-200/40 via-rose-200/30 to-sky-200/30 blur-2xl rounded-full pointer-events-none -z-10" />

              {/* Outer Dashed Orbital Ring */}
              <div className="absolute inset-0 rounded-full border border-dashed border-[#F15E2F]/40 animate-[spin_50s_linear_infinite]" />

              {/* Middle Concentric Stroke Ring */}
              <div className="absolute inset-3 sm:inset-4 rounded-full border border-rose-300/60" />

              {/* Inner Concentric Stroke Ring */}
              <div className="absolute inset-6 sm:inset-8 rounded-full border border-orange-200/80" />

              {/* Floating Shield Badge (Top Left of Circle, Matching Reference Image) */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8, x: -10 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="absolute -top-2 left-2 sm:-top-3 sm:left-4 z-20 backdrop-blur-md bg-white/95 border border-white/90 shadow-xl rounded-2xl p-2.5 sm:p-3 flex items-center gap-2.5"
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#892C30] to-[#F15E2F] flex items-center justify-center text-white shadow-sm shrink-0">
                  <ShieldCheck className="w-5 h-5 text-white" />
                </div>
                <div className="pr-1">
                  <div className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-slate-900 font-sans">
                    {displayVerificationTitle}
                  </div>
                  <div className="text-[9px] sm:text-[10px] font-semibold text-[#892C30]">
                    {displayVerificationSubtitle}
                  </div>
                </div>
              </motion.div>

              {/* Floating Cyan/Blue Circle Dot (Bottom Left, Matching Reference Image) */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.4, delay: 0.3 }}
                className="absolute -bottom-2 left-6 sm:-bottom-3 sm:left-8 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#0284C7] shadow-lg shadow-sky-500/30"
              />

              {/* Bottom Playful Squiggle Vector */}
              <div className="absolute -bottom-7 left-18 sm:-bottom-8 sm:left-24 z-10 pointer-events-none">
                <svg
                  className="w-12 h-5 text-sky-400"
                  viewBox="0 0 54 18"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M2 9C8 3 14 3 20 9C26 15 32 15 38 9C44 3 50 3 52 9"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* Central Circular Framed Portrait with Vibrant Gradient Ring */}
              <div className="relative w-56 h-56 sm:w-68 sm:h-68 md:w-76 md:h-76 lg:w-[320px] lg:h-[320px] rounded-full p-2 bg-gradient-to-tr from-[#892C30] via-[#C93B32] to-[#F15E2F] shadow-2xl">
                <div className="w-full h-full rounded-full overflow-hidden relative bg-gradient-to-b from-slate-100 to-slate-200">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={isCustomActive ? "custom-portrait" : currentAlumni?.id || "fallback-img"}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3 }}
                      className="w-full h-full relative"
                    >
                      {!imgError && Boolean(displayImage) ? (
                        <Image
                          src={withBasePath(displayImage)}
                          alt={displayName}
                          fill
                          sizes="(max-width: 640px) 240px, (max-width: 1024px) 300px, 340px"
                          priority
                          unoptimized
                          className="object-cover object-top hover:scale-105 transition-transform duration-500"
                          onError={() => setImgError(true)}
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-tr from-[#892C30] to-[#F15E2F] text-white flex flex-col items-center justify-center font-bold text-4xl sm:text-5xl font-display">
                          <span>{displayName ? displayName.slice(0, 2).toUpperCase() : "AL"}</span>
                          <span className="text-xs font-sans font-medium opacity-80 mt-1">PPG Alumnus</span>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

