"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  BookOpen,
  Calendar,
  Clock,
  Share2,
  Check,
  Award,
  Quote
} from "lucide-react";
import { AlumniArticle } from "@/lib/adminDataStore";
import { SocialSharePopover } from "@/components/common/SocialSharePopover";
import { withBasePath } from "@/lib/basePath";

interface ArticleReaderModalProps {
  article: AlumniArticle | null;
  onClose: () => void;
}

export const ArticleReaderModal: React.FC<ArticleReaderModalProps> = ({
  article,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);

  // Close on ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (article) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [article, onClose]);

  if (!article) return null;

  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(`${article.title} - ${shareUrl}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Render markdown-like content into structured React nodes
  const renderArticleBody = () => {
    const contentText = article.content || `${article.abstract}\n\n### Comprehensive Study & Methodology\nDetailed technical analysis conducted across production deployments with empirical validation matrices. Continuous research telemetry demonstrates sustained architectural efficiency gains under enterprise stress testing.`;

    const blocks = contentText.split("\n\n");

    return blocks.map((block, idx) => {
      const trimmed = block.trim();
      if (!trimmed) return null;

      // Heading 3 (###)
      if (trimmed.startsWith("###")) {
        const title = trimmed.replace(/^###\s*/, "");
        return (
          <div key={idx} className="mt-8 mb-4 pt-4 border-t border-slate-100 first:mt-0 first:pt-0 first:border-0">
            <h3 className="font-display text-xl font-extrabold text-[#0F172A] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#892C30]" />
              {title}
            </h3>
          </div>
        );
      }

      // Heading 2 or 1
      if (trimmed.startsWith("##")) {
        const title = trimmed.replace(/^##\s*/, "");
        return (
          <h2 key={idx} className="font-display text-2xl font-bold text-slate-900 mt-8 mb-4">
            {title}
          </h2>
        );
      }

      // Bullet list (* or -)
      if (trimmed.split("\n").some((l) => l.trim().startsWith("* ") || l.trim().startsWith("- "))) {
        const items = trimmed.split("\n").filter((l) => l.trim().startsWith("* ") || l.trim().startsWith("- "));
        return (
          <ul key={idx} className="my-4 space-y-2.5 pl-1">
            {items.map((it, i) => {
              const raw = it.replace(/^[\*\-]\s*/, "");
              // Parse bold text if present
              const parts = raw.split(/(\*\*.*?\*\*)/g);
              return (
                <li key={i} className="flex items-start gap-2.5 text-sm sm:text-base text-slate-700 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-2 shrink-0" />
                  <span>
                    {parts.map((p, pIdx) => {
                      if (p.startsWith("**") && p.endsWith("**")) {
                        return (
                          <strong key={pIdx} className="font-bold text-slate-900">
                            {p.slice(2, -2)}
                          </strong>
                        );
                      }
                      return p;
                    })}
                  </span>
                </li>
              );
            })}
          </ul>
        );
      }

      // Numbered list
      if (/^\d+\.\s/.test(trimmed)) {
        const items = trimmed.split("\n").filter((l) => /^\d+\.\s/.test(l.trim()));
        return (
          <ol key={idx} className="my-4 space-y-2.5 pl-1">
            {items.map((it, i) => {
              const match = it.match(/^(\d+)\.\s+(.*)/);
              const num = match ? match[1] : i + 1;
              const text = match ? match[2] : it;
              return (
                <li key={i} className="flex items-start gap-3 text-sm sm:text-base text-slate-700 leading-relaxed">
                  <span className="w-5 h-5 rounded-full bg-[#FDF4F4] text-[#892C30] text-xs font-bold font-tech flex items-center justify-center shrink-0 mt-0.5">
                    {num}
                  </span>
                  <span>{text}</span>
                </li>
              );
            })}
          </ol>
        );
      }

      // Standard paragraph
      return (
        <p key={idx} className="text-sm sm:text-base text-slate-700 leading-relaxed my-3 font-sans">
          {trimmed}
        </p>
      );
    });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/75 backdrop-blur-md"
        />

        {/* Modal Outer Wrapper */}
        <div className="min-h-full flex items-center justify-center p-3 sm:p-6 text-center">
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 15 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl sm:max-w-4xl my-6 mx-auto bg-white text-slate-900 rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10 text-left flex flex-col max-h-[90vh]"
          >
            {/* Top Navigation / Status Header */}
            <div className="sticky top-0 z-20 px-6 py-4 bg-white/95 backdrop-blur-md border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[10px] sm:text-xs font-bold font-tech uppercase px-3 py-1 rounded-full bg-emerald-50 text-[#0F172A] border border-[#F2D5D6]">
                  {article.domain}
                </span>
                <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{article.publishedDate}</span>
                  <span>•</span>
                  <Clock className="w-3.5 h-3.5" />
                  <span>{article.readTime}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsShareOpen(!isShareOpen)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isShareOpen
                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/20 ring-2 ring-emerald-400/40"
                        : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                    }`}
                    title="Share to WhatsApp, Instagram, X"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>

                  <SocialSharePopover
                    title={article.title}
                    summary={article.abstract}
                    isOpen={isShareOpen}
                    onClose={() => setIsShareOpen(false)}
                    align="right"
                  />
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                  title="Close Reader"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Article Body */}
            <div className="p-6 sm:p-10 overflow-y-auto space-y-6 flex-1">
              
              {/* Main Article Title */}
              <div>
                <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0F172A] leading-tight">
                  {article.title}
                </h1>

                {/* Tags */}
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {article.tags.map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-medium"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Author Attribution Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#F8FAFC] via-[#F8FAFC] to-white border border-[#CBD5E1] flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-emerald-500/40 shadow-xs shrink-0">
                    <Image
                      src={withBasePath(article.authorAvatar)}
                      alt={article.authorName}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-900">{article.authorName}</p>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#892C30] bg-[#FDF4F4]/90 px-2 py-0.5 rounded-full border border-[#F2D5D6]">
                        <Award className="w-3 h-3 text-emerald-600" />
                        {article.authorBatch}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 font-medium mt-0.5">
                      {article.authorRole}
                    </p>
                  </div>
                </div>

                <div className="hidden sm:flex items-center gap-1 text-xs font-bold text-[#0F172A] bg-white px-3 py-1.5 rounded-xl border border-[#F2D5D6]/80 shadow-2xs">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Peer Reviewed</span>
                </div>
              </div>

              {/* Executive Abstract Box */}
              <div className="relative p-5 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A] mb-2 font-tech uppercase tracking-wider">
                  <Quote className="w-4 h-4 text-emerald-600" />
                  <span>Executive Abstract</span>
                </div>
                <p className="text-sm sm:text-base text-slate-700 italic leading-relaxed">
                  &ldquo;{article.abstract}&rdquo;
                </p>
              </div>

              {/* Formatted Full Article Body */}
              <div className="prose prose-slate max-w-none text-slate-800">
                {renderArticleBody()}
              </div>

              {/* Article Footer Attribution */}
              <div className="pt-8 border-t border-slate-200 mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
                <p>
                  Published under the <strong className="text-slate-700">PPGIT Alumni Engineering Journal Series</strong>.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold transition-colors cursor-pointer shadow-xs"
                >
                  Close Article
                </button>
              </div>

            </div>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};
