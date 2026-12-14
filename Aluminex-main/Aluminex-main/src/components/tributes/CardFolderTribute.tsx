"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Quote,
  GraduationCap,
  Share2,
  ArrowUpRight,
  Sparkles
} from "lucide-react";
import { StaffTributePost } from "@/types/alumnex";
import { fireCardBurst } from "@/lib/confetti";
import { toggleCelebrateTribute } from "@/services/alumnexService";
import { SocialSharePopover } from "@/components/common/SocialSharePopover";
import { withBasePath } from "@/lib/basePath";

interface CardFolderTributeProps {
  tribute: StaffTributePost;
  index?: number;
  onSelect?: (tribute: StaffTributePost) => void;
  onTributeUpdated?: (updated: StaffTributePost) => void;
  className?: string;
}

export const CardFolderTribute: React.FC<CardFolderTributeProps> = ({
  tribute,
  index = 0,
  onSelect,
  onTributeUpdated,
  className = "",
}) => {
  const [celebrated, setCelebrated] = useState(tribute.userCelebrated ?? false);
  const [count, setCount] = useState(tribute.celebrationCount || 0);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [showHeartBurst, setShowHeartBurst] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Sync state if props change from outside (e.g. modal update)
  useEffect(() => {
    setCelebrated(tribute.userCelebrated ?? false);
    setCount(tribute.celebrationCount || 0);
  }, [tribute.celebrationCount, tribute.userCelebrated]);

  const handleCelebrate = async (e: React.MouseEvent) => {
    e.stopPropagation();

    const nextCelebrated = !celebrated;
    const nextCount = nextCelebrated ? count + 1 : Math.max(0, count - 1);
    setCelebrated(nextCelebrated);
    setCount(nextCount);

    // ONLY show heart burst popup and fire confetti burst when LIKING!
    // When UNLIKING / DISLIKING: strictly NO popup and NO confetti burst!
    if (nextCelebrated) {
      const rect = e.currentTarget.getBoundingClientRect();
      const xRatio = (rect.left + rect.width / 2) / window.innerWidth;
      const yRatio = (rect.top + rect.height / 2) / window.innerHeight;
      fireCardBurst(xRatio, yRatio);

      setShowHeartBurst(true);
      setTimeout(() => setShowHeartBurst(false), 900);
    }

    try {
      const res = await toggleCelebrateTribute(tribute.id, celebrated);
      if (onTributeUpdated) {
        onTributeUpdated({
          ...tribute,
          celebrationCount: res.count,
          userCelebrated: res.celebrated,
        });
      }
    } catch {
      setCelebrated(celebrated);
      setCount(count);
    }
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsShareOpen(!isShareOpen);
  };

  const handleCardClick = () => {
    if (onSelect) {
      onSelect(tribute);
    }
  };

  // Throwback Photo URL with safe fallback
  const fallbackImages = [
    "/images/hero-campus.jpg",
    "/images/ppg-tech-entrance.jpg",
    "/images/hero-grad-hall.jpg",
    "/images/ppg-tech-campus.jpg",
  ];
  const photoUrl = tribute.throwbackPhotoUrl || fallbackImages[index % fallbackImages.length];

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.45, delay: index * 0.08 }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleCardClick}
        className={`group relative w-full h-[520px] rounded-[30px] overflow-hidden cursor-pointer border-[8px] sm:border-[10px] border-[#0E0E14] dark:border-slate-800 shadow-2xl transition-all duration-300 select-none flex flex-col justify-between bg-[#14141E] ${className}`}
      >
        {/* =========================================================================
            1. FOLDER BACKGROUND & TUCKED THROWBACK ARCHIVAL PHOTO (BG)
           ========================================================================= */}
        <div className="absolute inset-0 bg-radial from-slate-800/40 via-slate-900 to-[#0A0A0E] z-0 overflow-hidden pointer-events-none">
          {/* Subtle grid lines reminiscent of academic drafting sheets */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

          {/* The Tucked Photograph that Pops Up on Hover (Reverse-Engineered Framer Interaction) */}
          <motion.div
            animate={{
              y: isHovered ? -35 : 10,
              rotate: isHovered ? -7 : 0,
              scale: isHovered ? 1.04 : 0.96,
            }}
            transition={{
              type: "spring",
              stiffness: 340,
              damping: 22,
            }}
            className="absolute top-7 left-1/2 -translate-x-1/2 w-[84%] max-w-[280px] bg-white p-2 pb-5 rounded-2xl shadow-2xl border border-white/80 pointer-events-none"
          >
            {/* Inner Photo */}
            <div className="relative w-full h-[155px] rounded-xl overflow-hidden bg-slate-950">
              <Image
                src={withBasePath(photoUrl)}
                alt={`${tribute.professorName} throwback`}
                fill
                unoptimized
                sizes="280px"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
              <span className="absolute bottom-2 left-2 text-[9px] font-mono font-bold text-white bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded border border-white/20">
                Throwback Archive
              </span>
            </div>
            {/* Polaroid Handwritten/Typewriter Caption */}
            <div className="mt-2 text-center">
              <span className="text-[10px] font-mono text-slate-600 uppercase tracking-wider block font-bold truncate">
                {tribute.professorName} • {tribute.collegeName || "PPGIT"}
              </span>
            </div>
          </motion.div>
        </div>

        {/* Top Header Badge on Back Wall */}
        <div className="relative z-1 p-5 flex items-center justify-between text-white pointer-events-none">
          <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-slate-400">
            ARCHIVAL DOSSIER #{String(index + 1).padStart(2, "0")}
          </span>
          <span className="text-[11px] font-mono text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
            {tribute.date}
          </span>
        </div>

        {/* =========================================================================
            2. FOREGROUND FOLDER SLEEVE / POCKET (FG with SVG Tab + Folder Pocket)
           ========================================================================= */}
        <div className="relative z-10 w-full mt-auto flex flex-col">
          {/* Authentic Folder Tab (Framer Clone Shape) */}
          <div className="relative w-[150px] h-[32px] -mb-[1px]">
            <svg
              className="w-[150px] h-[32px] text-[#0E0E14] dark:text-slate-900 fill-current"
              viewBox="0 0 150 32"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M20 0C8.954 0 0 8.954 0 20v12h150v-2h-25.95a20 20 0 0 1-13.324-5.085L88.528 5.085A20 20 0 0 0 75.203 0Z" />
            </svg>
            {/* Text inside Folder Tab */}
            <span className="absolute left-4 top-2 text-[10px] font-mono font-bold tracking-widest uppercase text-amber-400 truncate max-w-[100px]">
              TRIBUTE #{index + 1}
            </span>
          </div>

          {/* Foreground Pocket Body */}
          <div className="w-full bg-[#0E0E14] dark:bg-slate-900 text-white rounded-tr-[24px] p-5 sm:p-6 flex flex-col justify-between shadow-2xl border-t border-white/10 min-h-[305px]">
            <div>
              {/* College & Department Chips */}
              <div className="flex items-center justify-between gap-2 mb-2 min-w-0">
                <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider bg-white/10 text-emerald-300 border border-emerald-400/20 truncate">
                  {tribute.collegeName || "PPGIT"}
                </span>
                <span className="text-[10px] font-mono text-slate-400 truncate">
                  {tribute.department.split("&")[0]}
                </span>
              </div>

              {/* Professor Name & Title */}
              <h3 className="text-lg sm:text-xl font-bold font-sans text-white group-hover:text-amber-300 transition-colors leading-tight line-clamp-1">
                {tribute.professorName}
              </h3>
              <p className="text-xs font-semibold text-rose-300/90 leading-tight truncate mt-0.5">
                {tribute.professorTitle}
              </p>

              {/* Tribute Story Quote Box (Click to read full story) */}
              <div className="mt-3 relative bg-white/[0.05] hover:bg-white/[0.08] transition-colors rounded-xl p-3 border border-white/10">
                <Quote className="w-3.5 h-3.5 text-amber-400/80 mb-1" />
                <p className="text-xs text-slate-200 leading-relaxed italic line-clamp-3">
                  &ldquo;{tribute.tributeStory}&rdquo;
                </p>
                <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-mono text-amber-400/90 group-hover:text-amber-300 font-semibold">
                  Read full archival story <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>

              {/* Tags Strip */}
              <div className="mt-2.5 flex flex-wrap gap-1">
                {tribute.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="text-[9px] font-mono text-slate-400 bg-white/[0.04] px-1.5 py-0.5 rounded border border-white/5"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Author Strip & Reaction Actions */}
            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-3 min-w-0">
              {/* Author Credit */}
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#892C30] to-[#F15E2F] text-white flex items-center justify-center font-bold text-xs shrink-0 ring-1 ring-white/20">
                  {tribute.authorInitials || tribute.authorName.charAt(0)}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">
                    {tribute.authorName}
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono truncate">
                    {tribute.authorBatch} • {tribute.authorCompany}
                  </p>
                </div>
              </div>

              {/* Respect & Share Buttons */}
              <div className="flex items-center gap-1.5 shrink-0 relative">
                {/* Social Share Button */}
                <button
                  type="button"
                  onClick={handleShare}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    isShareOpen
                      ? "text-amber-300 bg-white/15"
                      : "text-slate-400 hover:text-white hover:bg-white/10"
                  }`}
                  title="Share tribute story"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>

                {/* Heart Reaction Burst: strictly only triggered when liking */}
                <AnimatePresence>
                  {showHeartBurst && (
                    <motion.div
                      initial={{ opacity: 1, y: 0, scale: 0.8 }}
                      animate={{ opacity: 0, y: -40, scale: 1.4 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.7, ease: "easeOut" }}
                      className="absolute -top-6 right-8 text-xs font-bold text-rose-400 flex items-center gap-1 pointer-events-none z-30"
                    >
                      <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                      <span className="font-mono">+1</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Respect (Like/Dislike) Button */}
                <button
                  type="button"
                  onClick={handleCelebrate}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    celebrated
                      ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                      : "bg-white/10 text-white hover:bg-rose-500/20 hover:text-rose-300 border border-white/15"
                  }`}
                  title={celebrated ? "Remove Respect" : "Honor this faculty tribute"}
                >
                  <Heart
                    className={`w-3.5 h-3.5 transition-transform ${
                      celebrated ? "fill-rose-400 text-rose-400 scale-110" : "text-slate-400"
                    }`}
                  />
                  <span className="font-mono text-[11px]">{count}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Global Portal Share Popover (Completely immune to parent overflow-hidden) */}
      <SocialSharePopover
        title={`Faculty Tribute: ${tribute.professorName} (${tribute.department})`}
        summary={`"${tribute.tributeStory.substring(0, 100)}..." — Shared by ${tribute.authorName}`}
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        align="right"
      />
    </>
  );
};
