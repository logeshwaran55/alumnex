"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Newspaper,
  Sparkles,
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
  Calendar,
  ShieldCheck,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Search,
  Award,
  Layers,
  Monitor,
  Smartphone,
  GripVertical,
  Zap,
  TrendingUp,
  Bookmark,
  FileText,
  Tag,
  Radio,
  Sliders,
  Check,
} from "lucide-react";
import {
  NewsItem,
  DEFAULT_PPGIT_NEWS,
  getStoredNews,
  saveStoredNews,
  addStoredNews,
  updateStoredNews,
  deleteStoredNews,
  DATA_SYNC_EVENT,
} from "@/lib/adminDataStore";
import {
  NewsSettings,
  DEFAULT_NEWS_SETTINGS,
  getStoredNewsSettings,
  storeNewsSettings,
  NEWS_SETTINGS_EVENT,
} from "@/lib/newsSettings";
import { selectNewsLayout, selectTickerItems } from "@/lib/newsLayout";
import { withBasePath } from "@/lib/basePath";
import { validateImageFile } from "@/lib/imageUtils";
import { fireCelebrationConfetti } from "@/lib/confetti";
import {
  saveNewsToSupabase,
  deleteNewsFromSupabase,
  saveNewsSettings,
  fetchNewsSettings,
  fetchNewsFromSupabase,
} from "@/services/supabaseSync";

interface NewsPageManagementPanelProps {
  showToast?: (message: string) => void;
}

