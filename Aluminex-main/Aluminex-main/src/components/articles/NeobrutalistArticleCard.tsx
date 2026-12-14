"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Clock, Award, Sparkles } from "lucide-react";
import { AlumniArticle } from "@/lib/adminDataStore";
import { withBasePath } from "@/lib/basePath";

interface NeobrutalistArticleCardProps {
  article: AlumniArticle;
  index?: number;
  onSelect?: (article: AlumniArticle) => void;
  className?: string;
}

// Neobrutalist Vibrant Palette mapping (matching the Framer card reference)
const getDomainTheme = (domain: string, index: number) => {
  const d = (domain || "").toLowerCase();
  if (d.includes("ai") || d.includes("deeptech") || d.includes("neural") || d.includes("machine")) {
    return { bg: "#FA82F8", label: "AI & DEEPTECH", border: "#000000" }; // Authentic Hot Pink from Framer reference
  }
  if (d.includes("cloud") || d.includes("infra") || d.includes("devops") || d.includes("distributed")) {
    return { bg: "#00F5D4", label: "CLOUD & INFRA", border: "#000000" }; // Electric Mint
  }
  if (d.includes("fintech") || d.includes("bank") || d.includes("crypto") || d.includes("web3")) {
    return { bg: "#FEE440", label: "FINTECH & SYSTEMS", border: "#000000" }; // Punchy Bold Yellow
  }
  if (d.includes("ev") || d.includes("powertrain") || d.includes("robot") || d.includes("hardware")) {
    return { bg: "#FF9F1C", label: "HARDWARE & EV", border: "#000000" }; // Vivid Tangerine
  }
  if (d.includes("bio") || d.includes("sensor") || d.includes("health")) {
    return { bg: "#54D5D9", label: "BIOSENSORS & MED", border: "#000000" }; // Electric Cyan
  }

  const fallbacks = [
    { bg: "#FA82F8", label: "WHITE PAPER", border: "#000000" },
    { bg: "#00F5D4", label: "RESEARCH REPORT", border: "#000000" },
    { bg: "#FEE440", label: "TECH CHRONICLE", border: "#000000" },
    { bg: "#B392F0", label: "TECHNICAL PAPER", border: "#000000" },
  ];
  return fallbacks[index % fallbacks.length];
};

export const NeobrutalistArticleCard: React.FC<NeobrutalistArticleCardProps> = ({
  article,
  index = 0,
  onSelect,
  className = "",
}) => {
  const theme = getDomainTheme(article.domain, index);

  const handleClick = () => {
    if (onSelect) {
      onSelect(article);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35, delay: index * 0.06 }}
      onClick={handleClick}
      className={`group relative w-full h-full flex flex-col justify-between bg-white dark:bg-slate-900 border-[3px] sm:border-[3.5px] border-black dark:border-black shadow-[6px_6px_0px_#000000] sm:shadow-[8px_8px_0px_#000000] hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[10px_10px_0px_#000000] sm:hover:shadow-[12px_12px_0px_#000000] transition-all duration-200 cursor-pointer select-none rounded-none text-left overflow-hidden ${className}`}
    >
      {/* =========================================================================
          1. NEOBRUTALIST TOP CATEGORY BANNER (Exact Framer Clone)
         ========================================================================= */}
      <div
        style={{ backgroundColor: theme.bg }}
        className="w-full px-5 py-3 border-b-[3px] sm:border-b-[3.5px] border-black flex items-center justify-between shrink-0"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono font-black text-xs sm:text-sm tracking-wider uppercase text-black truncate">
            {theme.label}
          </span>
        </div>

        <span className="text-[10px] sm:text-[11px] font-mono font-black tracking-widest uppercase bg-black text-white px-2 py-0.5 shrink-0">
          PPGIT TECH
        </span>
      </div>

      {/* =========================================================================
          2. CARD BODY & CONTENT
         ========================================================================= */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between bg-white dark:bg-slate-900">
        <div>
          {/* Published Date & Read Time */}
          <div className="flex items-center justify-between gap-2 mb-2 font-mono">
            <span className="text-xs sm:text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {article.publishedDate || "05/11/26"}
            </span>
            <div className="flex items-center gap-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
              <Clock className="w-3.5 h-3.5" />
              <span>{article.readTime || "5 min read"}</span>
            </div>
          </div>

          {/* Heavy Uppercase Headline (Exact Typography Match to Framer Card) */}
          <h2 className="font-sans font-black text-lg sm:text-xl md:text-2xl text-black dark:text-white leading-[1.25] tracking-tight uppercase line-clamp-3 group-hover:text-[#892C30] dark:group-hover:text-rose-400 transition-colors">
            {article.title}
          </h2>

          {/* Body Description / Abstract */}
          <p className="mt-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed line-clamp-3 font-medium">
            {article.abstract}
          </p>

          {/* Tags Strip: Mini Neobrutalist Badges */}
          {article.tags && article.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {article.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase bg-slate-100 dark:bg-slate-800 text-black dark:text-slate-200 border-[1.5px] border-black shadow-[2px_2px_0px_#000000]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* =========================================================================
            3. FOOTER: AUTHOR RECOGNITION & LEARN MORE CTA
           ========================================================================= */}
        <div className="mt-6 pt-4 border-t-[2.5px] border-black dark:border-black flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Author Badge */}
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="relative w-8 h-8 rounded-full overflow-hidden border-2 border-black bg-slate-200 shrink-0 shadow-[2px_2px_0px_#000000]">
              <Image
                src={withBasePath(article.authorAvatar || "/images/hero-campus.jpg")}
                alt={article.authorName}
                fill
                unoptimized
                sizes="32px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black text-black dark:text-white truncate">
                {article.authorName}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono truncate">
                {article.authorRole || article.authorBatch}
              </p>
            </div>
          </div>

          {/* Learn More Action Button with Thick Arrow */}
          <div className="flex items-center gap-1 text-sm font-black text-black dark:text-white group-hover:text-[#892C30] dark:group-hover:text-rose-400 shrink-0">
            <span className="uppercase tracking-wide">Learn more</span>
            <ArrowRight className="w-4 h-4 stroke-[3] group-hover:translate-x-1.5 transition-transform duration-200" />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

