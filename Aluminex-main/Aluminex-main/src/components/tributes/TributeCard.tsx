"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Quote,
  GraduationCap,
  Share2,
  Check
} from "lucide-react";
import { StaffTributePost } from "@/types/alumnex";
import { fireCardBurst } from "@/lib/confetti";
import { toggleCelebrateTribute } from "@/services/alumnexService";
import { SocialSharePopover } from "@/components/common/SocialSharePopover";
import { withBasePath } from "@/lib/basePath";

interface TributeCardProps {
  tribute: StaffTributePost;
  onTributeUpdated?: (updated: StaffTributePost) => void;
}

export const TributeCard: React.FC<TributeCardProps> = ({
  tribute,
  onTributeUpdated,
}) => {
  const [celebrated, setCelebrated] = useState(tribute.userCelebrated ?? false);
  const [count, setCount] = useState(tribute.celebrationCount);
  const [isCopied, setIsCopied] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [showHeartBurst, setShowHeartBurst] = useState(false);

  const handleCelebrate = async (e: React.MouseEvent) => {
    e.stopPropagation();

    const nextCelebrated = !celebrated;
    const nextCount = nextCelebrated ? count + 1 : Math.max(0, count - 1);
    setCelebrated(nextCelebrated);
    setCount(nextCount);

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
      setCelebrated(!nextCelebrated);
      setCount(count);
    }
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(
        `Read this heartfelt tribute to ${tribute.professorName} on Alumnex: "${tribute.tributeStory.substring(0, 80)}..."`
      );
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: -15 }}
      transition={{ type: "spring", stiffness: 350, damping: 28 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="bg-white rounded-3xl p-6 border border-slate-200 hover:border-emerald-300 hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-300 flex flex-col justify-between group relative text-slate-900"
    >
      <div>
        
        {/* Professor Badge & College Pill */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="px-2.5 py-1 rounded-lg text-xs font-bold font-sans bg-emerald-50 text-[#3157A4] border border-[#CBD5E1] flex items-center gap-1.5">
            <GraduationCap className="w-3.5 h-3.5 text-[#14213D]" />
            {tribute.collegeName}
          </span>
          <span className="text-[11px] text-slate-400 font-medium font-tech">
            {tribute.date}
          </span>
        </div>

        {/* Professor Honored Info */}
        <div className="mt-2">
          <h3 className="text-lg sm:text-xl font-bold font-sans text-[#202938] group-hover:text-[#3157A4] transition-colors">
            {tribute.professorName}
          </h3>
          <p className="text-xs font-semibold text-amber-800 mt-0.5 font-sans">
            {tribute.professorTitle}
          </p>
          <p className="text-xs text-slate-500 mt-0.5 font-medium font-sans">
            {tribute.department}
          </p>
        </div>

        {/* Throwback Campus / Classroom Photo if available */}
        {tribute.throwbackPhotoUrl && !imgError && (
          <div className="relative mt-4 h-48 w-full rounded-2xl overflow-hidden border border-slate-200 shadow-xs">
            <Image
              src={withBasePath(tribute.throwbackPhotoUrl)}
              alt={`${tribute.professorName} throwback memory`}
              fill
              sizes="(max-width: 768px) 100vw, 400px"
              className="object-cover group-hover:scale-105 transition-transform duration-400 ease-out"
              onError={() => setImgError(true)}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
            <span className="absolute bottom-2.5 left-3 text-[10px] font-bold font-tech text-white tracking-wide bg-black/60 backdrop-blur-xs px-2.5 py-0.5 rounded border border-white/20">
              Throwback Campus Memory
            </span>
          </div>
        )}

        {/* Heartfelt Tribute Story */}
        <div className="mt-4 relative bg-slate-50 rounded-2xl p-4 border border-slate-100">
          <Quote className="w-5 h-5 text-amber-500/70 mb-1" />
          <p className="text-xs sm:text-sm text-[#334155] leading-relaxed italic font-normal">
            &ldquo;{tribute.tributeStory}&rdquo;
          </p>
        </div>

        {/* Tags */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tribute.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] font-medium font-tech text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Author Details & Interactive Reaction Bar */}
      <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative">
        
        {/* Author Bio */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#14213D] to-[#14213D] text-white flex items-center justify-center font-bold font-sans text-xs shrink-0 ring-1 ring-emerald-200">
            {tribute.authorInitials}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900 truncate">
              {tribute.authorName}
            </p>
            <p className="text-[11px] text-slate-500 truncate">
              {tribute.authorBatch} • {tribute.authorCompany}
            </p>
          </div>
        </div>

        {/* Reaction & Share Buttons */}
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto relative">
          <div className="relative">
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={(e) => {
                e.stopPropagation();
                setIsShareOpen(!isShareOpen);
              }}
              className={`p-2 rounded-xl transition-colors cursor-pointer ${
                isShareOpen
                  ? "text-[#14213D] bg-emerald-50 ring-2 ring-emerald-400/40"
                  : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              }`}
              title="Share tribute quote to WhatsApp, Instagram, X"
            >
              <Share2 className="w-4 h-4" />
            </motion.button>

            <SocialSharePopover
              title={`Heartfelt Faculty Tribute: ${tribute.professorName} (${tribute.department})`}
              summary={`"${tribute.tributeStory.substring(0, 100)}..." — Shared by ${tribute.authorName}`}
              isOpen={isShareOpen}
              onClose={() => setIsShareOpen(false)}
              align="right"
            />
          </div>

          {/* Floating Heart reaction burst */}
          <AnimatePresence>
            {showHeartBurst && (
              <motion.div
                initial={{ opacity: 1, y: 0, scale: 0.8 }}
                animate={{ opacity: 0, y: -45, scale: 1.4 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="absolute -top-6 right-8 text-sm font-extrabold text-[#D97706] flex items-center gap-1 pointer-events-none z-20"
              >
                <span>❤️</span>
                <span className="font-tech">+1</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Interactive Respect Button */}
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.92 }}
            onClick={handleCelebrate}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold font-sans flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs ${
              celebrated
                ? "bg-amber-100 text-amber-900 border border-amber-300 ring-2 ring-amber-200/50"
                : "bg-slate-100 text-slate-700 hover:text-[#3157A4] hover:bg-emerald-50 border border-slate-200"
            }`}
          >
            <motion.div
              animate={{ scale: celebrated ? [1, 1.35, 1] : 1 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  celebrated ? "fill-[#D97706] text-[#D97706]" : "text-slate-400"
                }`}
              />
            </motion.div>
            <span>{celebrated ? "Respected" : "Respect"}</span>
            <span
              className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${
                celebrated ? "bg-amber-200/70 text-amber-950" : "bg-white text-slate-600 border border-slate-200"
              }`}
            >
              {count}
            </span>
          </motion.button>
        </div>

      </div>
    </motion.div>
  );
};
