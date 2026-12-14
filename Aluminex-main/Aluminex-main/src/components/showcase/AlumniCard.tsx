"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import {
  Award,
  Building2,
  MapPin,
  CheckCircle2,
  Quote,
  ChevronRight,
  GraduationCap,
  Mail,
  MoreHorizontal
} from "lucide-react";
import { AlumniProfile } from "@/types/alumnex";
import { StarRatingBar } from "@/components/showcase/StarRatingBar";
import { fireCardBurst } from "@/lib/confetti";
import {
  deduplicateParticipations,
  calculateAlumniStarRating,
  shouldShowPopAnimation,
  shouldQualifyForHomepage,
} from "@/lib/alumniStorage";
import { withBasePath } from "@/lib/basePath";


const CARD_THEMES = [
  {
    hero: "from-[#892C30] via-[#b9565a] to-[#e8c987]",
    overlay: "from-[#892C30]/55 via-transparent to-transparent",
    tint: "from-white via-white to-[#fbeaea] dark:from-slate-900 dark:to-slate-900",
    tagline: "Alumnus",
    sub: "Ideas · People · Impact",
    swoosh: true,
    role: "text-[#892C30] dark:text-rose-300",
    quoteBorder: "border-[#892C30]",
    button: "bg-[#892C30] hover:bg-[#6E1E22]",
    ring: "border-[#F2D5D6] dark:border-slate-700",
  },
  {
    hero: "from-sky-300 via-indigo-300 to-blue-100",
    overlay: "from-indigo-500/40 via-transparent to-white/20",
    tint: "from-white via-white to-[#e6eeff] dark:from-slate-900 dark:to-slate-900",
    tagline: "Building a Better Tomorrow",
    sub: "",
    swoosh: false,
    role: "text-[#1e3a8a] dark:text-sky-300",
    quoteBorder: "border-blue-500",
    button: "bg-[#0f1f4d] hover:bg-[#0a1535]",
    ring: "border-blue-200 dark:border-slate-700",
  },
  {
    hero: "from-emerald-300 via-teal-200 to-lime-100",
    overlay: "from-emerald-700/40 via-transparent to-lime-100/20",
    tint: "from-white via-white to-[#e7f6ec] dark:from-slate-900 dark:to-slate-900",
    tagline: "Learning Sharing Growing",
    sub: "",
    swoosh: false,
    role: "text-emerald-800 dark:text-emerald-300",
    quoteBorder: "border-emerald-500",
    button: "bg-emerald-900 hover:bg-emerald-950",
    ring: "border-emerald-200 dark:border-slate-700",
  },
];
const getNameFontSizeClass = (name: string): string => {
  if (!name) return "text-lg sm:text-xl";
  const trimmed = name.trim();
  const len = trimmed.length;
  const longestWord = Math.max(...trimmed.split(/\s+/).map((w) => w.length), 0);

  if (len > 24 || longestWord >= 16) {
    return "text-[15px] sm:text-base";
  }
  if (len > 16 || longestWord >= 13) {
    return "text-base sm:text-lg";
  }
  return "text-lg sm:text-xl";
};

interface AlumniCardProps {
  alumni: AlumniProfile;
  priority?: boolean;
  onSelect: (alumni: AlumniProfile) => void;
}

