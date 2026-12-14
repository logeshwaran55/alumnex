"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  BookOpen,
  Send,
  AlertCircle,
  CheckCircle2,
  Clock
} from "lucide-react";
import { AlumniArticle } from "@/lib/adminDataStore";
import { createContent, isUserLoggedIn, OPEN_LOGIN_EVENT } from "@/lib/userContent";
import { fireCelebrationConfetti } from "@/lib/confetti";

interface SubmitArticleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onArticleSubmitted?: (newArt: AlumniArticle) => void;
}

const DOMAINS = [
  "DeepTech & AI",
  "FinTech & Scale",
  "Core Engineering & Automotive",
  "Cloud Infra",
  "Biosensors & Biotech",
  "Aerospace & Defence",
  "Cybersecurity"
];

export const SubmitArticleModal: React.FC<SubmitArticleModalProps> = ({
  isOpen,
  onClose,
  onArticleSubmitted,
}) => {
  const [title, setTitle] = useState("");
  const [domain, setDomain] = useState(DOMAINS[0]);
  const [authorName, setAuthorName] = useState("");
  const [authorRole, setAuthorRole] = useState("");
  const [authorBatch, setAuthorBatch] = useState("PPGIT '18");
  const [abstract, setAbstract] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("Research, Engineering, Innovation");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Uploading an article needs an account: ask for login instead of opening the form
  useEffect(() => {
    if (isOpen && !isUserLoggedIn()) {
      window.dispatchEvent(new Event(OPEN_LOGIN_EVENT));
      onClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !authorName.trim() || !abstract.trim()) {
      setErrorMsg("Please provide an Article Title, Author Name, and Abstract.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    const newArt: AlumniArticle = {
      id: `art-${Date.now()}`,
      title: title.trim(),
      abstract: abstract.trim(),
      content: content.trim() || undefined,
      authorName: authorName.trim(),
      authorRole: authorRole.trim() || "Technology Executive & Researcher",
      authorBatch: authorBatch.trim() || "PPGIT Alum",
      authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
      domain: domain,
      publishedDate: "Just now",
      readTime: `${Math.max(4, Math.round((abstract.length + content.length) / 400))} min read`,
      downloadsCount: 1,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      approvalStatus: "pending",
      submittedAt: "Just now",
    };

    const res = await createContent("article", {
      title: newArt.title,
      abstract: newArt.abstract,
      content: newArt.content || "",
      authorName: newArt.authorName,
      authorRole: newArt.authorRole,
      authorBatch: newArt.authorBatch,
      domain: newArt.domain,
      tags: newArt.tags,
    });
    setIsSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error || "Could not submit your article. Please try again.");
      return;
    }
    fireCelebrationConfetti();
    if (onArticleSubmitted) onArticleSubmitted(newArt);
    setIsSuccess(true);
  };

  const handleClose = () => {
    setIsSuccess(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
          />

          {/* Centering Wrapper */}
          <div className="min-h-full flex items-center justify-center p-3 sm:p-6 text-center">
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 12 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl my-auto mx-auto max-h-[90vh] flex flex-col bg-white text-slate-900 rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10 text-left"
            >
              {/* Header */}
              <div className="px-6 py-5 bg-gradient-to-r from-[#0F172A] via-[#0F172A] to-[#0F172A] text-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center border border-white/20 text-[#892C30]">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold font-sans text-white">
                      Submit Technical Article / White Paper
                    </h2>
                    <p className="text-xs text-emerald-100 font-sans">
                      Share your peer-reviewed engineering insights & case chronicles
                    </p>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleClose}
                  className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>

              {isSuccess ? (
                <div className="p-8 text-center space-y-4 my-auto">
                  <div className="w-16 h-16 rounded-full bg-emerald-50 border-2 border-[#F2D5D6] text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                  </div>
                  <div className="space-y-2 max-w-md mx-auto">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                      <Clock className="w-3.5 h-3.5 text-amber-600" /> Pending Admin Review
                    </span>
                    <h3 className="text-xl font-extrabold text-[#0F172A]">
                      Article Submitted for Review!
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Thank you, <strong className="text-slate-800">{authorName}</strong>! Your technical paper &ldquo;<strong className="text-slate-800">{title}</strong>&rdquo; has been received and routed to the PPG Editorial Review Board.
                    </p>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      To uphold research excellence, your article will be published to the public Alumni Articles directory once approved by an administrator.
                    </p>
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
                    >
                      Understood, Close
                    </button>
                  </div>
                </div>
              ) : (
                /* Modal Form */
                <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {/* Title & Domain */}
                  <div>
                    <label className="block text-xs font-bold font-sans text-slate-800 mb-1">
                      Article / Paper Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Distributed Consensus in Ultra Low-Latency Microservices"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-emerald-500 shadow-2xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold font-sans text-slate-800 mb-1">
                        Domain / Category *
                      </label>
                      <select
                        value={domain}
                        onChange={(e) => setDomain(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-emerald-500 bg-white shadow-2xs"
                      >
                        {DOMAINS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold font-sans text-slate-800 mb-1">
                        Author Batch
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. PPGIT '16"
                        value={authorBatch}
                        onChange={(e) => setAuthorBatch(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-emerald-500 shadow-2xs"
                      />
                    </div>
                  </div>

                  {/* Author Name & Role */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold font-sans text-slate-800 mb-1">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Sowmya S."
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-emerald-500 shadow-2xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold font-sans text-slate-800 mb-1">
                        Current Role & Company
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Staff AI Researcher at NVIDIA"
                        value={authorRole}
                        onChange={(e) => setAuthorRole(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-emerald-500 shadow-2xs"
                      />
                    </div>
                  </div>

                  {/* Abstract */}
                  <div>
                    <label className="block text-xs font-bold font-sans text-slate-800 mb-1">
                      Executive Abstract / Summary *
                    </label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Concise overview of your methodology, findings, and architectural takeaways..."
                      value={abstract}
                      onChange={(e) => setAbstract(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-emerald-500 shadow-2xs resize-none"
                    />
                  </div>

                  {/* Full Content */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold font-sans text-slate-800">
                        Full Technical Content (Optional)
                      </label>
                      <span className="text-[10px] text-slate-400 font-medium">
                        Supports ### Headings & * Bullet Points
                      </span>
                    </div>
                    <textarea
                      rows={5}
                      placeholder="Write your complete whitepaper, code analysis, benchmark evaluations, or conclusion..."
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-emerald-500 shadow-2xs font-mono text-[11px]"
                    />
                  </div>

                  {/* Tags */}
                  <div>
                    <label className="block text-xs font-bold font-sans text-slate-800 mb-1">
                      Topic Tags (comma-separated)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Rust, Distributed Systems, Edge AI"
                      value={tags}
                      onChange={(e) => setTags(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-emerald-500 shadow-2xs"
                    />
                  </div>

                  {/* Actions */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      disabled={isSubmitting}
                      className="px-6 py-2.5 rounded-xl text-xs font-bold font-sans text-white bg-emerald-600 hover:bg-emerald-500 shadow-xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5 text-white" />
                      <span>{isSubmitting ? "Submitting..." : "Submit Article for Review"}</span>
                    </motion.button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
