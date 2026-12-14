"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  BookOpen,
  FileText,
  Plus,
  Trash2,
  Edit2,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  CheckCircle2,
  X,
  Eye,
  EyeOff,
  Upload,
  Clock,
  ShieldCheck,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Search,
  Award,
  Layers,
  Monitor,
  Smartphone,
  Star,
  Tag,
  User,
  Sliders,
} from "lucide-react";
import { ArticlesHeroData } from "@/types/alumnex";
import {
  AlumniArticle,
  DEFAULT_ARTICLES_HERO_DATA,
  DEFAULT_PPGIT_ARTICLES,
  getStoredArticlesHero,
  saveStoredArticlesHero,
  getStoredArticles,
  saveStoredArticles,
  addStoredArticle,
  updateStoredArticle,
  deleteStoredArticle,
  approveStoredArticle,
  rejectStoredArticle,
  DATA_SYNC_EVENT,
  ARTICLES_HERO_SYNC_EVENT,
} from "@/lib/adminDataStore";
import { withBasePath } from "@/lib/basePath";
import { validateImageFile } from "@/lib/imageUtils";
import { fireCelebrationConfetti } from "@/lib/confetti";
import { saveArticleToSupabase, deleteArticleFromSupabase } from "@/services/supabaseSync";

interface ResearchArticlesPanelProps {
  showToast?: (message: string) => void;
}

