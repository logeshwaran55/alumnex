"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Heart,
  Quote,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Edit2,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  CheckCircle2,
  Eye,
  EyeOff,
  Upload,
  BookOpen,
  Award,
  Link as LinkIcon,
  ExternalLink,
  HelpCircle,
  Share2,
} from "lucide-react";
import {
  FacultySpotlightSectionData,
  FacultySpotlightCard,
  StaffTributePost,
} from "@/types/alumnex";
import {
  DEFAULT_FACULTY_SPOTLIGHT,
  getStoredFacultySpotlight,
  saveStoredFacultySpotlight,
  getStoredTributes,
} from "@/lib/adminDataStore";
import { withBasePath } from "@/lib/basePath";
import { validateImageFile } from "@/lib/imageUtils";
import { fireCelebrationConfetti } from "@/lib/confetti";

interface FacultySpotlightPanelProps {
  showToast?: (message: string) => void;
}

export const FacultySpotlightPanel: React.FC<FacultySpotlightPanelProps> = ({
  showToast,
}) => {
  const [data, setData] = useState<FacultySpotlightSectionData>(DEFAULT_FACULTY_SPOTLIGHT);
  const [isSaving, setIsSaving] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);

  // Modal State for Adding / Editing a Card
  const [editingCard, setEditingCard] = useState<FacultySpotlightCard | null>(null);
  const [isAddMode, setIsAddMode] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  // Available approved tributes to auto-fill
  const [tributeList, setTributeList] = useState<StaffTributePost[]>([]);

  useEffect(() => {
    // 1. Initial cached state from localStorage
    const cached = getStoredFacultySpotlight();
    if (cached) setData(cached);

    // 2. Fetch live data from API
    fetch(withBasePath("/api/faculty-spotlight"))
      .then((res) => (res.ok ? res.json() : null))
      .then((live) => {
        if (live && live.cards) {
          setData(live);
          saveStoredFacultySpotlight(live);
        }
      })
      .catch(() => {});

    // 3. Load tributes for auto-fill helper
    const tribs = getStoredTributes().filter(
      (t) => !t.approvalStatus || t.approvalStatus === "approved"
    );
    setTributeList(tribs);
  }, []);

  // Update top-level section settings
  const updateSectionField = <K extends keyof FacultySpotlightSectionData>(
    field: K,
    value: FacultySpotlightSectionData[K]
  ) => {
    setData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Reorder cards
  const handleMoveCard = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= data.cards.length) return;

    const newCards = [...data.cards];
    const temp = newCards[index];
    newCards[index] = newCards[targetIndex];
    newCards[targetIndex] = temp;

    // Recalculate order numbers
    newCards.forEach((c, idx) => {
      c.order = idx + 1;
      c.dossierNumber = `Archival Dossier #${String(idx + 1).padStart(2, "0")}`;
    });

    setData((prev) => ({ ...prev, cards: newCards }));
    showToast?.(`Moved ${temp.professorName} ${direction}.`);
  };

  // Toggle active/inactive for a card
  const handleToggleCardActive = (cardId: string) => {
    setData((prev) => ({
      ...prev,
      cards: prev.cards.map((c) =>
        c.id === cardId ? { ...c, isActive: c.isActive === false ? true : false } : c
      ),
    }));
  };

  // Delete card
  const handleDeleteCard = (cardId: string) => {
    const cardToDelete = data.cards.find((c) => c.id === cardId);
    if (!cardToDelete) return;
    if (!window.confirm(`Are you sure you want to remove ${cardToDelete.professorName} from the faculty spotlight?`)) {
      return;
    }

    const updated = data.cards
      .filter((c) => c.id !== cardId)
      .map((c, idx) => ({
        ...c,
        order: idx + 1,
        dossierNumber: `Archival Dossier #${String(idx + 1).padStart(2, "0")}`,
      }));

    setData((prev) => ({ ...prev, cards: updated }));
    showToast?.(`Removed ${cardToDelete.professorName}.`);
  };

  // Open modal to add card
  const handleOpenAddModal = () => {
    const nextOrder = data.cards.length + 1;
    const newCard: FacultySpotlightCard = {
      id: `spotlight-${Date.now()}`,
      professorName: "",
      professorTitle: "Professor & Academic Mentor",
      department: "Department of Computer Science & Engineering",
      collegeName: "PPG INSTITUTE OF TECHNOLOGY",
      dossierNumber: `Archival Dossier #${String(nextOrder).padStart(2, "0")}`,
      photoUrl: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop&q=80",
      quoteText: "",
      authorName: "",
      authorBatch: "B.Tech '22",
      authorInitials: "",
      celebrationCount: 150,
      userCelebrated: false,
      order: nextOrder,
      isActive: true,
    };
    setEditingCard(newCard);
    setIsAddMode(true);
    setIsModalOpen(true);
  };

  // Open modal to edit card
  const handleOpenEditModal = (card: FacultySpotlightCard) => {
    setEditingCard({ ...card });
    setIsAddMode(false);
    setIsModalOpen(true);
  };

  // Auto-fill from an existing approved tribute
  const handleAutoFillFromTribute = (tributeId: string) => {
    if (!tributeId || !editingCard) return;
    const trib = tributeList.find((t) => t.id === tributeId);
    if (!trib) return;

    setEditingCard({
      ...editingCard,
      professorName: trib.professorName,
      professorTitle: trib.professorTitle || "Professor & Academic Mentor",
      department: trib.department || editingCard.department,
      collegeName: (trib.collegeName || "PPG Institute of Technology").toUpperCase(),
      photoUrl: trib.throwbackPhotoUrl || editingCard.photoUrl,
      quoteText: trib.tributeStory,
      authorName: trib.authorName,
      authorBatch: trib.authorBatch || "Alumnus",
      authorInitials:
        trib.authorInitials ||
        trib.authorName
          .split(" ")
          .map((n) => n[0])
          .slice(0, 2)
          .join("")
          .toUpperCase(),
      celebrationCount: trib.celebrationCount || 120,
    });
    showToast?.(`Auto-filled card with tribute to ${trib.professorName}`);
  };

  // Save Card from Modal
  const handleSaveModalCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCard) return;

    if (!editingCard.professorName.trim()) {
      alert("Please enter the professor's name.");
      return;
    }
    if (!editingCard.quoteText.trim()) {
      alert("Please provide the featured quote or memory.");
      return;
    }

    // Auto-generate initials if blank
    const finalInitials =
      editingCard.authorInitials?.trim() ||
      (editingCard.authorName || "AL")
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

    const finalized: FacultySpotlightCard = {
      ...editingCard,
      authorInitials: finalInitials,
    };

    if (isAddMode) {
      setData((prev) => ({
        ...prev,
        cards: [...prev.cards, finalized],
      }));
      showToast?.(`Added spotlight for ${finalized.professorName}`);
    } else {
      setData((prev) => ({
        ...prev,
        cards: prev.cards.map((c) => (c.id === finalized.id ? finalized : c)),
      }));
      showToast?.(`Updated spotlight for ${finalized.professorName}`);
    }

    setIsModalOpen(false);
    setEditingCard(null);
  };

  // Handle Photo Upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingCard) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      alert(validation.error || "Invalid image file");
      e.target.value = "";
      return;
    }

    setIsUploadingPhoto(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        setEditingCard({ ...editingCard, photoUrl: result });
        showToast?.("Photo updated.");
      }
      setIsUploadingPhoto(false);
    };
    reader.onerror = () => {
      setIsUploadingPhoto(false);
      alert("Failed to read image file.");
    };
    reader.readAsDataURL(file);
  };

  // Persistent Save to Database & LocalStorage
  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      // 1. Save locally and emit sync event
      saveStoredFacultySpotlight(data);

      // 2. Call server API
      const res = await fetch(withBasePath("/api/faculty-spotlight"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        throw new Error("Server responded with error status");
      }

      showToast?.("Faculty Spotlight section saved successfully!");
      fireCelebrationConfetti();
    } catch (err) {
      console.warn("API save warning, saved locally:", err);
      showToast?.("Saved to local storage and synchronized with frontend.");
      fireCelebrationConfetti();
    } finally {
      setIsSaving(false);
    }
  };

  // Reset to default
  const handleResetDefaults = () => {
    if (!window.confirm("Reset Faculty Spotlight section to factory default settings?")) return;
    setData(DEFAULT_FACULTY_SPOTLIGHT);
    saveStoredFacultySpotlight(DEFAULT_FACULTY_SPOTLIGHT);
    showToast?.("Reset to default configuration.");
  };

  const activeCards = useMemo(() => {
    return data.cards.filter((c) => c.isActive !== false);
  }, [data.cards]);

  const currentPreviewCard =
    activeCards.length > 0 ? activeCards[previewIndex % activeCards.length] : null;

  return (
    <div className="space-y-8">
      {/* ============================================================== */}
      {/* TOP HEADER & ACTION BAR                                        */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 flex items-center justify-center text-[#892C30] dark:text-rose-400">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Faculty Spotlight Management
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage the homepage faculty tribute showcase, headline, featured quote, professor details, and carousel cards.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={isSaving}
            className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#892C30] hover:bg-[#6E1E22] active:scale-95 disabled:opacity-50 transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            {isSaving ? (
              <>
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Save All Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* SECTION 1: GLOBAL VISIBILITY & HEADLINE CONFIGURATION         */}
      {/* ============================================================== */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#892C30]" />
              <span>Section Header & Editorial Copy</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Control the eyebrow badge, prominent headline, and narrative storyline displayed on the left column.
            </p>
          </div>

          {/* Visibility Toggle */}
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {data.isVisible ? "Section Active" : "Section Hidden"}
            </span>
            <div
              onClick={() => updateSectionField("isVisible", !data.isVisible)}
              className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                data.isVisible ? "bg-[#892C30]" : "bg-slate-300 dark:bg-slate-700"
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  data.isVisible ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </div>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Eyebrow Badge */}
          <div className="md:col-span-2 space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Eyebrow Badge Text
            </label>
            <input
              type="text"
              value={data.badgeText}
              onChange={(e) => updateSectionField("badgeText", e.target.value)}
              placeholder="e.g. The Living Archive of Mentorship, Gratitude & Classroom Wisdom"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#892C30]"
            />
          </div>

          {/* Headline Prefix */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Headline Prefix (Bold Serif)
            </label>
            <input
              type="text"
              value={data.headlinePrefix}
              onChange={(e) => updateSectionField("headlinePrefix", e.target.value)}
              placeholder="e.g. Honoring the Professors Who"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#892C30]"
            />
          </div>

          {/* Headline Highlight */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Headline Highlight (Italic Accent)
            </label>
            <input
              type="text"
              value={data.headlineHighlight}
              onChange={(e) => updateSectionField("headlineHighlight", e.target.value)}
              placeholder="e.g. Believed in Us First."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#892C30]"
            />
          </div>

          {/* Description Narrative */}
          <div className="md:col-span-2 space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Narrative Description
            </label>
            <textarea
              rows={3}
              value={data.description}
              onChange={(e) => updateSectionField("description", e.target.value)}
              placeholder="Describe the institutional legacy and the dedication of the professors..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#892C30]"
            />
          </div>

          {/* Primary CTA */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Primary Button Text & Href
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={data.primaryCtaText}
                onChange={(e) => updateSectionField("primaryCtaText", e.target.value)}
                placeholder="Write a Faculty Tribute Story"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none"
              />
              <input
                type="text"
                value={data.primaryCtaHref}
                onChange={(e) => updateSectionField("primaryCtaHref", e.target.value)}
                placeholder="/tributes"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none font-mono"
              />
            </div>
          </div>

          {/* Secondary CTA */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Secondary Button Text & Href
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={data.secondaryCtaText}
                onChange={(e) => updateSectionField("secondaryCtaText", e.target.value)}
                placeholder="Browse All Chronicles"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none"
              />
              <input
                type="text"
                value={data.secondaryCtaHref}
                onChange={(e) => updateSectionField("secondaryCtaHref", e.target.value)}
                placeholder="/tributes#chronicles"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none font-mono"
              />
            </div>
          </div>

          {/* Statistics Proof Row */}
          <div className="md:col-span-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
              Micro-Stats Counters
            </label>
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <input
                  type="text"
                  value={data.stat1Number}
                  onChange={(e) => updateSectionField("stat1Number", e.target.value)}
                  placeholder="120+"
                  className="w-full font-mono font-bold text-sm bg-transparent border-b border-slate-200 dark:border-slate-600 focus:outline-none text-slate-900 dark:text-white pb-1"
                />
                <input
                  type="text"
                  value={data.stat1Label}
                  onChange={(e) => updateSectionField("stat1Label", e.target.value)}
                  placeholder="Professors Honored"
                  className="w-full text-[11px] bg-transparent text-slate-500 dark:text-slate-400 focus:outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <input
                  type="text"
                  value={data.stat2Number}
                  onChange={(e) => updateSectionField("stat2Number", e.target.value)}
                  placeholder="4,200+"
                  className="w-full font-mono font-bold text-sm bg-transparent border-b border-slate-200 dark:border-slate-600 focus:outline-none text-[#892C30] dark:text-rose-400 pb-1"
                />
                <input
                  type="text"
                  value={data.stat2Label}
                  onChange={(e) => updateSectionField("stat2Label", e.target.value)}
                  placeholder="Gratitude Letters"
                  className="w-full text-[11px] bg-transparent text-slate-500 dark:text-slate-400 focus:outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <input
                  type="text"
                  value={data.stat3Number}
                  onChange={(e) => updateSectionField("stat3Number", e.target.value)}
                  placeholder="Est. 2008"
                  className="w-full font-mono font-bold text-sm bg-transparent border-b border-slate-200 dark:border-slate-600 focus:outline-none text-amber-600 dark:text-amber-400 pb-1"
                />
                <input
                  type="text"
                  value={data.stat3Label}
                  onChange={(e) => updateSectionField("stat3Label", e.target.value)}
                  placeholder="Saravanampatti Heritage"
                  className="w-full text-[11px] bg-transparent text-slate-500 dark:text-slate-400 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* SECTION 2: SPOTLIGHT CARDS & CAROUSEL REORDERING               */}
      {/* ============================================================== */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#892C30]" />
              <span>Spotlight Carousel Cards ({data.cards.length})</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Add, edit, reorder, or toggle professor spotlight cards in the interactive carousel.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#892C30] hover:bg-[#6E1E22] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Spotlight Card</span>
          </button>
        </div>

        {/* Card Grid / List */}
        <div className="space-y-3">
          {data.cards.map((card, idx) => (
            <div
              key={card.id}
              className={`p-4 rounded-xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                card.isActive !== false
                  ? "bg-slate-50/70 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700"
                  : "bg-slate-100/50 dark:bg-slate-900/40 border-dashed border-slate-300 dark:border-slate-700 opacity-60"
              }`}
            >
              {/* Left: Thumbnail, Dossier # & Professor Details */}
              <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                {/* Dossier Order Badge */}
                <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center font-mono text-xs font-black text-slate-700 dark:text-slate-200 shrink-0">
                  #{idx + 1}
                </div>

                {/* Photo Thumbnail */}
                <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-700 shrink-0 border border-slate-300 dark:border-slate-600">
                  <Image
                    src={withBasePath(card.photoUrl || "/images/hero-campus.jpg")}
                    alt={card.professorName}
                    fill
                    className="object-cover"
                  />
                </div>

                {/* Details */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {card.professorName}
                    </h4>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-[#892C30] dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-900">
                      {card.collegeName || "PPGIT"}
                    </span>
                    {card.isActive === false && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-400">
                        Hidden
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {card.professorTitle} · {card.department}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 italic truncate mt-0.5">
                    &ldquo;{card.quoteText}&rdquo;
                  </p>
                  <p className="text-[11px] text-[#892C30] dark:text-amber-300 font-mono mt-0.5">
                    Dedicated by {card.authorName} ({card.authorBatch}) · {card.celebrationCount} Likes
                  </p>
                </div>
              </div>

              {/* Right: Actions (Move, Toggle, Edit, Delete) */}
              <div className="flex items-center gap-1.5 shrink-0 self-end md:self-center">
                {/* Move Up */}
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMoveCard(idx, "up")}
                  title="Move Up in Carousel"
                  className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>

                {/* Move Down */}
                <button
                  type="button"
                  disabled={idx === data.cards.length - 1}
                  onClick={() => handleMoveCard(idx, "down")}
                  title="Move Down in Carousel"
                  className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>

                {/* Toggle Active */}
                <button
                  type="button"
                  onClick={() => handleToggleCardActive(card.id)}
                  title={card.isActive !== false ? "Hide from Carousel" : "Show in Carousel"}
                  className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  {card.isActive !== false ? (
                    <Eye className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </button>

                {/* Edit */}
                <button
                  type="button"
                  onClick={() => handleOpenEditModal(card)}
                  title="Edit Card Details"
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-[#892C30] hover:text-white flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>

                {/* Delete */}
                <button
                  type="button"
                  onClick={() => handleDeleteCard(card.id)}
                  title="Delete Card"
                  className="w-8 h-8 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900 text-rose-600 dark:text-rose-400 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ============================================================== */}
      {/* SECTION 3: INTERACTIVE LIVE FRONTEND PREVIEW                   */}
      {/* ============================================================== */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#892C30]" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Live Interactive Preview
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400">
              Synchronized
            </span>
          </div>
          <span className="text-xs text-slate-400">
            Slide {activeCards.length > 0 ? (previewIndex % activeCards.length) + 1 : 0} of {activeCards.length}
          </span>
        </div>

        {/* Scaled Preview Frame */}
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-br from-[#FFFDF9] via-[#FAF8F5] to-amber-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-6 sm:p-8 overflow-hidden relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Preview Column */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-amber-200 text-amber-900 dark:text-amber-200 text-[10px] font-bold">
                <Heart className="w-3 h-3 text-[#892C30] fill-[#892C30]" />
                <span>{data.badgeText}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-white leading-tight">
                {data.headlinePrefix}{" "}
                <span className="font-serif italic text-[#892C30] dark:text-rose-400">
                  {data.headlineHighlight}
                </span>
              </h1>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {data.description}
              </p>

              {/* Featured Quote Callout Preview */}
              {currentPreviewCard && (
                <div className="p-4 rounded-xl bg-white/90 dark:bg-slate-900 border border-amber-200/80 dark:border-amber-900/40 shadow-xs flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#892C30] to-[#BA382C] text-white flex items-center justify-center shrink-0">
                    <Quote className="w-4 h-4 text-amber-300" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-700 dark:text-slate-200 italic line-clamp-2">
                      &ldquo;{currentPreviewCard.quoteText}&rdquo;
                    </p>
                    <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono font-bold text-[#892C30] dark:text-amber-300 pt-1 border-t border-amber-100 dark:border-slate-800">
                      <span>
                        — Dedicated to {currentPreviewCard.professorName} by {currentPreviewCard.authorName} ({currentPreviewCard.authorBatch})
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <span className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#892C30] shadow-xs flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                  <span>{data.primaryCtaText}</span>
                </span>
                <span className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs flex items-center gap-1">
                  <span>{data.secondaryCtaText}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>

            {/* Right Preview Card */}
            <div className="lg:col-span-5 flex flex-col justify-center">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-[#892C30]" />
                  Faculty Spotlight
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewIndex((prev) =>
                        prev > 0 ? prev - 1 : activeCards.length - 1
                      )
                    }
                    className="w-6 h-6 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[10px] font-mono font-bold text-slate-400 px-1">
                    {activeCards.length > 0 ? (previewIndex % activeCards.length) + 1 : 0}/
                    {activeCards.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewIndex((prev) => (prev + 1) % activeCards.length)
                    }
                    className="w-6 h-6 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {currentPreviewCard ? (
                <div className="relative h-80 rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 shadow-lg flex flex-col justify-end p-4 text-white">
                  <Image
                    src={withBasePath(currentPreviewCard.photoUrl || "/images/hero-campus.jpg")}
                    alt={currentPreviewCard.professorName}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/25" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#892C30] text-white">
                      {currentPreviewCard.collegeName || "PPGIT"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-black/60 text-amber-300 border border-amber-300/30">
                      {currentPreviewCard.dossierNumber || "Archival Dossier"}
                    </span>
                  </div>

                  {/* Bottom Foreground */}
                  <div className="relative z-10 space-y-1">
                    <div className="text-[10px] text-amber-300 font-bold font-mono">
                      {currentPreviewCard.department}
                    </div>
                    <h3 className="text-base font-black text-white leading-tight">
                      {currentPreviewCard.professorName}
                    </h3>
                    <p className="text-[11px] text-slate-300 truncate">
                      {currentPreviewCard.professorTitle}
                    </p>

                    <div className="p-2 rounded-lg bg-white/10 backdrop-blur-xs border border-white/15 my-1">
                      <p className="text-[11px] text-slate-200 line-clamp-2 italic">
                        &ldquo;{currentPreviewCard.quoteText}&rdquo;
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-white/15 text-[10px]">
                      <span className="text-white font-bold">
                        {currentPreviewCard.authorName} ({currentPreviewCard.authorBatch})
                      </span>
                      <span className="inline-flex items-center gap-1 text-rose-400 font-bold">
                        <Heart className="w-3 h-3 fill-rose-400 text-rose-400" />
                        {currentPreviewCard.celebrationCount}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-80 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center text-xs text-slate-400">
                  No active cards to preview.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* MODAL: ADD / EDIT SPOTLIGHT CARD                               */}
      {/* ============================================================== */}
      <AnimatePresence>
        {isModalOpen && editingCard && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-8"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-[#892C30] dark:text-rose-400 flex items-center justify-center">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {isAddMode ? "Add New Faculty Spotlight Card" : `Edit Spotlight: ${editingCard.professorName}`}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Configure professor profile, high-res archival image, and tribute narrative.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer text-sm"
                >
                  ✕
                </button>
              </div>

              {/* Modal Form */}
              <form onSubmit={handleSaveModalCard} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
                {/* Auto-fill from Existing Approved Tribute */}
                {tributeList.length > 0 && (
                  <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 space-y-1">
                    <label className="block text-[11px] font-bold text-amber-900 dark:text-amber-200">
                      ⚡ Quick Auto-Fill from Approved Student Tribute
                    </label>
                    <select
                      onChange={(e) => handleAutoFillFromTribute(e.target.value)}
                      defaultValue=""
                      className="w-full px-3 py-1.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-white focus:outline-none"
                    >
                      <option value="" disabled>
                        Select a tribute to pre-fill details...
                      </option>
                      {tributeList.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.professorName} ({t.department || "Faculty"}) — Dedicated by {t.authorName}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Professor Name */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      Professor Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingCard.professorName}
                      onChange={(e) =>
                        setEditingCard({ ...editingCard, professorName: e.target.value })
                      }
                      placeholder="e.g. Dr. K. Saravanan"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  {/* Professor Designation / Title */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      Designation / Academic Role
                    </label>
                    <input
                      type="text"
                      value={editingCard.professorTitle}
                      onChange={(e) =>
                        setEditingCard({ ...editingCard, professorTitle: e.target.value })
                      }
                      placeholder="e.g. Professor & Dean of Academic Affairs"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  {/* Department */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      Department
                    </label>
                    <input
                      type="text"
                      value={editingCard.department}
                      onChange={(e) =>
                        setEditingCard({ ...editingCard, department: e.target.value })
                      }
                      placeholder="e.g. Department of Computer Science & Engineering"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  {/* College / Institution Name */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      Institution / College Badge
                    </label>
                    <input
                      type="text"
                      value={editingCard.collegeName || "PPG INSTITUTE OF TECHNOLOGY"}
                      onChange={(e) =>
                        setEditingCard({ ...editingCard, collegeName: e.target.value })
                      }
                      placeholder="e.g. PPG INSTITUTE OF TECHNOLOGY"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none font-mono"
                    />
                  </div>

                  {/* Dossier Badge Label */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      Archival Dossier Label
                    </label>
                    <input
                      type="text"
                      value={editingCard.dossierNumber || `Archival Dossier #${String(editingCard.order).padStart(2, "0")}`}
                      onChange={(e) =>
                        setEditingCard({ ...editingCard, dossierNumber: e.target.value })
                      }
                      placeholder="e.g. Archival Dossier #01"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none font-mono"
                    />
                  </div>

                  {/* Celebration / Likes Count */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      Heart / Celebration Count
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editingCard.celebrationCount}
                      onChange={(e) =>
                        setEditingCard({ ...editingCard, celebrationCount: parseInt(e.target.value, 10) || 0 })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Photo URL & Upload */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Archival Photograph (Laboratory / Campus / Portrait)
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
                      <Image
                        src={withBasePath(editingCard.photoUrl || "/images/hero-campus.jpg")}
                        alt="Photo preview"
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 space-y-1.5">
                      <input
                        type="text"
                        value={editingCard.photoUrl}
                        onChange={(e) =>
                          setEditingCard({ ...editingCard, photoUrl: e.target.value })
                        }
                        placeholder="https://images.unsplash.com/... or /images/..."
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none font-mono"
                      />
                      <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer transition-colors">
                        <Upload className="w-3 h-3" />
                        <span>{isUploadingPhoto ? "Uploading..." : "Upload from Device"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Featured Quote Story */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Featured Quote / Classroom Lesson *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={editingCard.quoteText}
                    onChange={(e) =>
                      setEditingCard({ ...editingCard, quoteText: e.target.value })
                    }
                    placeholder="Enter the heartfelt tribute quote, memory, or classroom philosophy..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>

                {/* Submitter Info */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      Submitter Name
                    </label>
                    <input
                      type="text"
                      value={editingCard.authorName}
                      onChange={(e) =>
                        setEditingCard({ ...editingCard, authorName: e.target.value })
                      }
                      placeholder="e.g. Meenakshi Sridhar"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      Submitter Batch
                    </label>
                    <input
                      type="text"
                      value={editingCard.authorBatch}
                      onChange={(e) =>
                        setEditingCard({ ...editingCard, authorBatch: e.target.value })
                      }
                      placeholder="e.g. B.Tech IT '16"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      Avatar Initials
                    </label>
                    <input
                      type="text"
                      maxLength={3}
                      value={editingCard.authorInitials || ""}
                      onChange={(e) =>
                        setEditingCard({ ...editingCard, authorInitials: e.target.value.toUpperCase() })
                      }
                      placeholder="e.g. MS"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none font-mono"
                    />
                  </div>
                </div>

                {/* Active in carousel toggle */}
                <div className="flex items-center justify-between pt-2">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={editingCard.isActive !== false}
                      onChange={(e) =>
                        setEditingCard({ ...editingCard, isActive: e.target.checked })
                      }
                      className="w-4 h-4 rounded text-[#892C30] focus:ring-[#892C30]"
                    />
                    <span>Active in spotlight carousel</span>
                  </label>
                </div>

                {/* Modal Action Buttons */}
                <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#892C30] hover:bg-[#6E1E22] active:scale-95 transition-all shadow-xs cursor-pointer"
                  >
                    {isAddMode ? "Add Spotlight Card" : "Save Card Updates"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

