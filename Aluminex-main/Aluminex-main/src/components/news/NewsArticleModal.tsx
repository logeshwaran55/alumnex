"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, Clock, Eye, Share2, Sparkles, Building2, User } from "lucide-react";
import { NewsItem } from "@/lib/adminDataStore";
import { withBasePath } from "@/lib/basePath";
import { SocialSharePopover } from "@/components/common/SocialSharePopover";

interface NewsArticleModalProps {
  news: NewsItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export const NewsArticleModal: React.FC<NewsArticleModalProps> = ({
  news,
  isOpen,
  onClose,
}) => {
  const [isShareOpen, setIsShareOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !news) return null;

  const currentUrl = typeof window !== "undefined" ? window.location.href : "https://ppg.edu.in";

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden z-10 my-auto max-h-[90vh] flex flex-col"
        >
          {/* Hero Banner Image */}
          <div className="relative h-60 sm:h-72 w-full shrink-0 bg-slate-900">
            <Image
              src={withBasePath(news.imageUrl || "/images/ppg-tech-campus.jpg")}
              alt={news.title}
              fill
              priority
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

            {/* Category Pill Tag */}
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-[#14213D] text-white shadow-md">
                {news.category}
              </span>
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center transition-all cursor-pointer backdrop-blur-xs border border-white/20"
              aria-label="Close story"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Bottom Header Info */}
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 font-medium mb-1.5">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  {news.date}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-emerald-400" />
                  {news.author || "PPG Press Office"}
                </span>
                {news.readTime && (
                  <>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-sky-400" />
                      {news.readTime}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Body Content */}
          <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1 text-slate-800 dark:text-slate-200">
            <div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight font-display mb-3">
                {news.title}
              </h2>
              <p className="text-sm sm:text-base font-medium text-slate-600 dark:text-slate-300 leading-relaxed border-l-3 border-[#14213D] pl-3 py-1 bg-slate-50 dark:bg-slate-800/40 rounded-r-xl">
                {news.summary}
              </p>
            </div>

            {/* Full Story Content */}
            <div className="prose dark:prose-invert max-w-none text-sm sm:text-base leading-relaxed space-y-4 text-slate-700 dark:text-slate-300">
              <p>
                <strong>COIMBATORE, NH-209 SARAVANAMPATTI</strong> — In a significant milestone for engineering education in western Tamil Nadu, PPG Institute of Technology (PPGIT) has advanced its institutional footprint with direct industry-aligned initiatives bridging alumni leadership and current campus developments.
              </p>
              <p>
                The executive council, headed by alumni leadership across leading technology organizations in Bangalore, Chennai, and Silicon Valley, emphasized the role of continuous collaboration between academia and enterprise. Modern curricula upgrades, sponsored lab infrastructure, and high-performance compute clusters continue to empower undergraduates with real-world research capabilities.
              </p>
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-amber-900 dark:text-amber-200 font-medium m-0">
                  Institutional verification: All dispatches are archived under the official PPGIT Academic Directorate & Alumni Relations Bureau. Verified alumni can contribute directly to campus programs.
                </p>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Building2 className="w-4 h-4 text-[#14213D]" />
                <span>PPGIT Institutional Press Bureau • Saravanampatti Campus</span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsShareOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share Dispatch</span>
                </button>
                <button
                  onClick={onClose}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-[#14213D] hover:bg-[#3157A4] text-white transition-colors cursor-pointer shadow-xs"
                >
                  Done Reading
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Share Popover */}
        <SocialSharePopover
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
          title={news.title}
          summary={news.summary}
          url={currentUrl}
        />
      </div>
    </AnimatePresence>
  );
};