export const AlumniCard: React.FC<AlumniCardProps> = ({ alumni, priority = false, onSelect }) => {
  const prefersReducedMotion = useReducedMotion();
  const [imageError, setImageError] = useState(false);
  const uniqueEvents = deduplicateParticipations(alumni.participatedEvents);
  
  // Star rating directly sourced from verified record
  const effectiveRating = typeof alumni.starRating === "number" && !isNaN(alumni.starRating)
    ? alumni.starRating
    : calculateAlumniStarRating(uniqueEvents);
  
  const eventCount = uniqueEvents.length > 0 ? uniqueEvents.length : Math.round(effectiveRating / 0.5);

  // POP animation strictly triggers ONLY until alumni reaches 7.0 stars (disabled at >= 7.0 stars)
  const canPop = shouldShowPopAnimation(effectiveRating);

  useEffect(() => {
    setImageError(false);
  }, [alumni.avatarUrl]);

  const handleClick = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xRatio = (rect.left + rect.width / 2) / window.innerWidth;
    const yRatio = (rect.top + rect.height / 2) / window.innerHeight;
    
    // Only fire pop burst if alumni has not yet reached 7 stars
    if (canPop) {
      fireCardBurst(xRatio, yRatio);
    }
    onSelect(alumni);
  };

  const theme = CARD_THEMES[
    Array.from(alumni.id).reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % CARD_THEMES.length
  ];

  return (
    <div
      onClick={handleClick}
      className={`group relative overflow-hidden bg-gradient-to-b ${theme.tint} rounded-[28px] border border-slate-200/70 dark:border-slate-800 shadow-[0_10px_40px_-12px_rgba(15,23,42,0.25)] hover:shadow-[0_20px_50px_-12px_rgba(15,23,42,0.35)] hover:-translate-y-1.5 active:scale-[0.99] transition-all duration-200 ease-out flex flex-col h-full cursor-pointer`}
    >
      {/* Curved hero with large portrait */}
      <div className={`relative overflow-hidden shrink-0 h-56 sm:h-64 bg-gradient-to-br ${theme.hero}`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.45),transparent_55%)]" />

        {!imageError && Boolean(alumni.avatarUrl) ? (
          <Image
            src={withBasePath(alumni.avatarUrl)}
            alt={alumni.name}
            fill
            priority={priority}
            unoptimized
            sizes="(max-width: 640px) 100vw, 420px"
            className="object-cover object-[50%_20%] group-hover:scale-105 transition-transform duration-700 ease-out"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className={`absolute inset-0 flex items-center justify-center font-black text-7xl font-sans ${theme.role}`}>
            {alumni.fallbackInitials}
          </div>
        )}

        <div className={`absolute inset-0 bg-gradient-to-tr ${theme.overlay} pointer-events-none`} />
        {/* Sheen sweep on hover */}
        <div className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/25 blur-md opacity-0 group-hover:opacity-100 group-hover:translate-x-[420%] transition-all duration-1000 ease-out pointer-events-none" />
        {/* Badges */}
        <div className="absolute top-3 inset-x-3 z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className={`inline-flex items-center justify-center px-2.5 h-7 rounded-lg font-black text-[11px] shrink-0 ${alumni.id.startsWith("custom-")
                  ? "bg-[#892C30] text-white"
                  : alumni.rank <= 3
                    ? "bg-amber-100 text-amber-900 border border-amber-300"
                    : "bg-white/90 text-[#892C30] border border-[#F2D5D6]"
                }`}
            >
              {alumni.id.startsWith("custom-") ? "NEW" : `#${alumni.rank}`}
            </span>
            <span className="px-2.5 h-7 rounded-full text-[10px] font-bold bg-white/95 text-slate-800 flex items-center gap-1 shrink-0 shadow-sm">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#892C30] shrink-0" />
              <span>
                {alumni.collegeShort
                  ? alumni.collegeShort.replace(/\s*\(.*?\)/, "").trim()
                  : "PPGIT"}{" "}
                Verified
              </span>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {effectiveRating >= 10.0 && (
              <span className="text-[10px] font-extrabold font-sans px-2 h-7 inline-flex items-center rounded-lg bg-amber-500 text-white">
                HOMEPAGE STAR
              </span>
            )}
            <span className="text-[11px] font-semibold font-sans text-slate-600 bg-white/90 px-2.5 h-7 inline-flex items-center rounded-lg shadow-sm">
              {String(alumni.batchYear || "2023").toLowerCase().startsWith("batch of")
                ? alumni.batchYear
                : `Batch of ${alumni.batchYear || "2023"}`}
            </span>
          </div>
        </div>

        {/* Smooth curved bottom edge */}
        <svg
          viewBox="0 0 400 48"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute bottom-0 inset-x-0 w-full h-10 sm:h-12 fill-white dark:fill-slate-900 pointer-events-none z-10"
        >
          <path d="M0 48 L0 26 C120 6 220 2 400 22 L400 48 Z" />
        </svg>
        {theme.swoosh && (
          <svg viewBox="0 0 400 48" preserveAspectRatio="none" aria-hidden="true" className="absolute bottom-0 inset-x-0 w-full h-10 sm:h-12 pointer-events-none z-10">
            <defs>
              <linearGradient id="gold-swoosh" x1="0" x2="1">
                <stop offset="0" stopColor="#f6e3a1" stopOpacity="0" />
                <stop offset="0.6" stopColor="#d4a640" />
                <stop offset="1" stopColor="#f6e3a1" />
              </linearGradient>
            </defs>
            <path d="M0 26 C120 6 220 2 400 22" fill="none" stroke="url(#gold-swoosh)" strokeWidth="2.5" />
          </svg>
        )}
      </div>

      <div className="relative z-10 px-4 sm:px-5 pb-5 pt-4 sm:pt-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Name & details: clearly placed below curved banner with strong dark contrast */}
          <div className="flex items-start justify-between gap-2 min-w-0">
            <h3
              className={`font-extrabold text-slate-950 dark:text-white tracking-tight leading-snug break-normal [overflow-wrap:break-word] min-w-0 flex-1 ${getNameFontSizeClass(alumni.name)}`}
              title={alumni.name}
            >
              {alumni.name}
            </h3>
          {alumni.linkedinUrl && (
            <a
              href={alumni.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              aria-label={`${alumni.name} on LinkedIn`}
              className="shrink-0 w-6 h-6 rounded-md bg-[#0A66C2] text-white text-[11px] font-black flex items-center justify-center mt-0.5 hover:bg-[#004182] transition-colors"
            >
              in
            </a>
          )}
        </div>
        <p className={`text-sm sm:text-base font-bold truncate capitalize mt-1.5 sm:mt-2 ${theme.role}`}>
          {alumni.currentRole}
        </p>

        <div className="space-y-1.5 pt-2.5">
          <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 truncate">
            <GraduationCap className={`w-4 h-4 shrink-0 ${theme.role}`} />
            <span className="truncate" title={alumni.collegeName || "PPG Institute of Technology"}>
              {alumni.collegeName || "PPG Institute of Technology"}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 truncate capitalize">
            <Building2 className="w-4 h-4 text-slate-500 shrink-0" />
            <span className="truncate">{alumni.company}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 truncate">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="truncate">{alumni.location}</span>
          </div>
        </div>

        {/* 10-Star Rating Bar */}
        <div className="mt-4 p-3 rounded-2xl bg-amber-50/60 dark:bg-slate-800/50 border border-amber-200/60 dark:border-slate-700">
          <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
            <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 text-xs">
              <Award className="w-4 h-4 text-amber-600" />
              Event Star Rating
            </span>
            <span className="text-[10px] font-bold font-sans px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-900">
              {eventCount} {eventCount === 1 ? "Event Attended" : "Events Attended"}
            </span>
          </div>
          <StarRatingBar rating={effectiveRating} size="sm" />
        </div>

        {/* Official College Management Endorsement Quote */}
        <div className={`mt-3 p-3 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border-l-[3px] ${theme.quoteBorder} text-xs`}>
          <div className="flex items-start gap-1.5">
            <Quote className={`w-4 h-4 shrink-0 mt-0.5 ${theme.role}`} />
            <p className="italic text-slate-700 dark:text-slate-300 line-clamp-2 leading-relaxed font-normal">
              &ldquo;{alumni.endorsement.quote}&rdquo;
            </p>
          </div>
          <p className={`text-[10px] font-bold text-right mt-1 font-sans ${theme.role}`}>
            — {alumni.endorsement.endorsedBy}, {alumni.endorsement.designation}
          </p>
        </div>

        <span className="inline-block mt-3 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
          {alumni.domain}
        </span>
        </div>

        {/* Actions pinned to bottom */}
        <div className="mt-4 pt-1 flex items-center gap-2">
          <button
            type="button"
            className={`flex-1 h-11 rounded-full text-white text-sm font-bold flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer ${theme.button}`}
          >
            <span>View Profile</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
          {alumni.email && (
            <a
              href={`mailto:${alumni.email}`}
              onClick={(e) => e.stopPropagation()}
              aria-label={`Email ${alumni.name}`}
              className={`w-11 h-11 rounded-full border bg-white/80 dark:bg-slate-800 flex items-center justify-center shrink-0 ${theme.role} ${theme.ring}`}
            >
              <Mail className="w-4 h-4" />
            </a>
          )}
          <button
            type="button"
            aria-label="View details"
            className={`w-11 h-11 rounded-full border bg-white/80 dark:bg-slate-800 flex items-center justify-center shrink-0 cursor-pointer ${theme.role} ${theme.ring}`}
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