export const NewsPageManagementPanel: React.FC<NewsPageManagementPanelProps> = ({
  showToast,
}) => {
  // Navigation Sub-tabs: "placements" | "settings" | "catalog"
  const [activeSubTab, setActiveSubTab] = useState<"placements" | "settings" | "catalog">("placements");

  // State: News Stories list & Page Settings
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [settings, setSettings] = useState<NewsSettings>(DEFAULT_NEWS_SETTINGS);
  const [isSaving, setIsSaving] = useState(false);

  // Live Preview State
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const [previewMainIndex, setPreviewMainIndex] = useState(0);

  // Catalog Filter & Search State
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogStatusFilter, setCatalogStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [catalogPlacementFilter, setCatalogPlacementFilter] = useState<string>("all");
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState<string>("all");

  // Add / Edit Story Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStory, setEditingStory] = useState<Partial<NewsItem> | null>(null);
  const [isAddMode, setIsAddMode] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  // Drag and drop state
  const [draggedStoryId, setDraggedStoryId] = useState<string | null>(null);

  // Load initial data
  useEffect(() => {
    // 1. Initial cached news & settings
    const cachedNews = getStoredNews();
    setNewsList(cachedNews && cachedNews.length > 0 ? cachedNews : DEFAULT_PPGIT_NEWS);

    const cachedSettings = getStoredNewsSettings();
    if (cachedSettings) setSettings(cachedSettings);

    // 2. Load live data from Supabase
    const loadLive = async () => {
      try {
        const liveNews = await fetchNewsFromSupabase();
        if (liveNews && liveNews.length > 0) {
          setNewsList(liveNews);
          saveStoredNews(liveNews);
        }
        const liveSettings = await fetchNewsSettings();
        if (liveSettings) {
          const merged = { ...DEFAULT_NEWS_SETTINGS, ...liveSettings };
          setSettings(merged);
          storeNewsSettings(merged);
        }
      } catch (err) {
        console.warn("Live news load notice:", err);
      }
    };
    loadLive();

    // 3. Listen for sync events
    const handleSync = () => {
      setNewsList(getStoredNews());
      setSettings(getStoredNewsSettings());
    };

    window.addEventListener(DATA_SYNC_EVENT, handleSync);
    window.addEventListener(NEWS_SETTINGS_EVENT, handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener(DATA_SYNC_EVENT, handleSync);
      window.removeEventListener(NEWS_SETTINGS_EVENT, handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // Update a single settings field
  const updateSetting = <K extends keyof NewsSettings>(field: K, value: NewsSettings[K]) => {
    setSettings((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Group stories by their placement
  const layout = useMemo(() => selectNewsLayout(newsList), [newsList]);
  const tickerItems = useMemo(() => selectTickerItems(newsList), [newsList]);

  const mainStories = useMemo(
    () => newsList.filter((n) => n.placement === "main").sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
    [newsList]
  );
  const editorStories = useMemo(
    () => newsList.filter((n) => n.placement === "editor").sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
    [newsList]
  );
  const trendingStories = useMemo(
    () => newsList.filter((n) => n.placement === "trending").sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
    [newsList]
  );
  const unpinnedStories = useMemo(
    () => newsList.filter((n) => !n.placement || n.placement === "auto" || n.placement === "none"),
    [newsList]
  );

  // Available unique categories
  const allCategories = useMemo(() => {
    const set = new Set<string>(["Placement", "Endowment", "Accreditation", "Innovation", "Campus Life"]);
    newsList.forEach((n) => {
      if (n.category) set.add(n.category);
    });
    return Array.from(set);
  }, [newsList]);

  // Reorder stories within a placement group
  const handleMoveStory = (storyId: string, direction: "up" | "down", groupStories: NewsItem[]) => {
    const idx = groupStories.findIndex((s) => s.id === storyId);
    if (idx === -1) return;
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= groupStories.length) return;

    const listCopy = [...newsList];
    const itemA = groupStories[idx];
    const itemB = groupStories[targetIdx];

    // Swap their sort orders
    const indexA = listCopy.findIndex((s) => s.id === itemA.id);
    const indexB = listCopy.findIndex((s) => s.id === itemB.id);

    const orderA = itemA.sortOrder ?? idx;
    const orderB = itemB.sortOrder ?? targetIdx;

    listCopy[indexA] = { ...itemA, sortOrder: orderB };
    listCopy[indexB] = { ...itemB, sortOrder: orderA };

    setNewsList(listCopy);
    showToast?.(`Moved "${itemA.title.slice(0, 30)}..." ${direction}.`);
  };

  // Change placement slot for a story
  const handleChangePlacement = (storyId: string, placement: NewsItem["placement"]) => {
    const updated = newsList.map((item) => {
      if (item.id === storyId) {
        // assign highest sortOrder in the target group
        const targetGroup = newsList.filter((n) => n.placement === placement);
        return {
          ...item,
          placement,
          sortOrder: targetGroup.length + 1,
        };
      }
      return item;
    });

    setNewsList(updated);
    showToast?.(`Assigned story to ${placement?.toUpperCase() || "AUTO"}.`);
  };

  // Toggle publish / draft status
  const handleTogglePublish = async (story: NewsItem) => {
    const nextStatus = story.status === "draft" ? "published" : "draft";
    const updated = { ...story, status: nextStatus as "published" | "draft" };

    const newList = newsList.map((s) => (s.id === story.id ? updated : s));
    setNewsList(newList);
    updateStoredNews(updated);

    try {
      await saveNewsToSupabase(updated);
    } catch {}

    showToast?.(
      nextStatus === "published"
        ? `Published live: "${story.title.slice(0, 35)}..."`
        : `Moved to draft: "${story.title.slice(0, 35)}..."`
    );
  };

  // HTML5 Drag and drop reordering
  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedStoryId(id);
    e.dataTransfer.setData("text/plain", id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, targetId: string, groupStories: NewsItem[]) => {
    e.preventDefault();
    if (!draggedStoryId || draggedStoryId === targetId) return;

    const fromIdx = groupStories.findIndex((s) => s.id === draggedStoryId);
    const toIdx = groupStories.findIndex((s) => s.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;

    const newGroup = [...groupStories];
    const [moved] = newGroup.splice(fromIdx, 1);
    newGroup.splice(toIdx, 0, moved);

    // Re-assign sortOrder according to new index
    const idToOrder = new Map<string, number>();
    newGroup.forEach((item, index) => {
      idToOrder.set(item.id, index + 1);
    });

    const updatedAll = newsList.map((item) => {
      if (idToOrder.has(item.id)) {
        return { ...item, sortOrder: idToOrder.get(item.id) };
      }
      return item;
    });

    setNewsList(updatedAll);
    setDraggedStoryId(null);
    showToast?.("Reordered story sequence successfully.");
  };

  // Save All Changes (News Settings + All Stories)
  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      // 1. Save settings to localStorage and server
      storeNewsSettings(settings);
      await saveNewsSettings(settings);

      // 2. Save news list to localStorage
      saveStoredNews(newsList);

      // 3. Sync each updated news item to Supabase
      await Promise.all(
        newsList.map((item) =>
          saveNewsToSupabase(item).catch((e) => {
            console.warn("Supabase item sync notice:", e);
          })
        )
      );

      // 4. Trigger celebration confetti & toast
      fireCelebrationConfetti();
      showToast?.("All News & Gazette CMS configuration saved successfully!");
    } catch (err) {
      console.error("Save error:", err);
      showToast?.("Saved locally. Database sync may be offline.");
    } finally {
      setIsSaving(false);
    }
  };

  // Reset to default
  const handleResetDefaults = async () => {
    if (!window.confirm("Are you sure you want to restore the default PPG Campus Gazette stories and settings? Any custom changes will be reverted.")) {
      return;
    }

    setSettings(DEFAULT_NEWS_SETTINGS);
    setNewsList(DEFAULT_PPGIT_NEWS);
    storeNewsSettings(DEFAULT_NEWS_SETTINGS);
    saveStoredNews(DEFAULT_PPGIT_NEWS);

    try {
      await saveNewsSettings(DEFAULT_NEWS_SETTINGS);
    } catch {}

    showToast?.("Restored default PPG Gazette news and typography settings.");
  };

  // Open Add Modal
  const handleOpenAddModal = (defaultPlacement: NewsItem["placement"] = "auto") => {
    const newStory: Partial<NewsItem> = {
      id: `news-${Date.now()}`,
      title: "",
      category: "Innovation",
      date: new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(new Date()),
      summary: "",
      content: "",
      imageUrl: "/images/ppg-tech-campus.jpg",
      author: "PPG Press Office",
      status: "published",
      placement: defaultPlacement,
      sortOrder: newsList.length + 1,
      showInTicker: true,
      featured: true,
    };
    setEditingStory(newStory);
    setIsAddMode(true);
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (story: NewsItem) => {
    setEditingStory({ ...story });
    setIsAddMode(false);
    setIsModalOpen(true);
  };

  // Handle Photo Upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingStory) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      alert(validation.error || "Invalid image file");
      return;
    }

    setIsUploadingPhoto(true);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setEditingStory((prev) => (prev ? { ...prev, imageUrl: reader.result as string } : null));
        showToast?.("Story photo uploaded successfully!");
      }
      setIsUploadingPhoto(false);
    };
    reader.onerror = () => {
      alert("Failed to read image file.");
      setIsUploadingPhoto(false);
    };
    reader.readAsDataURL(file);
  };

  // Save Story from Modal
  const handleSaveModalStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStory) return;

    if (!editingStory.title?.trim()) {
      alert("Please provide the story headline.");
      return;
    }
    if (!editingStory.summary?.trim()) {
      alert("Please provide the story summary or description.");
      return;
    }

    const fullStory: NewsItem = {
      id: editingStory.id || `news-${Date.now()}`,
      title: editingStory.title.trim(),
      category: editingStory.category || "Placement",
      date: editingStory.date?.trim() || "Today",
      summary: editingStory.summary.trim(),
      content: editingStory.content || editingStory.summary,
      imageUrl: editingStory.imageUrl || "/images/ppg-tech-campus.jpg",
      author: editingStory.author?.trim() || "PPG Gazette",
      featured: editingStory.featured !== false,
      status: editingStory.status || "published",
      placement: editingStory.placement || "auto",
      sortOrder: typeof editingStory.sortOrder === "number" ? editingStory.sortOrder : newsList.length + 1,
      showInTicker: editingStory.showInTicker !== false,
      tickerText: editingStory.tickerText?.trim() || undefined,
    };

    if (isAddMode) {
      addStoredNews(fullStory);
      setNewsList((prev) => [fullStory, ...prev]);
      showToast?.(`Added new story: "${fullStory.title}"`);
    } else {
      updateStoredNews(fullStory);
      setNewsList((prev) => prev.map((s) => (s.id === fullStory.id ? fullStory : s)));
      showToast?.(`Updated story: "${fullStory.title}"`);
    }

    try {
      await saveNewsToSupabase(fullStory);
    } catch {}

    setIsModalOpen(false);
  };

  // Delete Story
  const handleDeleteStory = async (storyId: string) => {
    const target = newsList.find((s) => s.id === storyId);
    if (!target) return;
    if (!window.confirm(`Are you sure you want to delete "${target.title}" permanently?`)) {
      return;
    }

    deleteStoredNews(storyId);
    setNewsList((prev) => prev.filter((s) => s.id !== storyId));
    try {
      await deleteNewsFromSupabase(storyId);
    } catch {}
    showToast?.("Deleted news story.");
  };

  // Filtered Catalog Stories
  const filteredCatalog = useMemo(() => {
    let list = [...newsList];

    // Status filter
    if (catalogStatusFilter === "published") {
      list = list.filter((n) => n.status !== "draft");
    } else if (catalogStatusFilter === "draft") {
      list = list.filter((n) => n.status === "draft");
    }

    // Placement filter
    if (catalogPlacementFilter !== "all") {
      list = list.filter((n) => n.placement === catalogPlacementFilter);
    }

    // Category filter
    if (catalogCategoryFilter !== "all") {
      list = list.filter((n) => n.category === catalogCategoryFilter);
    }

    // Search query
    if (catalogSearch.trim()) {
      const q = catalogSearch.toLowerCase();
      list = list.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.summary.toLowerCase().includes(q) ||
          (n.author && n.author.toLowerCase().includes(q)) ||
          n.category.toLowerCase().includes(q)
      );
    }

    return list;
  }, [newsList, catalogStatusFilter, catalogPlacementFilter, catalogCategoryFilter, catalogSearch]);

  // Current preview main story
  const previewMainList = layout.main.length > 0 ? layout.main : newsList.slice(0, 2);
  const currentPreviewMain = previewMainList[previewMainIndex % Math.max(1, previewMainList.length)] || newsList[0];

  return (
    <div className="space-y-6">
      {/* ============================================================ */}
      {/* 1. TOP HEADER & MAIN ACTION BAR                              */}
      {/* ============================================================ */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-[#220d11] text-white shadow-xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#892C30] to-rose-700 flex items-center justify-center text-white shadow-lg shrink-0 border border-white/20">
            <Newspaper className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-xl font-bold font-serif text-white tracking-tight">
                News & Campus Gazette Management
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#892C30] text-rose-200 border border-rose-500/30">
                100% Editable
              </span>
            </div>
            <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
              Complete control over Main Stories carousel, Editor&apos;s Picks, Trending Stories, live running ticker, accreditation banner, and stories order.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full md:w-auto">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 hover:text-white border border-white/15 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            title="Restore default news stories and settings"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <a
            href={withBasePath("/news")}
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
          onClick={() => setActiveSubTab("placements")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === "placements"
              ? "bg-[#892C30] text-white shadow-md shadow-[#892C30]/20"
              : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <Layers className="w-4 h-4 text-amber-300" />
          <span>Story Slots & Placements</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 font-mono">
            {newsList.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab("settings")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === "settings"
              ? "bg-[#892C30] text-white shadow-md shadow-[#892C30]/20"
              : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <Sliders className="w-4 h-4 text-amber-300" />
          <span>Page Headings & Ticker</span>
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
          <Newspaper className="w-4 h-4 text-amber-300" />
          <span>All Stories & Drafts</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 font-mono">
            {newsList.length}
          </span>
        </button>
      </div>

      {/* ============================================================ */}
      {/* 3. SUB-TAB 1: STORY SLOTS & PLACEMENTS (VISUAL EDITORIAL)    */}
      {/* ============================================================ */}
      {activeSubTab === "placements" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          
          {/* LEFT 7 COLS: EDITORIAL SECTIONS MANAGEMENT */}
          <div className="xl:col-span-7 space-y-6">

            {/* BLOCK 1: MAIN STORIES (HERO SHOWCASE) */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#892C30]/10 text-[#892C30] flex items-center justify-center font-bold text-xs">
                    01
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">
                        Main Stories (Hero Showcase)
                      </h3>
                      <span className="px-2 py-0.2 rounded-full text-[10px] font-bold font-mono bg-[#892C30] text-white">
                        {mainStories.length} Pinned
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Featured in the large rotating hero carousel on the left with diagonal gradient overlay.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenAddModal("main")}
                  className="px-3 py-1.5 rounded-xl bg-[#892C30] hover:bg-[#6E1E22] text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-300" />
                  <span>Add to Main</span>
                </button>
              </div>

              {mainStories.length === 0 ? (
                <div className="p-6 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-slate-500 text-xs">
                  <p className="font-semibold text-slate-700">No stories explicitly pinned to Main.</p>
                  <p className="text-slate-400 mt-0.5">The site automatically showcases the newest published stories.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {mainStories.map((item, idx) => (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, item.id)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, item.id, mainStories)}
                      className="p-3 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200 transition-all flex items-center justify-between gap-3 cursor-grab active:cursor-grabbing"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="w-6 text-center font-mono font-bold text-xs text-[#892C30]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-200 bg-slate-200">
                          <Image
                            src={withBasePath(item.imageUrl || "/images/ppg-tech-campus.jpg")}
                            alt={item.title}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold uppercase bg-[#892C30] text-white">
                              {item.category}
                            </span>
                            <span className="text-xs font-bold text-slate-900 truncate">
                              {item.title}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">
                            {item.date} • {item.author || "PPG Press"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleMoveStory(item.id, "up", mainStories)}
                          disabled={idx === 0}
                          className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-200 disabled:opacity-30 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
                          title="Move up in carousel"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveStory(item.id, "down", mainStories)}
                          disabled={idx === mainStories.length - 1}
                          className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-200 disabled:opacity-30 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
                          title="Move down in carousel"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(item)}
                          className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-[#892C30] hover:text-white flex items-center justify-center text-slate-600 transition-colors cursor-pointer ml-1"
                          title="Edit story"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleChangePlacement(item.id, "auto")}
                          className="w-7 h-7 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-600 hover:text-white flex items-center justify-center text-rose-600 transition-colors cursor-pointer"
                          title="Unpin from Main"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* BLOCK 2: EDITOR'S PICK */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center font-bold text-xs">
                    02
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">
                        Editor&apos;s Picks
                      </h3>
                      <span className="px-2 py-0.2 rounded-full text-[10px] font-bold font-mono bg-[#1BAFBA] text-white">
                        {editorStories.length} Pinned (Max 2 shown)
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Curated editorial features rendered in the middle column with bookmark tags.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenAddModal("editor")}
                  className="px-3 py-1.5 rounded-xl bg-[#1BAFBA] hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-white" />
                  <span>Add to Editor</span>
                </button>
              </div>

              {editorStories.length === 0 ? (
                <div className="p-6 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-slate-500 text-xs">
                  <p className="font-semibold text-slate-700">No stories explicitly pinned to Editor&apos;s Pick.</p>
                  <p className="text-slate-400 mt-0.5">The site automatically falls back to secondary published news.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {editorStories.map((item, idx) => (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, item.id)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, item.id, editorStories)}
                      className="p-3 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200 transition-all flex items-center justify-between gap-3 cursor-grab active:cursor-grabbing"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="w-6 text-center font-mono font-bold text-xs text-[#1BAFBA]">
                          Card {idx + 1}
                        </span>
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-200 bg-slate-200">
                          <Image
                            src={withBasePath(item.imageUrl || "/images/ppg-tech-campus.jpg")}
                            alt={item.title}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold uppercase bg-[#1BAFBA] text-white">
                              {item.category}
                            </span>
                            <span className="text-xs font-bold text-slate-900 truncate">
                              {item.title}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">
                            {item.date} • {item.author || "PPG Gazette"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleMoveStory(item.id, "up", editorStories)}
                          disabled={idx === 0}
                          className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-200 disabled:opacity-30 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveStory(item.id, "down", editorStories)}
                          disabled={idx === editorStories.length - 1}
                          className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-200 disabled:opacity-30 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(item)}
                          className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-[#1BAFBA] hover:text-white flex items-center justify-center text-slate-600 transition-colors cursor-pointer ml-1"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleChangePlacement(item.id, "auto")}
                          className="w-7 h-7 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-600 hover:text-white flex items-center justify-center text-rose-600 transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* BLOCK 3: TRENDING STORIES */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold text-xs">
                    03
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">
                        Trending Stories (Ranked Marquee)
                      </h3>
                      <span className="px-2 py-0.2 rounded-full text-[10px] font-bold font-mono bg-[#D97706] text-white">
                        {trendingStories.length} Pinned
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Ranked right-hand ticker column. Stories appear with numbers 01, 02, 03... and auto-scroll seamlessly.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenAddModal("trending")}
                  className="px-3 py-1.5 rounded-xl bg-[#D97706] hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-white" />
                  <span>Add to Trending</span>
                </button>
              </div>

              {trendingStories.length === 0 ? (
                <div className="p-6 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-slate-500 text-xs">
                  <p className="font-semibold text-slate-700">No stories explicitly pinned to Trending.</p>
                  <p className="text-slate-400 mt-0.5">The site automatically populates trending stories with published dispatches.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {trendingStories.map((item, idx) => (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, item.id)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, item.id, trendingStories)}
                      className="p-3 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200 transition-all flex items-center justify-between gap-3 cursor-grab active:cursor-grabbing"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="w-7 text-center font-serif font-bold text-base text-[#D97706]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-200 bg-slate-200">
                          <Image
                            src={withBasePath(item.imageUrl || "/images/ppg-tech-campus.jpg")}
                            alt={item.title}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-slate-900 truncate">
                            {item.title}
                          </h4>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">
                            {item.date} • {item.category}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleMoveStory(item.id, "up", trendingStories)}
                          disabled={idx === 0}
                          className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-200 disabled:opacity-30 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveStory(item.id, "down", trendingStories)}
                          disabled={idx === trendingStories.length - 1}
                          className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-200 disabled:opacity-30 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(item)}
                          className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-[#D97706] hover:text-white flex items-center justify-center text-slate-600 transition-colors cursor-pointer ml-1"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleChangePlacement(item.id, "auto")}
                          className="w-7 h-7 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-600 hover:text-white flex items-center justify-center text-rose-600 transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* BLOCK 4: GENERAL STORIES POOL */}
            {unpinnedStories.length > 0 && (
              <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      General Stories Pool ({unpinnedStories.length})
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Unpinned stories available to assign into Main, Editor&apos;s Pick, or Trending.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {unpinnedStories.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="relative w-9 h-9 rounded-lg overflow-hidden shrink-0 border border-slate-200 bg-slate-200">
                          <Image
                            src={withBasePath(item.imageUrl || "/images/ppg-tech-campus.jpg")}
                            alt={item.title}
                            fill
                            sizes="36px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-slate-900 truncate">
                            {item.title}
                          </h4>
                          <span className="text-[10px] text-slate-400 block truncate">
                            {item.date} • {item.category}
                          </span>
                        </div>
                      </div>

                      {/* Quick Pin Action Dropdown */}
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            handleChangePlacement(item.id, e.target.value as NewsItem["placement"]);
                            e.target.value = "";
                          }
                        }}
                        defaultValue=""
                        className="px-2 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 cursor-pointer shrink-0"
                      >
                        <option value="" disabled>Pin to...</option>
                        <option value="main">+ Main Hero</option>
                        <option value="editor">+ Editor&apos;s Pick</option>
                        <option value="trending">+ Trending</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* RIGHT 5 COLS: INTERACTIVE LIVE FRONTEND PREVIEW */}
          <div className="xl:col-span-5 sticky top-6 space-y-4">
            <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#892C30]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Live News Gazette Preview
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
              className={`mx-auto transition-all duration-300 rounded-3xl overflow-hidden border border-slate-300 shadow-2xl bg-white p-4 space-y-4 ${
                previewMode === "mobile" ? "max-w-[390px]" : "w-full"
              }`}
            >
              {/* Masthead Preview */}
              <div className="pb-3 border-b border-slate-100">
                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#892C30]/10 text-[#892C30] text-[9px] font-extrabold uppercase">
                  <Newspaper className="w-2.5 h-2.5" />
                  <span>{settings.pageBadge}</span>
                </div>
                <h2 className="text-lg font-extrabold text-slate-900 font-serif leading-tight mt-1">
                  {settings.pageTitle}
                </h2>
                <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">
                  {settings.pageSubtitle}
                </p>
              </div>

              {/* Ticker Preview */}
              {settings.showTicker && (
                <div className="p-2 rounded-xl bg-slate-100 border border-slate-200 flex items-center gap-2 text-xs overflow-hidden">
                  <span className="px-2 py-0.5 rounded bg-red-600 text-white font-extrabold text-[9px] uppercase tracking-wider shrink-0 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    {settings.tickerLabel}
                  </span>
                  <span className="text-[11px] text-slate-700 truncate">
                    {tickerItems[0]?.title || "Latest PPG Campus dispatches"}
                  </span>
                </div>
              )}

              {/* Main Stories Hero Preview */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">
                      {settings.mainKicker}
                    </span>
                    <h3 className="text-sm font-extrabold text-slate-900 font-serif">
                      {settings.mainTitle}
                    </h3>
                  </div>

                  {previewMainList.length > 1 && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewMainIndex((p) => (p > 0 ? p - 1 : previewMainList.length - 1))
                        }
                        className="w-6 h-6 rounded-full border border-slate-200 bg-white flex items-center justify-center text-slate-600 text-xs"
                      >
                        <ChevronLeft className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewMainIndex((p) => (p + 1) % previewMainList.length)}
                        className="w-6 h-6 rounded-full bg-[#892C30] text-white flex items-center justify-center text-xs"
                      >
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>

                {currentPreviewMain && (
                  <div className="relative rounded-2xl overflow-hidden min-h-[220px] bg-slate-900 flex flex-col justify-end p-4 text-white shadow-md">
                    <Image
                      src={withBasePath(currentPreviewMain.imageUrl || "/images/ppg-tech-campus.jpg")}
                      alt={currentPreviewMain.title}
                      fill
                      sizes="350px"
                      className="object-cover opacity-60"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#4a1013] via-[#6E1E22]/80 to-transparent" />
                    
                    <div className="relative z-10 space-y-1">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-[#892C30] text-white uppercase">
                          {currentPreviewMain.category}
                        </span>
                        <span className="text-[10px] text-white/80 font-mono">
                          {String((previewMainIndex % Math.max(1, previewMainList.length)) + 1).padStart(2, "0")} / {String(previewMainList.length).padStart(2, "0")}
                        </span>
                      </div>
                      <h4 className="text-xs sm:text-sm font-bold font-serif leading-snug line-clamp-2">
                        {currentPreviewMain.title}
                      </h4>
                      <p className="text-[10px] text-white/80 line-clamp-2 leading-relaxed">
                        {currentPreviewMain.summary}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Editor's Pick & Trending row in preview */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-left">
                {/* Editor's Pick preview */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1 border-l-2 border-[#1BAFBA] pl-1.5">
                    <span className="text-[10px] font-extrabold uppercase text-slate-800 tracking-wider">
                      {settings.editorTitle}
                    </span>
                  </div>
                  {layout.editor.slice(0, 1).map((item) => (
                    <div key={item.id} className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="relative h-16 w-full rounded-lg overflow-hidden bg-slate-200 mb-1.5">
                        <Image
                          src={withBasePath(item.imageUrl || "/images/ppg-tech-campus.jpg")}
                          alt={item.title}
                          fill
                          sizes="150px"
                          className="object-cover"
                        />
                      </div>
                      <h5 className="text-[10px] font-bold text-slate-900 line-clamp-2 leading-tight">
                        {item.title}
                      </h5>
                      <span className="text-[9px] text-slate-400 block mt-0.5">{item.date}</span>
                    </div>
                  ))}
                </div>

                {/* Trending preview */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1 border-l-2 border-[#D97706] pl-1.5">
                    <span className="text-[10px] font-extrabold uppercase text-slate-800 tracking-wider">
                      {settings.trendingTitle}
                    </span>
                  </div>
                  {layout.trending.slice(0, 2).map((item, i) => (
                    <div key={item.id} className="p-1.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2">
                      <span className="w-4 text-center font-serif font-bold text-xs text-slate-400">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <h5 className="text-[10px] font-bold text-slate-900 truncate leading-tight">
                          {item.title}
                        </h5>
                        <span className="text-[8px] text-slate-400 block">{item.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* ============================================================ */}
      {/* 4. SUB-TAB 2: PAGE TYPOGRAPHY & SETTINGS                     */}
      {/* ============================================================ */}
      {activeSubTab === "settings" && (
        <div className="max-w-4xl space-y-6">

          {/* CARD 1: GAZETTE MASTHEAD & BRANDING */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="w-8 h-8 rounded-xl bg-[#892C30]/10 text-[#892C30] flex items-center justify-center font-bold text-xs">
                01
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Gazette Masthead & Main Headings
                </h3>
                <p className="text-[11px] text-slate-500">
                  Control the top banner title, subtitle, and editorial eyebrow badge on `/news`.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Masthead Eyebrow Badge
                </label>
                <input
                  type="text"
                  value={settings.pageBadge}
                  onChange={(e) => updateSetting("pageBadge", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#892C30]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Gazette Main Page Title
                </label>
                <input
                  type="text"
                  value={settings.pageTitle}
                  onChange={(e) => updateSetting("pageTitle", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 font-serif font-bold focus:outline-none focus:border-[#892C30]"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Gazette Page Subtitle / Tagline
                </label>
                <input
                  type="text"
                  value={settings.pageSubtitle}
                  onChange={(e) => updateSetting("pageSubtitle", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#892C30]"
                />
              </div>
            </div>
          </div>

          {/* CARD 2: ACCREDITATION CALLOUT BANNER */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold text-xs">
                  02
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Accreditation Callout Banner
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Gradient callout banner displayed on the right of the masthead.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.showBanner}
                  onChange={(e) => updateSetting("showBanner", e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#892C30]"></div>
              </label>
            </div>

            {settings.showBanner && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Banner Label</label>
                  <input
                    type="text"
                    value={settings.bannerLabel}
                    onChange={(e) => updateSetting("bannerLabel", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Banner Headline</label>
                  <input
                    type="text"
                    value={settings.bannerTitle}
                    onChange={(e) => updateSetting("bannerTitle", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-700">Banner Description</label>
                  <input
                    type="text"
                    value={settings.bannerText}
                    onChange={(e) => updateSetting("bannerText", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                  />
                </div>
              </div>
            )}
          </div>

          {/* CARD 3: TOP STORIES TICKER */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-red-500/10 text-red-600 flex items-center justify-center font-bold text-xs">
                  03
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Top Stories Running Marquee Ticker
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Running live news strip below the masthead with pulsing red live dot.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.showTicker}
                  onChange={(e) => updateSetting("showTicker", e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#892C30]"></div>
              </label>
            </div>

            {settings.showTicker && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Ticker Badge Label
                  </label>
                  <input
                    type="text"
                    value={settings.tickerLabel}
                    onChange={(e) => updateSetting("tickerLabel", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                  />
                </div>
                <div className="flex items-center pt-5">
                  <p className="text-xs text-slate-500">
                    Currently streaming <strong>{tickerItems.length}</strong> published stories in the ticker.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* CARD 4: SECTION HEADINGS & KICKERS */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center font-bold text-xs">
                04
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Section Headings & Typography
                </h3>
                <p className="text-[11px] text-slate-500">
                  Customize the headers above each of the 3 editorial publication columns.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Main Stories Kicker</label>
                <input
                  type="text"
                  value={settings.mainKicker}
                  onChange={(e) => updateSetting("mainKicker", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Main Stories Title</label>
                <input
                  type="text"
                  value={settings.mainTitle}
                  onChange={(e) => updateSetting("mainTitle", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 font-serif font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Editor&apos;s Pick Title</label>
                <input
                  type="text"
                  value={settings.editorTitle}
                  onChange={(e) => updateSetting("editorTitle", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-bold text-slate-700">Main Stories Subtitle</label>
                <input
                  type="text"
                  value={settings.mainSubtitle}
                  onChange={(e) => updateSetting("mainSubtitle", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Trending Stories Title</label>
                <input
                  type="text"
                  value={settings.trendingTitle}
                  onChange={(e) => updateSetting("trendingTitle", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                />
              </div>
            </div>
          </div>

        </div>
      )}

      {/* ============================================================ */}
      {/* 5. SUB-TAB 3: ALL STORIES & DRAFTS CATALOG (CRUD)            */}
      {/* ============================================================ */}
      {activeSubTab === "catalog" && (
        <div className="space-y-5">
          {/* Catalog Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              <button
                type="button"
                onClick={() => setCatalogStatusFilter("all")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  catalogStatusFilter === "all"
                    ? "bg-[#892C30] text-white shadow-xs"
                    : "bg-white text-slate-700 hover:text-slate-900 border border-slate-300 hover:bg-slate-50"
                }`}
              >
                All Stories ({newsList.length})
              </button>
              <button
                type="button"
                onClick={() => setCatalogStatusFilter("published")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  catalogStatusFilter === "published"
                    ? "bg-[#892C30] text-white shadow-xs"
                    : "bg-white text-slate-700 hover:text-slate-900 border border-slate-300 hover:bg-slate-50"
                }`}
              >
                Published Live ({newsList.filter((n) => n.status !== "draft").length})
              </button>
              <button
                type="button"
                onClick={() => setCatalogStatusFilter("draft")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  catalogStatusFilter === "draft"
                    ? "bg-amber-600 text-white shadow-xs"
                    : "bg-white text-amber-800 border border-amber-300 hover:bg-amber-50"
                }`}
              >
                Drafts ({newsList.filter((n) => n.status === "draft").length})
              </button>

              {/* Placement Filter */}
              <select
                value={catalogPlacementFilter}
                onChange={(e) => setCatalogPlacementFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700"
              >
                <option value="all">All Placements</option>
                <option value="main">Main Hero Stories</option>
                <option value="editor">Editor&apos;s Picks</option>
                <option value="trending">Trending Stories</option>
                <option value="auto">Auto / Unpinned</option>
              </select>

              {/* Category Filter */}
              <select
                value={catalogCategoryFilter}
                onChange={(e) => setCatalogCategoryFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700"
              >
                <option value="all">All Categories</option>
                {allCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Search & Add New Button */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Search headlines, authors..."
                  className="pl-8 pr-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#892C30] w-48 sm:w-64"
                />
              </div>

              <button
                type="button"
                onClick={() => handleOpenAddModal()}
                className="px-3.5 py-1.5 rounded-xl bg-[#892C30] hover:bg-[#6E1E22] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5 text-amber-300" />
                <span>Add Story</span>
              </button>
            </div>
          </div>

          {/* Stories Grid */}
          {filteredCatalog.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-white border border-slate-200 text-slate-500">
              <Newspaper className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">No stories match your filter.</p>
              <p className="text-xs text-slate-400 mt-1">Try clearing search terms or create a new story.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredCatalog.map((item) => {
                const isDraft = item.status === "draft";

                return (
                  <div
                    key={item.id}
                    className={`rounded-3xl border shadow-md overflow-hidden flex flex-col justify-between transition-all ${
                      isDraft
                        ? "bg-amber-50/40 border-amber-300"
                        : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div>
                      {/* Thumbnail Header with Badges */}
                      <div className="relative h-44 w-full bg-slate-800">
                        <Image
                          src={withBasePath(item.imageUrl || "/images/ppg-tech-campus.jpg")}
                          alt={item.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 384px"
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                        {/* Top Badges */}
                        <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold font-mono uppercase bg-[#892C30] text-white shadow-xs">
                            {item.category}
                          </span>

                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              isDraft
                                ? "bg-amber-400 text-amber-950"
                                : "bg-emerald-500 text-white"
                            }`}
                          >
                            {isDraft ? "Draft" : "Published"}
                          </span>
                        </div>

                        {/* Bottom Image Badges: Placement */}
                        <div className="absolute bottom-2.5 left-3 flex items-center gap-1.5">
                          {item.placement === "main" && (
                            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-[#892C30] text-white">
                              MAIN HERO
                            </span>
                          )}
                          {item.placement === "editor" && (
                            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-[#1BAFBA] text-white">
                              EDITOR&apos;S PICK
                            </span>
                          )}
                          {item.placement === "trending" && (
                            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-[#D97706] text-white">
                              TRENDING
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Content Details */}
                      <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                          <span>{item.date}</span>
                          <span>{item.author || "PPG Press"}</span>
                        </div>

                        <h4 className="text-sm font-bold font-serif text-slate-900 leading-snug line-clamp-2">
                          {item.title}
                        </h4>

                        <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                          {item.summary}
                        </p>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="p-4 pt-0 border-t border-slate-100 flex items-center justify-between gap-2 mt-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(item)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                            isDraft
                              ? "bg-emerald-100 hover:bg-emerald-200 text-emerald-800"
                              : "bg-slate-100 hover:bg-amber-100 text-slate-600 hover:text-amber-800"
                          }`}
                        >
                          {isDraft ? "Publish" : "Unpublish"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(item)}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteStory(item.id)}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer transition-colors"
                        title="Delete story"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* 6. ADD / EDIT NEWS STORY MODAL                               */}
      {/* ============================================================ */}
      {isModalOpen && editingStory && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-7 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#892C30] text-white flex items-center justify-center">
                  <Newspaper className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-serif">
                    {isAddMode ? "Publish New Campus Dispatch" : "Edit Gazette Story"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Complete all headline details, placement slot, image, and summary.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModalStory} className="space-y-4">
              {/* Headline */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Story Headline <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editingStory.title || ""}
                  onChange={(e) => setEditingStory({ ...editingStory, title: e.target.value })}
                  placeholder="e.g. PPGIT Inaugurates Advanced Robotics, IoT & Autonomous Vehicle Laboratory"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 font-serif font-bold focus:outline-none focus:border-[#892C30]"
                />
              </div>

              {/* Category, Date & Author */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Category</label>
                  <input
                    type="text"
                    list="news-categories"
                    value={editingStory.category || "Placement"}
                    onChange={(e) => setEditingStory({ ...editingStory, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                  />
                  <datalist id="news-categories">
                    {allCategories.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Date Display</label>
                  <input
                    type="text"
                    value={editingStory.date || ""}
                    onChange={(e) => setEditingStory({ ...editingStory, date: e.target.value })}
                    placeholder="e.g. February 28, 2026"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Author / Publisher</label>
                  <input
                    type="text"
                    value={editingStory.author || ""}
                    onChange={(e) => setEditingStory({ ...editingStory, author: e.target.value })}
                    placeholder="e.g. PPG Gazette, PPG Press"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                  />
                </div>
              </div>

              {/* Description / Summary */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Summary / Lead Paragraph <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={editingStory.summary || ""}
                  onChange={(e) => setEditingStory({ ...editingStory, summary: e.target.value })}
                  placeholder="Key highlights, achievements, or announcement details..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 leading-relaxed focus:outline-none focus:border-[#892C30]"
                />
              </div>

              {/* Full Article Content */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Full Article Content (Optional)
                </label>
                <textarea
                  rows={4}
                  value={editingStory.content || ""}
                  onChange={(e) => setEditingStory({ ...editingStory, content: e.target.value })}
                  placeholder="Detailed article body text, quotes, and extended reporting..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 font-mono leading-relaxed"
                />
              </div>

              {/* Image Upload & URL */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <span className="text-xs font-bold text-slate-800 block">
                  Featured Story Image
                </span>
                <div className="flex items-center gap-3">
                  <div className="relative w-16 h-14 rounded-xl overflow-hidden bg-slate-200 border border-slate-300 shrink-0">
                    <Image
                      src={withBasePath(editingStory.imageUrl || "/images/ppg-tech-campus.jpg")}
                      alt="Story preview"
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>

                  <input
                    type="text"
                    value={editingStory.imageUrl || ""}
                    onChange={(e) => setEditingStory({ ...editingStory, imageUrl: e.target.value })}
                    placeholder="Image URL or upload local file..."
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  />

                  <label className="px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0 transition-colors">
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

              {/* Placement & Publication Settings */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Placement Slot
                  </label>
                  <select
                    value={editingStory.placement || "auto"}
                    onChange={(e) =>
                      setEditingStory({
                        ...editingStory,
                        placement: e.target.value as NewsItem["placement"],
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800"
                  >
                    <option value="main">Main Stories (Hero Showcase)</option>
                    <option value="editor">Editor&apos;s Pick (Middle Column)</option>
                    <option value="trending">Trending Stories (Right Column)</option>
                    <option value="auto">Automatic (Site decides)</option>
                    <option value="none">Catalog Only (Do not pin)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Publication Status
                  </label>
                  <select
                    value={editingStory.status || "published"}
                    onChange={(e) =>
                      setEditingStory({
                        ...editingStory,
                        status: e.target.value as "published" | "draft",
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800"
                  >
                    <option value="published">Published Live</option>
                    <option value="draft">Draft (Hidden from Public)</option>
                  </select>
                </div>
              </div>

              {/* Ticker Settings */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingStory.showInTicker !== false}
                    onChange={(e) =>
                      setEditingStory({ ...editingStory, showInTicker: e.target.checked })
                    }
                    className="w-4 h-4 rounded text-[#892C30] focus:ring-[#892C30]"
                  />
                  <span className="text-xs font-bold text-slate-800">
                    Include in Top Stories Running Ticker
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingStory.featured !== false}
                    onChange={(e) =>
                      setEditingStory({ ...editingStory, featured: e.target.checked })
                    }
                    className="w-4 h-4 rounded text-[#892C30] focus:ring-[#892C30]"
                  />
                  <span className="text-xs font-bold text-slate-800">
                    Highlight as Featured
                  </span>
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#892C30] hover:bg-[#6E1E22] text-white text-xs font-bold shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-amber-300" />
                  <span>{isAddMode ? "Publish Dispatch" : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

