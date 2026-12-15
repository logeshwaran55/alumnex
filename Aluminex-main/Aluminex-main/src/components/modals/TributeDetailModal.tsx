"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Heart,
  Quote,
  GraduationCap,
  Share2,
  Calendar,
  Sparkles,
  Building2,
  PenTool,
  CheckCircle2,
  ArrowRight,
  MessageSquare,
  Send
} from "lucide-react";
import { StaffTributePost } from "@/types/alumnex";
import { fireCardBurst } from "@/lib/confetti";
import { toggleCelebrateTribute } from "@/services/alumnexService";
import { SocialSharePopover } from "@/components/common/SocialSharePopover";
import { withBasePath } from "@/lib/basePath";
import { getUserToken } from "@/lib/userContent";
import {
  getLocalTributeComments,
  addLocalTributeComment,
  LocalTributeComment,
} from "@/lib/alumniStorage";

interface TributeDetailModalProps {
  tribute: StaffTributePost | null;
  isOpen: boolean;
  onClose: () => void;
  onTributeUpdated?: (updated: StaffTributePost) => void;
  onOpenWriteTribute?: () => void;
}

export const TributeDetailModal: React.FC<TributeDetailModalProps> = ({
  tribute,
  isOpen,
  onClose,
  onTributeUpdated,
  onOpenWriteTribute,
}) => {
  const [celebrated, setCelebrated] = useState(false);
  const [count, setCount] = useState(0);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [showHeartBurst, setShowHeartBurst] = useState(false);
  const [comments, setComments] = useState<LocalTributeComment[]>([]);
  const [commentAuthorName, setCommentAuthorName] = useState("");
  const [commentAuthorEmail, setCommentAuthorEmail] = useState("");
  const [commentText, setCommentText] = useState("");
  const [commentNotice, setCommentNotice] = useState<string | null>(null);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  // Sync state whenever active tribute changes
  useEffect(() => {
    if (tribute) {
      setCelebrated(Boolean(tribute.userCelebrated));
      setCount(tribute.celebrationCount || 0);
      setCommentNotice(null);

      // Prefill active user if logged in
      try {
        const stored = localStorage.getItem("alumnex_active_user");
        if (stored) {
          const u = JSON.parse(stored);
          if (u?.name) setCommentAuthorName(u.name);
          if (u?.email) setCommentAuthorEmail(u.email);
        }
      } catch {}

      // Load local comments immediately, then merge server comments
      const localList = getLocalTributeComments(tribute.id);
      setComments(localList);

      fetch(withBasePath(`/api/tributes?action=comments&tributeId=${encodeURIComponent(tribute.id)}`))
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.comments && Array.isArray(data.comments)) {
            const seen = new Set<string>();
            const merged: LocalTributeComment[] = [];
            for (const c of [...data.comments, ...localList]) {
              const key = `${c.authorName}:${c.commentText}`.toLowerCase().trim();
              if (!seen.has(key)) {
                seen.add(key);
                merged.push(c);
              }
            }
            setComments(merged);
          }
        })
        .catch(() => {});
    }
  }, [tribute]);

  // Handle ESC key and scroll lock
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen && tribute) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, tribute, onClose]);

  if (!isOpen || !tribute) return null;

  const fallbackImages = [
    "/images/hero-campus.jpg",
    "/images/ppg-tech-entrance.jpg",
    "/images/hero-grad-hall.jpg",
    "/images/ppg-tech-campus.jpg",
  ];
  const photoUrl = tribute.throwbackPhotoUrl || fallbackImages[0];

  const handleCelebrate = async (e: React.MouseEvent) => {
    e.stopPropagation();

    const nextCelebrated = !celebrated;
    const nextCount = nextCelebrated ? count + 1 : Math.max(0, count - 1);
    setCelebrated(nextCelebrated);
    setCount(nextCount);

    // ONLY trigger confetti explosion and +1 popup when LIKING
    // When UNLIKING / DISLIKING: NO POPUP, NO BURST!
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
      const updatedTribute = {
        ...tribute,
        celebrationCount: res.count,
        userCelebrated: res.celebrated,
      };
      if (onTributeUpdated) {
        onTributeUpdated(updatedTribute);
      }
    } catch {
      // Revert if error
      setCelebrated(celebrated);
      setCount(count);
    }
  };

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsShareOpen(true);
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tribute) return;
    const name = commentAuthorName.trim();
    const email = commentAuthorEmail.trim();
    const text = commentText.trim();
    if (!name || !text) {
      setCommentNotice("Please enter your name and comment.");
      return;
    }

    setIsSubmittingComment(true);
    setCommentNotice(null);

    try {
      const token = getUserToken();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(withBasePath("/api/tributes"), {
        method: "POST",
        headers,
        body: JSON.stringify({
          action: "comment",
          tributeId: tribute.id,
          authorName: name,
          authorEmail: email,
          commentText: text,
        }),
      });
      const data = await res.json().catch(() => null);

      const localRes = addLocalTributeComment({
        tributeId: tribute.id,
        alumniId: data?.alumniId || null,
        authorName: name,
        authorEmail: email,
        commentText: text,
      });

      if (data?.duplicate || localRes.duplicate) {
        setCommentNotice("Duplicate comment detected — rating is only awarded once per unique comment.");
      } else {
        const added = data?.comment || localRes.comment;
        setComments((prev) => [added, ...prev]);
        setCommentText("");
        setCommentNotice(
          typeof data?.updatedRating === "number"
            ? `Comment posted! Profile rating updated to ${data.updatedRating.toFixed(1)}/10 (+0.1★).`
            : "Comment posted! (+0.1★ participation credit applied to matching alumnus profile)."
        );
        window.dispatchEvent(new Event("alumnex_directory_updated"));
        window.dispatchEvent(new Event("alumnex_data_sync"));
      }
    } catch {
      const localRes = addLocalTributeComment({
        tributeId: tribute.id,
        authorName: name,
        authorEmail: email,
        commentText: text,
      });
      if (localRes.duplicate) {
        setCommentNotice("Duplicate comment detected — rating is only awarded once per unique comment.");
      } else {
        setComments((prev) => [localRes.comment, ...prev]);
        setCommentText("");
        setCommentNotice("Comment saved! (+0.1★ participation credit applied).");
      }
    } finally {
      setIsSubmittingComment(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/75 backdrop-blur-md"
        />

        {/* Modal Center Wrapper */}
        <div className="min-h-full flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 text-center">
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 24 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl sm:max-w-3xl my-0 sm:my-auto mx-auto max-h-[92dvh] sm:max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden z-10 text-left"
          >
            {/* Top Modal Header */}
            <div className="relative px-5 sm:px-7 py-4 bg-[#0E0E14] text-white flex items-center justify-between shrink-0 border-b border-white/10">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
                <span className="text-xs font-mono font-bold tracking-widest uppercase text-amber-400 truncate">
                  ARCHIVAL DOSSIER • FACULTY TRIBUTE
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[11px] font-mono text-slate-400 bg-white/10 px-2.5 py-0.5 rounded border border-white/15">
                  {tribute.date}
                </span>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
                  aria-label="Close tribute story"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Content Area */}
            <div className="overflow-y-auto flex-1 p-5 sm:p-7 space-y-6">
              {/* Throwback Archival Photo Banner */}
              <div className="relative w-full h-52 sm:h-72 rounded-2xl overflow-hidden bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-inner">
                <Image
                  src={withBasePath(photoUrl)}
                  alt={`${tribute.professorName} archival photo`}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 768px"
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {/* Bottom Overlay Info on Photo */}
                <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 right-3 sm:right-4 flex items-end justify-between gap-3 text-white">
                  <div>
                    <span className="inline-block text-[10px] font-mono font-bold tracking-wider uppercase bg-amber-500/90 text-slate-950 px-2.5 py-0.5 rounded-md mb-1.5 shadow-xs">
                      Campus Retrospective
                    </span>
                    <p className="text-xs sm:text-sm font-medium text-slate-200 drop-shadow-md">
                      {tribute.professorName} • {tribute.collegeName}
                    </p>
                  </div>
                </div>
              </div>

              {/* Professor Header Info */}
              <div className="border-b border-slate-100 dark:border-slate-800 pb-5">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold font-sans bg-rose-50 dark:bg-rose-950/60 text-[#14213D] dark:text-rose-300 border border-rose-200 dark:border-rose-900/40 flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5" />
                    {tribute.collegeName}
                  </span>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md">
                    {tribute.department}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-sans tracking-tight">
                  {tribute.professorName}
                </h2>
                <p className="text-sm sm:text-base font-semibold text-amber-600 dark:text-amber-400 mt-1">
                  {tribute.professorTitle}
                </p>
              </div>

              {/* Full Uncut Tribute Narrative */}
              <div className="relative bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 sm:p-7 border border-slate-200/80 dark:border-slate-700/80">
                <Quote className="w-8 h-8 text-amber-500/50 mb-3" />
                <p className="text-base sm:text-lg leading-relaxed italic text-slate-800 dark:text-slate-200 font-normal whitespace-pre-line font-sans">
                  &ldquo;{tribute.tributeStory}&rdquo;
                </p>
              </div>

              {/* Tags Strip */}
              {tribute.tags && tribute.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {tribute.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs font-mono font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Author Recognition Section */}
              <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-r from-slate-100 to-slate-50 dark:from-slate-800 dark:to-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#14213D] via-[#BA382C] to-[#16A6A0] text-white flex items-center justify-center font-bold text-base shadow-md shrink-0 ring-2 ring-white dark:ring-slate-700">
                    {tribute.authorInitials || tribute.authorName.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                        {tribute.authorName}
                      </p>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 font-mono truncate mt-0.5">
                      {tribute.authorDegree ? `${tribute.authorDegree} • ` : ""}Batch of {tribute.authorBatch}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-sans truncate">
                      {tribute.authorCompany}
                    </p>
                  </div>
                </div>

                <div className="text-right sm:text-right shrink-0">
                  <span className="inline-block text-[11px] font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 rounded-md font-bold">
                    Verified Alumnus
                  </span>
                </div>
              </div>

              {/* Faculty Tribute Comments (+0.1★ per unique comment) */}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-[#14213D]" />
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Alumni Comments ({comments.length})
                    </h4>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                    +0.1★ per unique comment
                  </span>
                </div>

                <form onSubmit={handlePostComment} className="space-y-2.5 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={commentAuthorName}
                      onChange={(e) => setCommentAuthorName(e.target.value)}
                      placeholder="Your Full Name *"
                      required
                      className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#14213D]"
                    />
                    <input
                      type="email"
                      value={commentAuthorEmail}
                      onChange={(e) => setCommentAuthorEmail(e.target.value)}
                      placeholder="Registered Email (links +0.1★)"
                      className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#14213D]"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Share a memory or appreciation comment..."
                      required
                      className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#14213D]"
                    />
                    <button
                      type="submit"
                      disabled={isSubmittingComment}
                      className="px-4 py-2 rounded-xl bg-[#14213D] hover:bg-[#3157A4] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isSubmittingComment ? "Posting..." : "Post"}</span>
                    </button>
                  </div>
                  {commentNotice && (
                    <p className="text-[11px] font-semibold text-[#14213D] dark:text-amber-300">
                      {commentNotice}
                    </p>
                  )}
                </form>

                {comments.length > 0 && (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {comments.map((c) => (
                      <div
                        key={c.id}
                        className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 dark:text-white">
                            {c.authorName}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : "Recent"}
                          </span>
                        </div>
                        <p className="mt-1 text-slate-600 dark:text-slate-300 leading-relaxed">
                          {c.commentText}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Modal Action Bar */}
            <div className="px-5 sm:px-7 py-4 bg-slate-50 dark:bg-slate-950/70 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
              {/* Left Actions: Like & Share */}
              <div className="flex items-center gap-2.5 relative">
                {/* Heart Reaction Burst for Modal */}
                <AnimatePresence>
                  {showHeartBurst && (
                    <motion.div
                      initial={{ opacity: 1, y: 0, scale: 0.8 }}
                      animate={{ opacity: 0, y: -40, scale: 1.4 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.7, ease: "easeOut" }}
                      className="absolute -top-7 left-8 text-xs font-bold text-rose-500 flex items-center gap-1 pointer-events-none z-30"
                    >
                      <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
                      <span className="font-mono font-bold">+1</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Like / Respect Button */}
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  type="button"
                  onClick={handleCelebrate}
                  className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
                    celebrated
                      ? "bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 border border-rose-300 dark:border-rose-800 shadow-xs"
                      : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:text-rose-600 border border-slate-200 dark:border-slate-700 shadow-2xs"
                  }`}
                  title={celebrated ? "Remove Respect" : "Respect & Honor Faculty"}
                >
                  <Heart
                    className={`w-4 h-4 transition-transform ${
                      celebrated ? "fill-rose-500 text-rose-500 scale-110" : "text-slate-400"
                    }`}
                  />
                  <span>{celebrated ? "Respected" : "Respect"}</span>
                  <span className="ml-1 font-mono text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700">
                    {count}
                  </span>
                </motion.button>

                {/* Working Share Button */}
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  type="button"
                  onClick={handleShareClick}
                  className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-all flex items-center gap-2 cursor-pointer shadow-2xs"
                  title="Share tribute story"
                >
                  <Share2 className="w-4 h-4 text-slate-500" />
                  <span>Share</span>
                </motion.button>
              </div>

              {/* Right CTA */}
              {onOpenWriteTribute && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenWriteTribute();
                  }}
                  className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#14213D] hover:bg-[#3157A4] text-white transition-all flex items-center gap-2 cursor-pointer shadow-sm ml-auto"
                >
                  <PenTool className="w-4 h-4" />
                  <span>Write Your Tribute</span>
                </button>
              )}
            </div>
          </motion.div>
        </div>

        {/* Working Global Share Popover/Dialog */}
        <SocialSharePopover
          title={`Faculty Tribute: ${tribute.professorName} (${tribute.department})`}
          summary={`"${tribute.tributeStory.substring(0, 110)}..." — Shared by ${tribute.authorName}`}
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
          align="right"
        />
      </div>
    </AnimatePresence>
  );
};