export const ResearchArticlesPanel: React.FC<ResearchArticlesPanelProps> = ({
  showToast,
}) => {
  // Navigation Sub-tab
  const [activeSubTab, setActiveSubTab] = useState<"hero" | "catalog">("hero");

  // Hero Section State
  const [heroData, setHeroData] = useState<ArticlesHeroData>(DEFAULT_ARTICLES_HERO_DATA);
  const [isSaving, setIsSaving] = useState(false);

  // Publications Catalog State
  const [articlesList, setArticlesList] = useState<AlumniArticle[]>([]);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogFilter, setCatalogFilter] = useState<"all" | "approved" | "pending" | "rejected">("all");

  // Interactive Live Preview State
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const [previewIndex, setPreviewIndex] = useState(0);

  // Add / Edit Article Modal State
  const [isArticleModalOpen, setIsArticleModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Partial<AlumniArticle> | null>(null);
  const [isAddMode, setIsAddMode] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  // Load Initial Data
  useEffect(() => {
    // 1. Initial cached hero data
    const cachedHero = getStoredArticlesHero();
    if (cachedHero) setHeroData(cachedHero);

    // 2. Initial cached articles
    const cachedArticles = getStoredArticles();
    if (cachedArticles && cachedArticles.length > 0) {
      setArticlesList(cachedArticles);
    } else {
      setArticlesList(DEFAULT_PPGIT_ARTICLES);
    }

    // 3. Fetch latest live hero data from server API
    fetch(withBasePath("/api/articles/hero"))
      .then((res) => (res.ok ? res.json() : null))
      .then((live) => {
        if (live && typeof live.isVisible === "boolean") {
          setHeroData(live);
          saveStoredArticlesHero(live);
        }
      })
      .catch(() => {});

    // 4. Sync events listener
    const handleSync = () => {
      setHeroData(getStoredArticlesHero());
      setArticlesList(getStoredArticles());
    };

    window.addEventListener(ARTICLES_HERO_SYNC_EVENT, handleSync);
    window.addEventListener(DATA_SYNC_EVENT, handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener(ARTICLES_HERO_SYNC_EVENT, handleSync);
      window.removeEventListener(DATA_SYNC_EVENT, handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // Update hero field
  const updateHeroField = <K extends keyof ArticlesHeroData>(
    field: K,
    value: ArticlesHeroData[K]
  ) => {
    setHeroData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Featured Monographs ordered list
  const featuredMonographs = useMemo(() => {
    const ids = heroData.featuredArticleIds || [];
    const map = new Map(articlesList.map((a) => [a.id, a]));
    const list: AlumniArticle[] = [];
    ids.forEach((id) => {
      const art = map.get(id);
      if (art) list.push(art);
    });
    // If none matching, fallback to approved articles
    if (list.length === 0) {
      return articlesList.filter((a) => !a.approvalStatus || a.approvalStatus === "approved");
    }
    return list;
  }, [heroData.featuredArticleIds, articlesList]);

  // Handle reorder featured monograph in hero carousel
  const handleMoveFeatured = (index: number, direction: "up" | "down") => {
    const currentIds = [...(heroData.featuredArticleIds || featuredMonographs.map((a) => a.id))];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= currentIds.length) return;

    const temp = currentIds[index];
    currentIds[index] = currentIds[targetIndex];
    currentIds[targetIndex] = temp;

    setHeroData((prev) => ({
      ...prev,
      featuredArticleIds: currentIds,
    }));
    showToast?.(`Moved monograph ${direction}.`);
  };

  // Remove monograph from featured hero carousel
  const handleRemoveFeatured = (articleId: string) => {
    const currentIds = (heroData.featuredArticleIds || featuredMonographs.map((a) => a.id)).filter(
      (id) => id !== articleId
    );
    setHeroData((prev) => ({
      ...prev,
      featuredArticleIds: currentIds,
    }));
    showToast?.("Removed monograph from featured hero carousel.");
  };

  // Add monograph to featured hero carousel
  const handleAddFeatured = (articleId: string) => {
    const currentIds = heroData.featuredArticleIds || featuredMonographs.map((a) => a.id);
    if (currentIds.includes(articleId)) {
      showToast?.("Article is already featured in hero carousel.");
      return;
    }
    const updated = [...currentIds, articleId];
    setHeroData((prev) => ({
      ...prev,
      featuredArticleIds: updated,
    }));
    showToast?.("Added article to featured hero carousel.");
  };

  // Save all hero & articles changes
  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      // 1. Save hero data to local storage
      saveStoredArticlesHero(heroData);

      // 2. Persist hero data to server endpoint
      await fetch(withBasePath("/api/articles/hero"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(heroData),
      });

      // 3. Save articles list to local storage
      saveStoredArticles(articlesList);

      // 4. Fire celebration confetti & toast
      fireCelebrationConfetti();
      showToast?.("Research & Articles configuration saved successfully!");
    } catch (err) {
      console.error("Save error:", err);
      showToast?.("Saved locally. Server sync may be offline.");
    } finally {
      setIsSaving(false);
    }
  };

  // Reset to default
  const handleResetDefaults = async () => {
    if (!window.confirm("Are you sure you want to restore default research articles and hero configuration? Any custom changes will be reverted.")) {
      return;
    }

    setHeroData(DEFAULT_ARTICLES_HERO_DATA);
    setArticlesList(DEFAULT_PPGIT_ARTICLES);
    saveStoredArticlesHero(DEFAULT_ARTICLES_HERO_DATA);
    saveStoredArticles(DEFAULT_PPGIT_ARTICLES);

    try {
      await fetch(withBasePath("/api/articles/hero"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(DEFAULT_ARTICLES_HERO_DATA),
      });
    } catch {}

    showToast?.("Reset to default research monographs and hero settings.");
  };

  // Filtered catalog articles
  const filteredCatalog = useMemo(() => {
    let list = [...articlesList];

    if (catalogFilter === "approved") {
      list = list.filter((a) => !a.approvalStatus || a.approvalStatus === "approved");
    } else if (catalogFilter === "pending") {
      list = list.filter((a) => a.approvalStatus === "pending");
    } else if (catalogFilter === "rejected") {
      list = list.filter((a) => a.approvalStatus === "rejected");
    }

    if (catalogSearch.trim()) {
      const q = catalogSearch.toLowerCase();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.abstract.toLowerCase().includes(q) ||
          a.authorName.toLowerCase().includes(q) ||
          a.domain.toLowerCase().includes(q) ||
          a.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    return list;
  }, [articlesList, catalogFilter, catalogSearch]);

  const pendingCount = articlesList.filter((a) => a.approvalStatus === "pending").length;
  const approvedCount = articlesList.filter((a) => !a.approvalStatus || a.approvalStatus === "approved").length;

  // Open Add Article Modal
  const handleOpenAddModal = () => {
    const newArticle: Partial<AlumniArticle> = {
      id: `art-${Date.now()}`,
      title: "",
      abstract: "",
      content: "",
      authorName: "",
      authorRole: "Research Fellow & Alumnus",
      authorBatch: "2023",
      authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
      domain: "DEEPTECH / AI",
      publishedDate: "Jan 2026",
      readTime: "8 min read",
      downloadsCount: 120,
      tags: ["Research", "Engineering"],
      approvalStatus: "approved",
      isFeaturedMonograph: false,
    };
    setEditingArticle(newArticle);
    setIsAddMode(true);
    setIsArticleModalOpen(true);
  };

  // Open Edit Article Modal
  const handleOpenEditModal = (art: AlumniArticle) => {
    setEditingArticle({ ...art });
    setIsAddMode(false);
    setIsArticleModalOpen(true);
  };

  // Handle Photo Upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingArticle) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      alert(validation.error || "Invalid image file");
      return;
    }

    setIsUploadingPhoto(true);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setEditingArticle((prev) => (prev ? { ...prev, authorAvatar: reader.result as string } : null));
        showToast?.("Author photo uploaded successfully!");
      }
      setIsUploadingPhoto(false);
    };
    reader.onerror = () => {
      alert("Failed to read image file.");
      setIsUploadingPhoto(false);
    };
    reader.readAsDataURL(file);
  };

  // Save Article from Modal
  const handleSaveModalArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle) return;

    if (!editingArticle.title?.trim()) {
      alert("Please provide the paper title.");
      return;
    }
    if (!editingArticle.authorName?.trim()) {
      alert("Please provide the author name.");
      return;
    }
    if (!editingArticle.abstract?.trim()) {
      alert("Please provide the paper abstract / summary.");
      return;
    }

    const fullArticle: AlumniArticle = {
      id: editingArticle.id || `art-${Date.now()}`,
      title: editingArticle.title.trim(),
      abstract: editingArticle.abstract.trim(),
      content: editingArticle.content || editingArticle.abstract,
      authorName: editingArticle.authorName.trim(),
      authorRole: editingArticle.authorRole?.trim() || "Alumnus & Researcher",
      authorBatch: editingArticle.authorBatch?.trim() || "2023",
      authorAvatar: editingArticle.authorAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
      domain: (editingArticle.domain || "ENGINEERING").toUpperCase(),
      publishedDate: editingArticle.publishedDate || "Jan 2026",
      readTime: editingArticle.readTime || "10 min read",
      downloadsCount: editingArticle.downloadsCount || 100,
      tags: Array.isArray(editingArticle.tags) ? editingArticle.tags : ["Engineering"],
      approvalStatus: editingArticle.approvalStatus || "approved",
      isFeaturedMonograph: editingArticle.isFeaturedMonograph ?? false,
    };

    if (isAddMode) {
      addStoredArticle(fullArticle);
      setArticlesList((prev) => [fullArticle, ...prev]);
      if (fullArticle.isFeaturedMonograph) {
        handleAddFeatured(fullArticle.id);
      }
      showToast?.(`Published article: "${fullArticle.title}"`);
    } else {
      updateStoredArticle(fullArticle);
      setArticlesList((prev) => prev.map((a) => (a.id === fullArticle.id ? fullArticle : a)));
      showToast?.(`Updated article: "${fullArticle.title}"`);
    }

    try {
      await saveArticleToSupabase(fullArticle);
    } catch {}

    setIsArticleModalOpen(false);
  };

  // Active preview monograph
  const currentPreviewArticle = featuredMonographs[previewIndex % Math.max(1, featuredMonographs.length)] || {
    id: "art-preview",
    title: "High-Frequency Automated Trading Microservices: Latency Optimizations in Go & Rust",
    abstract: "Architecture design patterns for sub-millisecond execution engines in Tier-1 algorithmic funds, detailing memory layout, lock-free queues, and kernel bypass networking.",
    domain: "FINTECH & SCALE",
    tags: ["Rust", "FinTech", "High Frequency"],
    authorName: "Sowmya Soundararajan",
    authorRole: "CTO & Co-Founder at FinScale Technologies",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
    readTime: "12 min read",
    publishedDate: "Jan 2026",
    downloadsCount: 14800,
    authorBatch: "2016",
  };

  return (
    <div className="space-y-6">
      {/* ============================================================ */}
      {/* 1. TOP HEADER & MAIN ACTION BAR                              */}
      {/* ============================================================ */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-[#1e1014] text-white shadow-xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#892C30] to-rose-700 flex items-center justify-center text-white shadow-lg shrink-0 border border-white/20">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-xl font-bold font-serif text-white tracking-tight">
                Alumni Research & Articles Management
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#892C30] text-rose-200 border border-rose-500/30">
                Academic Hub
              </span>
            </div>
            <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
              Fully control hero headings, editorial monographs, carousel order, peer-reviewed technical publications, and community paper submissions.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full md:w-auto">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 hover:text-white border border-white/15 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            title="Reset to default seed monographs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <a
            href={withBasePath("/articles")}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 hover:text-white border border-white/15 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Live Page</span>
          </a>

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={isSaving}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#892C30] via-rose-600 to-amber-600 hover:brightness-110 text-white font-bold text-xs shadow-lg hover:shadow-rose-900/40 flex items-center gap-2 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4 text-amber-300" />
            <span>{isSaving ? "Saving..." : "Save All Changes"}</span>
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 2. SUB-TABS NAVIGATION                                       */}
      {/* ============================================================ */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveSubTab("hero")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === "hero"
              ? "bg-[#892C30] text-white shadow-md shadow-[#892C30]/20"
              : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>Hero & Featured Monographs</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 font-mono">
            {featuredMonographs.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("catalog")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === "catalog"
              ? "bg-[#892C30] text-white shadow-md shadow-[#892C30]/20"
              : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <BookOpen className="w-4 h-4 text-amber-300" />
          <span>Publications Catalog & Review</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 font-mono">
            {articlesList.length}
          </span>
          {pendingCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-400 text-amber-950 font-extrabold animate-pulse">
              {pendingCount}
            </span>
          )}
        </button>
      </div>

      {/* ============================================================ */}
      {/* 3. SUB-TAB 1: HERO & FEATURED MONOGRAPHS                     */}
      {/* ============================================================ */}
      {activeSubTab === "hero" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          
          {/* LEFT 7 COLS: FORM CONTROLS & MONOGRAPH CAROUSEL MANAGER */}
          <div className="xl:col-span-7 space-y-6">

            {/* A. Master Visibility Card */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${heroData.isVisible ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"}`}>
                  {heroData.isVisible ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Hero Section Display
                  </h3>
                  <p className="text-xs text-slate-500">
                    {heroData.isVisible
                      ? "Hero section is currently visible on the live /articles page."
                      : "Hero section is currently hidden from the public website."}
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={heroData.isVisible}
                  onChange={(e) => updateHeroField("isVisible", e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#892C30]"></div>
              </label>
            </div>

            {/* B. Editorial Masthead & Headlines */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#892C30]/10 text-[#892C30] flex items-center justify-center font-bold text-xs">
                    01
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Editorial Masthead & Typography
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Configure the journal title, highlight text, and introductory abstract.
                    </p>
                  </div>
                </div>
              </div>

              {/* Eyebrow Badge */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Journal Masthead Eyebrow
                </label>
                <input
                  type="text"
                  value={heroData.eyebrowBadge}
                  onChange={(e) => updateHeroField("eyebrowBadge", e.target.value)}
                  placeholder="e.g. PPG Alumni Research Transactions • Peer-Reviewed Technical Papers"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-[#892C30] focus:ring-1 focus:ring-[#892C30]/30 transition-all"
                />
              </div>

              {/* 3-Part Creative Headline */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">
                  Creative Headline (3-Part Layout)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 block mb-1">Prefix</span>
                    <input
                      type="text"
                      value={heroData.headingPrefix}
                      onChange={(e) => updateHeroField("headingPrefix", e.target.value)}
                      placeholder="Pioneering Research From"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#892C30]"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-[#892C30] font-bold block mb-1">
                      Crimson Italic Highlight
                    </span>
                    <input
                      type="text"
                      value={heroData.headingHighlight}
                      onChange={(e) => updateHeroField("headingHighlight", e.target.value)}
                      placeholder="PPG Engineers Shaping"
                      className="w-full px-3 py-2 rounded-xl border border-[#892C30]/40 bg-rose-50/30 text-xs text-[#892C30] font-serif italic focus:outline-none focus:border-[#892C30]"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 block mb-1">Suffix</span>
                    <input
                      type="text"
                      value={heroData.headingSuffix}
                      onChange={(e) => updateHeroField("headingSuffix", e.target.value)}
                      placeholder="Global Frontiers."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#892C30]"
                    />
                  </div>
                </div>

                {/* Formatted Preview */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <span className="text-[10px] font-mono text-slate-400 block mb-0.5">Rendered Headline Preview:</span>
                  <p className="font-sans font-extrabold text-slate-900">
                    {heroData.headingPrefix}{" "}
                    <span className="font-serif italic font-normal text-[#892C30]">
                      {heroData.headingHighlight}
                    </span>{" "}
                    {heroData.headingSuffix}
                  </p>
                </div>
              </div>

              {/* Narrative Editorial Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Editorial Narrative / Description
                </label>
                <textarea
                  rows={3}
                  value={heroData.description}
                  onChange={(e) => updateHeroField("description", e.target.value)}
                  placeholder="From edge-compute quantization at NVIDIA to sub-microsecond algorithmic engines in Rust..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-[#892C30] focus:ring-1 focus:ring-[#892C30]/30 transition-all leading-relaxed"
                />
              </div>

              {/* Search Bar Placeholder */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Journal Search Bar Placeholder
                </label>
                <input
                  type="text"
                  value={heroData.searchPlaceholder}
                  onChange={(e) => updateHeroField("searchPlaceholder", e.target.value)}
                  placeholder="Search technical papers, topics, or alumni authors..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#892C30]"
                />
              </div>

              {/* Action Buttons Text */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Primary CTA Button Text
                  </label>
                  <input
                    type="text"
                    value={heroData.primaryCtaText}
                    onChange={(e) => updateHeroField("primaryCtaText", e.target.value)}
                    placeholder="Submit Technical Article / White Paper"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Secondary CTA Button Text
                  </label>
                  <input
                    type="text"
                    value={heroData.secondaryCtaText}
                    onChange={(e) => updateHeroField("secondaryCtaText", e.target.value)}
                    placeholder="Browse All"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                  />
                </div>
              </div>
            </div>

            {/* C. Proof Statistics & Accreditation */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <div className="w-8 h-8 rounded-lg bg-[#892C30]/10 text-[#892C30] flex items-center justify-center font-bold text-xs">
                  02
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Proof Micro-Stats & Official Accreditation
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Manage the 3 counter metrics and bottom verification badges shown under the hero.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Stat 1 */}
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">Stat 01</span>
                  <input
                    type="text"
                    value={heroData.stat1Value}
                    onChange={(e) => updateHeroField("stat1Value", e.target.value)}
                    placeholder="3+ Papers"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-900"
                  />
                  <input
                    type="text"
                    value={heroData.stat1Label}
                    onChange={(e) => updateHeroField("stat1Label", e.target.value)}
                    placeholder="Published Monographs"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px] text-slate-600"
                  />
                </div>

                {/* Stat 2 */}
                <div className="p-3 rounded-2xl bg-rose-50/40 border border-rose-200/60 space-y-2">
                  <span className="text-[10px] font-mono font-bold text-[#892C30] uppercase">Stat 02</span>
                  <input
                    type="text"
                    value={heroData.stat2Value}
                    onChange={(e) => updateHeroField("stat2Value", e.target.value)}
                    placeholder="14,800+"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-rose-200 text-xs font-bold text-[#892C30]"
                  />
                  <input
                    type="text"
                    value={heroData.stat2Label}
                    onChange={(e) => updateHeroField("stat2Label", e.target.value)}
                    placeholder="Citations & Downloads"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-rose-200 text-[11px] text-slate-600"
                  />
                </div>

                {/* Stat 3 */}
                <div className="p-3 rounded-2xl bg-amber-50/40 border border-amber-200/60 space-y-2">
                  <span className="text-[10px] font-mono font-bold text-amber-700 uppercase">Stat 03</span>
                  <input
                    type="text"
                    value={heroData.stat3Value}
                    onChange={(e) => updateHeroField("stat3Value", e.target.value)}
                    placeholder="100%"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-amber-200 text-xs font-bold text-amber-700"
                  />
                  <input
                    type="text"
                    value={heroData.stat3Label}
                    onChange={(e) => updateHeroField("stat3Label", e.target.value)}
                    placeholder="Peer-Reviewed"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-amber-200 text-[11px] text-slate-600"
                  />
                </div>
              </div>

              {/* Bottom Accreditation Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Directorate Verification Badge</span>
                  </label>
                  <input
                    type="text"
                    value={heroData.directorateBadgeText}
                    onChange={(e) => updateHeroField("directorateBadgeText", e.target.value)}
                    placeholder="PPGIT Research Directorate Verified"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    ISSN Archive Identifier
                  </label>
                  <input
                    type="text"
                    value={heroData.issnArchiveText}
                    onChange={(e) => updateHeroField("issnArchiveText", e.target.value)}
                    placeholder="ISSN 2008-2026 Archive"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                  />
                </div>
              </div>
            </div>

            {/* D. Featured Monographs Carousel Manager */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#892C30]/10 text-[#892C30] flex items-center justify-center font-bold text-xs">
                    03
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Featured Hero Carousel Monographs
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Reorder slides, edit paper details, or add approved articles into the hero rotation.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="px-3 py-1.5 rounded-xl bg-[#892C30] hover:bg-[#6E1E22] text-white text-xs font-bold flex items-center gap-1 shadow-sm transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-300" />
                  <span>New Paper</span>
                </button>
              </div>

              {/* Monographs list in order */}
              <div className="space-y-2.5">
                {featuredMonographs.map((art, idx) => (
                  <div
                    key={art.id}
                    className="p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200 transition-all flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-slate-900 text-amber-300 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </div>

                      <div className="relative w-10 h-10 rounded-xl overflow-hidden shrink-0 border border-slate-200 bg-slate-200">
                        <Image
                          src={art.authorAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80"}
                          alt={art.authorName}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-[#892C30] text-white">
                            {art.domain}
                          </span>
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {art.title}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                          By <strong>{art.authorName}</strong> ({art.authorRole}) • {art.readTime}
                        </p>
                      </div>
                    </div>

                    {/* Controls: Reorder Up/Down, Edit, Remove */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMoveFeatured(idx, "up")}
                        disabled={idx === 0}
                        className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-200 disabled:opacity-30 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
                        title="Move slide earlier"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMoveFeatured(idx, "down")}
                        disabled={idx === featuredMonographs.length - 1}
                        className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-200 disabled:opacity-30 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
                        title="Move slide later"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(art)}
                        className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-[#892C30] hover:text-white flex items-center justify-center text-slate-600 transition-colors cursor-pointer ml-1"
                        title="Edit paper details"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveFeatured(art.id)}
                        className="w-7 h-7 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-600 hover:text-white flex items-center justify-center text-rose-600 transition-colors cursor-pointer"
                        title="Remove from hero carousel"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add other approved articles to carousel picker */}
              {articlesList.filter((a) => !heroData.featuredArticleIds?.includes(a.id)).length > 0 && (
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 font-medium">
                    Feature another monograph from publications catalog:
                  </span>
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAddFeatured(e.target.value);
                        e.target.value = "";
                      }
                    }}
                    defaultValue=""
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:border-[#892C30] cursor-pointer"
                  >
                    <option value="" disabled>+ Select monograph to feature...</option>
                    {articlesList
                      .filter((a) => !heroData.featuredArticleIds?.includes(a.id))
                      .map((art) => (
                        <option key={art.id} value={art.id}>
                          {art.title.slice(0, 50)}... ({art.authorName})
                        </option>
                      ))}
                  </select>
                </div>
              )}
            </div>

          </div>

          {/* RIGHT 5 COLS: INTERACTIVE LIVE FRONTEND SPLIT HERO PREVIEW */}
          <div className="xl:col-span-5 sticky top-6 space-y-4">
            <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#892C30]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Live Hero Section Preview
                </h3>
              </div>

              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setPreviewMode("desktop")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                    previewMode === "desktop" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode("mobile")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                    previewMode === "mobile" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile</span>
                </button>
              </div>
            </div>

            {/* Live Render Frame */}
            <div
              className={`mx-auto transition-all duration-300 rounded-3xl overflow-hidden border border-slate-300 shadow-2xl bg-gradient-to-br from-[#FCFBF8] via-[#FAF9F5] to-rose-50/30 p-5 ${
                previewMode === "mobile" ? "max-w-[390px]" : "w-full"
              }`}
            >
              {/* Draft grid pattern */}
              <div className="space-y-5">
                
                {/* Eyebrow */}
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200 shadow-2xs">
                  <BookOpen className="w-3 h-3 text-[#892C30]" />
                  <span className="text-[10px] font-bold text-slate-800 truncate">
                    {heroData.eyebrowBadge}
                  </span>
                </div>

                {/* Headline */}
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F172A] leading-tight">
                  {heroData.headingPrefix}{" "}
                  <span className="font-serif italic font-normal text-[#892C30]">
                    {heroData.headingHighlight}
                  </span>{" "}
                  {heroData.headingSuffix}
                </h1>

                {/* Description */}
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {heroData.description}
                </p>

                {/* Search Bar */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    readOnly
                    placeholder={heroData.searchPlaceholder}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400"
                  />
                </div>

                {/* CTA Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    className="px-3.5 py-2 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-[#892C30] to-[#0F172A] flex items-center gap-1.5 shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5 text-amber-300" />
                    <span>{heroData.primaryCtaText}</span>
                  </button>
                  <span className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold">
                    {heroData.secondaryCtaText} ({articlesList.length})
                  </span>
                </div>

                {/* Micro Stats */}
                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-200/80 text-left">
                  <div>
                    <div className="text-sm font-black text-[#0F172A] font-mono">
                      {heroData.stat1Value}
                    </div>
                    <div className="text-[9px] text-slate-500 leading-tight">
                      {heroData.stat1Label}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-black text-[#892C30] font-mono">
                      {heroData.stat2Value}
                    </div>
                    <div className="text-[9px] text-slate-500 leading-tight">
                      {heroData.stat2Label}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-black text-amber-600 font-mono">
                      {heroData.stat3Value}
                    </div>
                    <div className="text-[9px] text-slate-500 leading-tight">
                      {heroData.stat3Label}
                    </div>
                  </div>
                </div>

                {/* Academic Right Card in Hero */}
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1">
                      <FileText className="w-3 h-3 text-[#892C30]" />
                      Featured Research Monograph
                    </span>

                    {/* Prev / Next controls */}
                    {featuredMonographs.length > 1 && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setPreviewIndex((p) => (p > 0 ? p - 1 : featuredMonographs.length - 1))}
                          className="w-6 h-6 rounded border border-slate-200 bg-white hover:bg-[#892C30] hover:text-white flex items-center justify-center text-xs transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-3 h-3" />
                        </button>
                        <span className="text-[10px] font-mono font-bold text-slate-500 px-1">
                          {(previewIndex % featuredMonographs.length) + 1}/{featuredMonographs.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => setPreviewIndex((p) => (p + 1) % featuredMonographs.length)}
                          className="w-6 h-6 rounded border border-slate-200 bg-white hover:bg-[#892C30] hover:text-white flex items-center justify-center text-xs transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Right Card Body */}
                  <div className="rounded-2xl bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0A0E1A] text-white p-4 border border-slate-700 shadow-xl space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-[#892C30] text-white">
                        {currentPreviewArticle.domain}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-mono text-amber-300 bg-amber-400/10 border border-amber-400/20">
                        <Sparkles className="w-2.5 h-2.5" /> Peer-Reviewed
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-white leading-snug">
                      {currentPreviewArticle.title}
                    </h4>

                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                      <p className="text-[11px] text-slate-300 italic line-clamp-2">
                        &ldquo;{currentPreviewArticle.abstract}&rdquo;
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {currentPreviewArticle.tags?.map((t) => (
                        <span key={t} className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-white/10 text-slate-300">
                          #{t}
                        </span>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="relative w-7 h-7 rounded-lg overflow-hidden shrink-0 border border-white/20 bg-slate-800">
                          <Image
                            src={currentPreviewArticle.authorAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80"}
                            alt={currentPreviewArticle.authorName}
                            fill
                            sizes="28px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-white truncate">
                            {currentPreviewArticle.authorName}
                          </div>
                          <div className="text-[9px] text-slate-400 truncate">
                            {currentPreviewArticle.authorRole}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0 text-[9px] font-mono">
                        <span className="text-amber-300 font-bold block">{currentPreviewArticle.readTime}</span>
                        <span className="text-slate-400">{currentPreviewArticle.publishedDate}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="w-full py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#892C30] via-[#BA382C] to-[#E25822] flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <span>Read Full Technical Monograph</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Bottom Verification Badges */}
                  <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500 px-1">
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" />
                      <span>{heroData.directorateBadgeText}</span>
                    </span>
                    <span>{heroData.issnArchiveText}</span>
                  </div>
                </div>

              </div>
            </div>

          </div>

        </div>
      )}

      {/* ============================================================ */}
      {/* 4. SUB-TAB 2: PUBLICATIONS CATALOG & REVIEW                  */}
      {/* ============================================================ */}
      {activeSubTab === "catalog" && (
        <div className="space-y-5">
          {/* Catalog Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              <button
                type="button"
                onClick={() => setCatalogFilter("all")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  catalogFilter === "all"
                    ? "bg-[#892C30] text-white shadow-xs"
                    : "bg-white text-slate-700 hover:text-slate-900 border border-slate-300 hover:bg-slate-50"
                }`}
              >
                All Papers ({articlesList.length})
              </button>
              <button
                type="button"
                onClick={() => setCatalogFilter("pending")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  catalogFilter === "pending"
                    ? "bg-amber-600 text-white shadow-md shadow-amber-950/40"
                    : "bg-white text-amber-800 border border-amber-200 hover:bg-amber-50"
                }`}
              >
                <span>Pending Review</span>
                {pendingCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-amber-400 text-amber-950">
                    {pendingCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setCatalogFilter("approved")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  catalogFilter === "approved"
                    ? "bg-[#892C30] text-white shadow-xs"
                    : "bg-white text-slate-700 hover:text-slate-900 border border-slate-300 hover:bg-slate-50"
                }`}
              >
                Published Live ({approvedCount})
              </button>
              <button
                type="button"
                onClick={() => setCatalogFilter("rejected")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  catalogFilter === "rejected"
                    ? "bg-rose-600 text-white shadow-md shadow-rose-950/40"
                    : "bg-white text-rose-700 border border-rose-200 hover:bg-rose-50"
                }`}
              >
                Rejected
              </button>
            </div>

            {/* Search & Add New Button */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Search articles or authors..."
                  className="pl-8 pr-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#892C30] w-48 sm:w-64"
                />
              </div>

              <button
                type="button"
                onClick={handleOpenAddModal}
                className="px-3.5 py-1.5 rounded-xl bg-[#892C30] hover:bg-[#6E1E22] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5 text-amber-300" />
                <span>Add Tech Article</span>
              </button>
            </div>
          </div>

          {/* Catalog Articles Grid */}
          {filteredCatalog.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-white border border-slate-200 text-slate-500">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">No technical monographs found in this view.</p>
              <p className="text-xs text-slate-400 mt-1">Try clearing filters or add a new paper.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCatalog.map((art) => {
                const isHeroFeatured = heroData.featuredArticleIds?.includes(art.id);

                return (
                  <div
                    key={art.id}
                    className={`p-5 rounded-3xl border shadow-md flex flex-col justify-between gap-4 transition-all ${
                      art.approvalStatus === "pending"
                        ? "bg-amber-50/50 border-amber-300 ring-1 ring-amber-300"
                        : art.approvalStatus === "rejected"
                        ? "bg-rose-50/40 border-rose-200 opacity-80"
                        : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="space-y-3">
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold font-mono uppercase bg-slate-100 text-slate-700 border border-slate-200">
                            {art.domain}
                          </span>

                          {isHeroFeatured && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md border border-amber-200">
                              <Star className="w-3 h-3 text-amber-600 fill-amber-500" /> Hero Featured
                            </span>
                          )}
                        </div>

                        {art.approvalStatus === "pending" ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md border border-amber-300">
                            <Clock className="w-3 h-3" /> Pending Review
                          </span>
                        ) : art.approvalStatus === "rejected" ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-md border border-rose-300">
                            <X className="w-3 h-3" /> Rejected
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-300">
                            <CheckCircle2 className="w-3 h-3" /> Published Live
                          </span>
                        )}
                      </div>

                      {/* Title & Abstract */}
                      <h3 className="text-base font-bold font-sans text-slate-900 leading-snug">
                        {art.title}
                      </h3>

                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                        {art.abstract}
                      </p>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-1">
                        {art.tags?.map((t) => (
                          <span key={t} className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-600 border border-slate-200">
                            #{t}
                          </span>
                        ))}
                      </div>

                      {/* Author Card */}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                        <div className="flex items-center gap-2">
                          <div className="relative w-6 h-6 rounded-full overflow-hidden bg-slate-200 border border-slate-300">
                            <Image
                              src={art.authorAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80"}
                              alt={art.authorName}
                              fill
                              sizes="24px"
                              className="object-cover"
                            />
                          </div>
                          <span className="font-semibold text-slate-900">
                            {art.authorName}
                          </span>
                          <span className="text-[11px] text-slate-400">({art.authorBatch})</span>
                        </div>

                        <span className="font-mono text-[11px] text-slate-500">
                          {art.readTime} • {art.publishedDate}
                        </span>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {/* Toggle Hero Featured */}
                        <button
                          type="button"
                          onClick={() => {
                            if (isHeroFeatured) {
                              handleRemoveFeatured(art.id);
                            } else {
                              handleAddFeatured(art.id);
                            }
                          }}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                            isHeroFeatured
                              ? "bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300"
                              : "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
                          }`}
                        >
                          <Star className={`w-3.5 h-3.5 ${isHeroFeatured ? "fill-amber-500 text-amber-600" : "text-slate-400"}`} />
                          <span>{isHeroFeatured ? "Featured" : "Feature in Hero"}</span>
                        </button>

                        {/* Edit Button */}
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(art)}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1 border border-slate-200 transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {art.approvalStatus === "pending" && (
                          <>
                            <button
                              type="button"
                              onClick={async () => {
                                approveStoredArticle(art.id);
                                const updated = { ...art, approvalStatus: "approved" as const };
                                await saveArticleToSupabase(updated);
                                setArticlesList((prev) => prev.map((a) => (a.id === art.id ? updated : a)));
                                showToast?.(`Approved & Published: ${art.title}`);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-[#892C30] hover:bg-[#6E1E22] text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-all cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                rejectStoredArticle(art.id);
                                const updated = { ...art, approvalStatus: "rejected" as const };
                                await saveArticleToSupabase(updated);
                                setArticlesList((prev) => prev.map((a) => (a.id === art.id ? updated : a)));
                                showToast?.(`Rejected article: ${art.title}`);
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-bold flex items-center gap-1 border border-rose-200 transition-all cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          </>
                        )}

                        {(!art.approvalStatus || art.approvalStatus === "approved") && (
                          <button
                            type="button"
                            onClick={async () => {
                              rejectStoredArticle(art.id);
                              const updated = { ...art, approvalStatus: "rejected" as const };
                              await saveArticleToSupabase(updated);
                              setArticlesList((prev) => prev.map((a) => (a.id === art.id ? updated : a)));
                              showToast?.(`Unpublished article: ${art.title}`);
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 text-xs font-medium border border-slate-200 transition-colors cursor-pointer"
                            title="Unpublish"
                          >
                            Unpublish
                          </button>
                        )}

                        {art.approvalStatus === "rejected" && (
                          <button
                            type="button"
                            onClick={async () => {
                              approveStoredArticle(art.id);
                              const updated = { ...art, approvalStatus: "approved" as const };
                              await saveArticleToSupabase(updated);
                              setArticlesList((prev) => prev.map((a) => (a.id === art.id ? updated : a)));
                              showToast?.(`Re-approved article: ${art.title}`);
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-xs font-bold border border-emerald-300 transition-colors cursor-pointer"
                          >
                            Re-approve
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete article "${art.title}" permanently?`)) {
                              deleteStoredArticle(art.id);
                              deleteArticleFromSupabase(art.id);
                              setArticlesList(getStoredArticles());
                              handleRemoveFeatured(art.id);
                              showToast?.("Deleted article successfully.");
                            }
                          }}
                          className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer transition-colors"
                          title="Delete paper"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* 5. ADD / EDIT TECHNICAL ARTICLE MODAL                        */}
      {/* ============================================================ */}
      {isArticleModalOpen && editingArticle && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-7 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#892C30] text-white flex items-center justify-center">
                  <FileText className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {isAddMode ? "Add New Research Paper / Monograph" : "Edit Technical Publication"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Complete all peer-reviewed paper details, abstract, and author attribution.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsArticleModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModalArticle} className="space-y-4">
              {/* Paper Title */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Paper Title <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editingArticle.title || ""}
                  onChange={(e) => setEditingArticle({ ...editingArticle, title: e.target.value })}
                  placeholder="e.g. High-Frequency Automated Trading Microservices: Latency Optimizations in Go & Rust"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#892C30]"
                />
              </div>

              {/* Research Domain & Read Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Domain / Research Category
                  </label>
                  <input
                    type="text"
                    value={editingArticle.domain || ""}
                    onChange={(e) => setEditingArticle({ ...editingArticle, domain: e.target.value.toUpperCase() })}
                    placeholder="e.g. FINTECH & SCALE, DEEPTECH / AI, CLOUD INFRA"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 font-mono focus:outline-none focus:border-[#892C30]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Estimated Read Time & Published Date
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={editingArticle.readTime || ""}
                      onChange={(e) => setEditingArticle({ ...editingArticle, readTime: e.target.value })}
                      placeholder="e.g. 12 min read"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                    />
                    <input
                      type="text"
                      value={editingArticle.publishedDate || ""}
                      onChange={(e) => setEditingArticle({ ...editingArticle, publishedDate: e.target.value })}
                      placeholder="e.g. Jan 2026"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Abstract */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Abstract / Executive Summary <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={editingArticle.abstract || ""}
                  onChange={(e) => setEditingArticle({ ...editingArticle, abstract: e.target.value })}
                  placeholder="Summary of the architecture, algorithmic benchmarks, or systems findings..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 leading-relaxed focus:outline-none focus:border-[#892C30]"
                />
              </div>

              {/* Full Content (Optional) */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Full Paper Content / Markdown Insights (Optional)
                </label>
                <textarea
                  rows={4}
                  value={editingArticle.content || ""}
                  onChange={(e) => setEditingArticle({ ...editingArticle, content: e.target.value })}
                  placeholder="Detailed paper sections, methodology, results, benchmarks..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 font-mono leading-relaxed"
                />
              </div>

              {/* Author Details */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <span className="text-xs font-bold text-slate-800 block">
                  Author & Attribution Details
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">Author Name</label>
                    <input
                      type="text"
                      required
                      value={editingArticle.authorName || ""}
                      onChange={(e) => setEditingArticle({ ...editingArticle, authorName: e.target.value })}
                      placeholder="e.g. Sowmya Soundararajan"
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">Role & Organization</label>
                    <input
                      type="text"
                      value={editingArticle.authorRole || ""}
                      onChange={(e) => setEditingArticle({ ...editingArticle, authorRole: e.target.value })}
                      placeholder="e.g. CTO & Co-Founder at FinScale"
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">Graduating Batch</label>
                    <input
                      type="text"
                      value={editingArticle.authorBatch || ""}
                      onChange={(e) => setEditingArticle({ ...editingArticle, authorBatch: e.target.value })}
                      placeholder="e.g. 2016"
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white"
                    />
                  </div>
                </div>

                {/* Author Avatar Upload */}
                <div className="space-y-1 pt-1">
                  <label className="text-[11px] font-semibold text-slate-600">
                    Author Profile Image
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-200 border border-slate-300 shrink-0">
                      <Image
                        src={editingArticle.authorAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80"}
                        alt="Author Preview"
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>

                    <input
                      type="text"
                      value={editingArticle.authorAvatar || ""}
                      onChange={(e) => setEditingArticle({ ...editingArticle, authorAvatar: e.target.value })}
                      placeholder="Image URL or upload file..."
                      className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white"
                    />

                    <label className="px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0 transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploadingPhoto ? "Uploading..." : "Upload Photo"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="sr-only"
                        disabled={isUploadingPhoto}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Paper Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={Array.isArray(editingArticle.tags) ? editingArticle.tags.join(", ") : ""}
                  onChange={(e) => {
                    const parsed = e.target.value
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean);
                    setEditingArticle({ ...editingArticle, tags: parsed });
                  }}
                  placeholder="e.g. Rust, FinTech, High Frequency, Microservices"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                />
              </div>

              {/* Feature in Hero & Status Checkboxes */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingArticle.isFeaturedMonograph ?? false}
                    onChange={(e) => setEditingArticle({ ...editingArticle, isFeaturedMonograph: e.target.checked })}
                    className="w-4 h-4 rounded text-[#892C30] focus:ring-[#892C30]"
                  />
                  <span className="text-xs font-bold text-slate-800">
                    Feature in Homepage Hero Carousel
                  </span>
                </label>

                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-slate-600">Publication Status:</label>
                  <select
                    value={editingArticle.approvalStatus || "approved"}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        approvalStatus: e.target.value as "approved" | "pending" | "rejected",
                      })
                    }
                    className="px-2.5 py-1 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800"
                  >
                    <option value="approved">Published Live</option>
                    <option value="pending">Pending Review</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsArticleModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#892C30] hover:bg-[#6E1E22] text-white text-xs font-bold shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-amber-300" />
                  <span>{isAddMode ? "Publish Technical Paper" : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

