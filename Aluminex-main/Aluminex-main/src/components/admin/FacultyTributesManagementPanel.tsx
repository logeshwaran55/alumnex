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
  X,
  Eye,
  EyeOff,
  Upload,
  BookOpen,
  Award,
  Link as LinkIcon,
  ExternalLink,
  Search,
  Clock,
  GripVertical,
  Monitor,
  Smartphone,
  Share2,
  Sliders,
  Layers,
  Star,
  Check,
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
  saveStoredTributes,
  addStoredTribute,
  updateStoredTribute,
  deleteStoredTribute,
  approveStoredTribute,
  rejectStoredTribute,
  FACULTY_SPOTLIGHT_SYNC_EVENT,
  DATA_SYNC_EVENT,
} from "@/lib/adminDataStore";
import { STAFF_TRIBUTES } from "@/data/mockData";
import { withBasePath } from "@/lib/basePath";
import { validateImageFile } from "@/lib/imageUtils";
import { fireCelebrationConfetti, fireCardBurst } from "@/lib/confetti";
import {
  saveTributeToSupabase,
  deleteTributeFromSupabase,
  fetchTributesFromSupabase,
} from "@/services/supabaseSync";

interface FacultyTributesManagementPanelProps {
  showToast?: (message: string) => void;
}

export const FacultyTributesManagementPanel: React.FC<FacultyTributesManagementPanelProps> = ({
  showToast,
}) => {
  // Navigation Sub-tab: "spotlight" | "catalog"
  const [activeSubTab, setActiveSubTab] = useState<"spotlight" | "catalog">("spotlight");

  // Hero & Spotlight Section State
  const [spotlightData, setSpotlightData] = useState<FacultySpotlightSectionData>(DEFAULT_FACULTY_SPOTLIGHT);
  const [isSaving, setIsSaving] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const [showHeartBurst, setShowHeartBurst] = useState(false);

  // Tributes Chronicles State
  const [tributesList, setTributesList] = useState<StaffTributePost[]>([]);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogStatusFilter, setCatalogStatusFilter] = useState<"all" | "approved" | "pending" | "rejected">("all");
  const [catalogCollegeFilter, setCatalogCollegeFilter] = useState("all");

  // Modal 1: Spotlight Card Modal
  const [isSpotlightModalOpen, setIsSpotlightModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<FacultySpotlightCard | null>(null);
  const [isAddCardMode, setIsAddCardMode] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  // Modal 2: Tribute Chronicle Modal
  const [isTributeModalOpen, setIsTributeModalOpen] = useState(false);
  const [editingTribute, setEditingTribute] = useState<Partial<StaffTributePost>>({});
  const [isAddTributeMode, setIsAddTributeMode] = useState(false);
  const [isUploadingTributePhoto, setIsUploadingTributePhoto] = useState(false);

  // Drag and drop state
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);

  // Load initial data
  useEffect(() => {
    // 1. Initial cached spotlight hero data
    const cachedSpotlight = getStoredFacultySpotlight();
    if (cachedSpotlight) setSpotlightData(cachedSpotlight);

    // 2. Initial cached tributes
    const cachedTributes = getStoredTributes();
    if (cachedTributes && cachedTributes.length > 0) {
      setTributesList(cachedTributes);
    } else {
      setTributesList(STAFF_TRIBUTES);
    }

    // 3. Fetch live spotlight data from server API
    fetch(withBasePath("/api/faculty-spotlight"))
      .then((res) => (res.ok ? res.json() : null))
      .then((live) => {
        if (live && live.cards) {
          setSpotlightData(live);
          saveStoredFacultySpotlight(live);
        }
      })
      .catch(() => {});

    // 4. Fetch live tributes from Supabase
    fetchTributesFromSupabase("all")
      .then((live) => {
        if (live && live.length > 0) {
          setTributesList(live);
          saveStoredTributes(live);
        }
      })
      .catch(() => {});

    // 5. Listen for sync events
    const handleSync = () => {
      setSpotlightData(getStoredFacultySpotlight());
      setTributesList(getStoredTributes());
    };

    window.addEventListener(FACULTY_SPOTLIGHT_SYNC_EVENT, handleSync);
    window.addEventListener(DATA_SYNC_EVENT, handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener(FACULTY_SPOTLIGHT_SYNC_EVENT, handleSync);
      window.removeEventListener(DATA_SYNC_EVENT, handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // Update top-level hero section settings
  const updateSectionField = <K extends keyof FacultySpotlightSectionData>(
    field: K,
    value: FacultySpotlightSectionData[K]
  ) => {
    setSpotlightData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Reorder spotlight cards
  const handleMoveCard = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= spotlightData.cards.length) return;

    const newCards = [...spotlightData.cards];
    const temp = newCards[index];
    newCards[index] = newCards[targetIndex];
    newCards[targetIndex] = temp;

    newCards.forEach((c, idx) => {
      c.order = idx + 1;
      c.dossierNumber = `Archival Dossier #${String(idx + 1).padStart(2, "0")}`;
    });

    setSpotlightData((prev) => ({ ...prev, cards: newCards }));
    showToast?.(`Moved ${temp.professorName} ${direction}.`);
  };

  // Drag and drop for spotlight cards
  const handleCardDragStart = (e: React.DragEvent, id: string) => {
    setDraggedCardId(id);
    e.dataTransfer.setData("text/plain", id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleCardDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleCardDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedCardId || draggedCardId === targetId) return;

    const fromIdx = spotlightData.cards.findIndex((c) => c.id === draggedCardId);
    const toIdx = spotlightData.cards.findIndex((c) => c.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;

    const newCards = [...spotlightData.cards];
    const [moved] = newCards.splice(fromIdx, 1);
    newCards.splice(toIdx, 0, moved);

    newCards.forEach((c, idx) => {
      c.order = idx + 1;
      c.dossierNumber = `Archival Dossier #${String(idx + 1).padStart(2, "0")}`;
    });

    setSpotlightData((prev) => ({ ...prev, cards: newCards }));
    setDraggedCardId(null);
    showToast?.("Reordered spotlight cards.");
  };

  // Toggle active/inactive for spotlight card
  const handleToggleCardActive = (cardId: string) => {
    setSpotlightData((prev) => ({
      ...prev,
      cards: prev.cards.map((c) =>
        c.id === cardId ? { ...c, isActive: c.isActive === false ? true : false } : c
      ),
    }));
  };

  // Delete spotlight card
  const handleDeleteCard = (cardId: string) => {
    const cardToDelete = spotlightData.cards.find((c) => c.id === cardId);
    if (!cardToDelete) return;
    if (!window.confirm(`Remove ${cardToDelete.professorName} from the faculty spotlight?`)) return;

    const updated = spotlightData.cards
      .filter((c) => c.id !== cardId)
      .map((c, idx) => ({
        ...c,
        order: idx + 1,
        dossierNumber: `Archival Dossier #${String(idx + 1).padStart(2, "0")}`,
      }));

    setSpotlightData((prev) => ({ ...prev, cards: updated }));
    showToast?.(`Removed ${cardToDelete.professorName}.`);
  };

  // Update celebration likes on a spotlight card
  const handleUpdateCardLikes = (cardId: string, count: number) => {
    setSpotlightData((prev) => ({
      ...prev,
      cards: prev.cards.map((c) => (c.id === cardId ? { ...c, celebrationCount: Math.max(0, count) } : c)),
    }));
  };

  // Open modal to add spotlight card
  const handleOpenAddCardModal = () => {
    const nextOrder = spotlightData.cards.length + 1;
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
      authorInitials: "AL",
      celebrationCount: 150,
      userCelebrated: false,
      order: nextOrder,
      isActive: true,
    };
    setEditingCard(newCard);
    setIsAddCardMode(true);
    setIsSpotlightModalOpen(true);
  };

  // Open modal to edit spotlight card
  const handleOpenEditCardModal = (card: FacultySpotlightCard) => {
    setEditingCard({ ...card });
    setIsAddCardMode(false);
    setIsSpotlightModalOpen(true);
  };

  // Auto-fill spotlight card from an existing approved tribute
  const handleAutoFillFromTribute = (tributeId: string) => {
    if (!tributeId || !editingCard) return;
    const trib = tributesList.find((t) => t.id === tributeId);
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

  // Promote a chronicle tribute into the spotlight carousel with one click
  const handlePromoteTributeToSpotlight = (trib: StaffTributePost) => {
    const nextOrder = spotlightData.cards.length + 1;
    const newCard: FacultySpotlightCard = {
      id: `spotlight-from-${trib.id}`,
      professorName: trib.professorName,
      professorTitle: trib.professorTitle || "Professor & Academic Mentor",
      department: trib.department || "Engineering Department",
      collegeName: (trib.collegeName || "PPG INSTITUTE OF TECHNOLOGY").toUpperCase(),
      dossierNumber: `Archival Dossier #${String(nextOrder).padStart(2, "0")}`,
      photoUrl: trib.throwbackPhotoUrl || "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop&q=80",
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
      celebrationCount: trib.celebrationCount || 150,
      userCelebrated: false,
      order: nextOrder,
      isActive: true,
    };

    setSpotlightData((prev) => ({
      ...prev,
      cards: [...prev.cards, newCard],
    }));
    showToast?.(`Promoted tribute for ${trib.professorName} into the Hero Spotlight Carousel!`);
  };

  // Handle Photo Upload for Spotlight Card
  const handleSpotlightPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingCard) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      alert(validation.error || "Invalid image file");
      return;
    }

    setIsUploadingPhoto(true);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setEditingCard((prev) => (prev ? { ...prev, photoUrl: reader.result as string } : null));
        showToast?.("Photo uploaded successfully!");
      }
      setIsUploadingPhoto(false);
    };
    reader.onerror = () => {
      alert("Failed to read image file.");
      setIsUploadingPhoto(false);
    };
    reader.readAsDataURL(file);
  };

  // Save Spotlight Card from Modal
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

    if (isAddCardMode) {
      setSpotlightData((prev) => ({
        ...prev,
        cards: [...prev.cards, finalized],
      }));
      showToast?.(`Added spotlight for ${finalized.professorName}`);
    } else {
      setSpotlightData((prev) => ({
        ...prev,
        cards: prev.cards.map((c) => (c.id === finalized.id ? finalized : c)),
      }));
      showToast?.(`Updated spotlight for ${finalized.professorName}`);
    }

    setIsSpotlightModalOpen(false);
  };

  // ================= TRIBUTES CATALOG METHODS =================

  // Open modal to add a tribute chronicle
  const handleOpenAddTributeModal = () => {
    const newTribute: Partial<StaffTributePost> = {
      id: `tribute-${Date.now()}`,
      professorName: "",
      professorTitle: "Professor & Academic Mentor",
      department: "Department of Computer Science & Engineering",
      collegeId: "ppgit",
      collegeName: "PPG Institute of Technology",
      authorName: "",
      authorBatch: "B.Tech '22",
      authorDegree: "B.Tech Information Technology",
      authorCompany: "Software Engineer",
      authorInitials: "AL",
      tributeStory: "",
      throwbackPhotoUrl: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop&q=80",
      celebrationCount: 150,
      userCelebrated: false,
      date: "Today",
      tags: ["Engineering", "Mentorship"],
      approvalStatus: "approved",
    };
    setEditingTribute(newTribute);
    setIsAddTributeMode(true);
    setIsTributeModalOpen(true);
  };

  // Open modal to edit a tribute chronicle
  const handleOpenEditTributeModal = (trib: StaffTributePost) => {
    setEditingTribute({ ...trib });
    setIsAddTributeMode(false);
    setIsTributeModalOpen(true);
  };

  // Handle Tribute Photo Upload
  const handleTributePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingTribute) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      alert(validation.error || "Invalid image file");
      return;
    }

    setIsUploadingTributePhoto(true);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setEditingTribute((prev) => ({ ...prev, throwbackPhotoUrl: reader.result as string }));
        showToast?.("Tribute photo uploaded successfully!");
      }
      setIsUploadingTributePhoto(false);
    };
    reader.onerror = () => {
      alert("Failed to read image file.");
      setIsUploadingTributePhoto(false);
    };
    reader.readAsDataURL(file);
  };

  // Save Tribute from Modal
  const handleSaveModalTribute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTribute) return;

    if (!editingTribute.professorName?.trim()) {
      alert("Please provide the professor's name.");
      return;
    }
    if (!editingTribute.authorName?.trim()) {
      alert("Please provide the student author name.");
      return;
    }
    if (!editingTribute.tributeStory?.trim()) {
      alert("Please provide the tribute story or memory.");
      return;
    }

    const finalInitials =
      editingTribute.authorInitials?.trim() ||
      (editingTribute.authorName || "AL")
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

    const finalized: StaffTributePost = {
      id: editingTribute.id || `tribute-${Date.now()}`,
      professorName: editingTribute.professorName.trim(),
      professorTitle: editingTribute.professorTitle || "Professor & Academic Mentor",
      department: editingTribute.department || "Engineering",
      collegeId: editingTribute.collegeId || "ppgit",
      collegeName: editingTribute.collegeName || "PPG Institute of Technology",
      authorName: editingTribute.authorName.trim(),
      authorBatch: editingTribute.authorBatch || "Alumnus",
      authorDegree: editingTribute.authorDegree || "B.Tech",
      authorCompany: editingTribute.authorCompany || "Alumni",
      authorInitials: finalInitials,
      tributeStory: editingTribute.tributeStory.trim(),
      throwbackPhotoUrl: editingTribute.throwbackPhotoUrl || "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop&q=80",
      celebrationCount: typeof editingTribute.celebrationCount === "number" ? editingTribute.celebrationCount : 150,
      userCelebrated: editingTribute.userCelebrated ?? false,
      date: editingTribute.date || "Today",
      tags: Array.isArray(editingTribute.tags) ? editingTribute.tags : ["Mentorship"],
      approvalStatus: editingTribute.approvalStatus || "approved",
    };

    if (isAddTributeMode) {
      addStoredTribute(finalized);
      setTributesList((prev) => [finalized, ...prev]);
      showToast?.(`Published tribute for Prof. ${finalized.professorName}`);
    } else {
      updateStoredTribute(finalized);
      setTributesList((prev) => prev.map((t) => (t.id === finalized.id ? finalized : t)));
      showToast?.(`Updated tribute for Prof. ${finalized.professorName}`);
    }

    try {
      await saveTributeToSupabase(finalized);
    } catch {}

    setIsTributeModalOpen(false);
  };

  // Delete Tribute
  const handleDeleteTribute = async (id: string, name: string) => {
    if (!window.confirm(`Delete tribute for Prof. "${name}" permanently?`)) return;

    deleteStoredTribute(id);
    setTributesList((prev) => prev.filter((t) => t.id !== id));
    try {
      await deleteTributeFromSupabase(id);
    } catch {}
    showToast?.(`Deleted tribute for Prof. ${name}.`);
  };

  // Filtered Chronicles Catalog
  const filteredCatalog = useMemo(() => {
    let list = [...tributesList];

    if (catalogStatusFilter === "approved") {
      list = list.filter((t) => !t.approvalStatus || t.approvalStatus === "approved");
    } else if (catalogStatusFilter === "pending") {
      list = list.filter((t) => t.approvalStatus === "pending");
    } else if (catalogStatusFilter === "rejected") {
      list = list.filter((t) => t.approvalStatus === "rejected");
    }

    if (catalogCollegeFilter !== "all") {
      list = list.filter((t) => t.collegeId === catalogCollegeFilter);
    }

    if (catalogSearch.trim()) {
      const q = catalogSearch.toLowerCase();
      list = list.filter(
        (t) =>
          t.professorName.toLowerCase().includes(q) ||
          t.authorName.toLowerCase().includes(q) ||
          t.department.toLowerCase().includes(q) ||
          t.tributeStory.toLowerCase().includes(q)
      );
    }

    return list;
  }, [tributesList, catalogStatusFilter, catalogCollegeFilter, catalogSearch]);

  const pendingCount = tributesList.filter((t) => t.approvalStatus === "pending").length;
  const approvedCount = tributesList.filter((t) => !t.approvalStatus || t.approvalStatus === "approved").length;

  // Save All Changes (Hero Spotlight + All Tributes)
  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      // 1. Save spotlight data to localStorage & API
      saveStoredFacultySpotlight(spotlightData);
      await fetch(withBasePath("/api/faculty-spotlight"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(spotlightData),
      });

      // 2. Save tributes to localStorage & Supabase
      saveStoredTributes(tributesList);
      await Promise.all(
        tributesList.map((t) => saveTributeToSupabase(t).catch(() => {}))
      );

      // 3. Fire celebration confetti & toast
      fireCelebrationConfetti();
      showToast?.("Faculty Tributes & Spotlight configuration saved successfully!");
    } catch (err) {
      console.error("Save error:", err);
      showToast?.("Saved locally. Database sync may be offline.");
    } finally {
      setIsSaving(false);
    }
  };

  // Reset to default
  const handleResetDefaults = async () => {
    if (!window.confirm("Restore default faculty tributes and hero spotlight? Any custom changes will be reverted.")) {
      return;
    }

    setSpotlightData(DEFAULT_FACULTY_SPOTLIGHT);
    setTributesList(STAFF_TRIBUTES);
    saveStoredFacultySpotlight(DEFAULT_FACULTY_SPOTLIGHT);
    saveStoredTributes(STAFF_TRIBUTES);

    try {
      await fetch(withBasePath("/api/faculty-spotlight"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(DEFAULT_FACULTY_SPOTLIGHT),
      });
    } catch {}

    showToast?.("Restored default faculty tributes and spotlight configuration.");
  };

  // Active spotlight cards for preview
  const previewCards = useMemo(() => {
    const list = spotlightData.cards.filter((c) => c.isActive !== false);
    return list.length > 0 ? list : DEFAULT_FACULTY_SPOTLIGHT.cards;
  }, [spotlightData.cards]);

  const currentPreviewCard = previewCards[previewIndex % Math.max(1, previewCards.length)] || previewCards[0];

  return (
    <div className="space-y-6">
      {/* ============================================================ */}
      {/* 1. TOP HEADER & MAIN ACTION BAR                              */}
      {/* ============================================================ */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-[#220d11] text-white shadow-xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#892C30] to-rose-700 flex items-center justify-center text-white shadow-lg shrink-0 border border-white/20">
            <Heart className="w-6 h-6 fill-white" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-xl font-bold font-serif text-white tracking-tight">
                Faculty Tributes & Spotlight Management
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#892C30] text-rose-200 border border-rose-500/30">
                100% Editable
              </span>
            </div>
            <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
              Complete control over the Hero section, professor spotlight carousel, celebration likes, gratitude letters, and student memorial chronicles.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full md:w-auto">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 hover:text-white border border-white/15 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            title="Restore default faculty tributes and settings"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <a
            href={withBasePath("/tributes")}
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
          onClick={() => setActiveSubTab("spotlight")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === "spotlight"
              ? "bg-[#892C30] text-white shadow-md shadow-[#892C30]/20"
              : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>Hero & Spotlight Carousel</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 font-mono">
            {spotlightData.cards.length}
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
          <Heart className="w-4 h-4 text-amber-300" />
          <span>Tribute Chronicles Catalog</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 font-mono">
            {tributesList.length}
          </span>
          {pendingCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-400 text-amber-950 font-extrabold animate-pulse">
              {pendingCount}
            </span>
          )}
        </button>
      </div>

      {/* ============================================================ */}
      {/* 3. SUB-TAB 1: HERO & SPOTLIGHT CAROUSEL                      */}
      {/* ============================================================ */}
      {activeSubTab === "spotlight" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          
          {/* LEFT 7 COLS: FORM CONTROLS & CAROUSEL CARDS */}
          <div className="xl:col-span-7 space-y-6">

            {/* A. Master Visibility Card */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    spotlightData.isVisible !== false
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {spotlightData.isVisible !== false ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Faculty Spotlight Hero Section Display
                  </h3>
                  <p className="text-xs text-slate-500">
                    {spotlightData.isVisible !== false
                      ? "Spotlight hero is currently visible on the live /tributes page."
                      : "Spotlight hero is currently hidden from the public website."}
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={spotlightData.isVisible !== false}
                  onChange={(e) => updateSectionField("isVisible", e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#892C30]"></div>
              </label>
            </div>

            {/* B. Editorial Masthead & Headlines */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <div className="w-8 h-8 rounded-lg bg-[#892C30]/10 text-[#892C30] flex items-center justify-center font-bold text-xs">
                  01
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Editorial Typography & Headlines
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Configure the emotional narrative, headline prefix, highlight, and CTAs.
                  </p>
                </div>
              </div>

              {/* Eyebrow Badge */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Living Archive Eyebrow Badge
                </label>
                <input
                  type="text"
                  value={spotlightData.badgeText}
                  onChange={(e) => updateSectionField("badgeText", e.target.value)}
                  placeholder="e.g. The Living Archive of Mentorship, Gratitude & Classroom Wisdom"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#892C30]"
                />
              </div>

              {/* 2-Part Headline */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Headline Prefix (Bold Serif)
                  </label>
                  <input
                    type="text"
                    value={spotlightData.headlinePrefix}
                    onChange={(e) => updateSectionField("headlinePrefix", e.target.value)}
                    placeholder="Honoring the Professors Who"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 font-serif font-bold focus:outline-none focus:border-[#892C30]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#892C30]">
                    Headline Highlight (Crimson Italic)
                  </label>
                  <input
                    type="text"
                    value={spotlightData.headlineHighlight}
                    onChange={(e) => updateSectionField("headlineHighlight", e.target.value)}
                    placeholder="Believed in Us First."
                    className="w-full px-3 py-2 rounded-xl border border-[#892C30]/40 bg-rose-50/30 text-xs text-[#892C30] font-serif italic focus:outline-none focus:border-[#892C30]"
                  />
                </div>
              </div>

              {/* Headline Rendered Preview */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <span className="text-[10px] font-mono text-slate-400 block mb-0.5">Rendered Headline:</span>
                <p className="font-sans font-extrabold text-slate-900 text-sm">
                  {spotlightData.headlinePrefix}{" "}
                  <span className="font-serif italic font-normal text-[#892C30]">
                    {spotlightData.headlineHighlight}
                  </span>
                </p>
              </div>

              {/* Description Narrative */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Narrative Description
                </label>
                <textarea
                  rows={3}
                  value={spotlightData.description}
                  onChange={(e) => updateSectionField("description", e.target.value)}
                  placeholder="Behind every successful PPG engineer, tech founder, and research scholar stands a professor..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 leading-relaxed focus:outline-none focus:border-[#892C30]"
                />
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Primary Button Text & Href</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={spotlightData.primaryCtaText}
                      onChange={(e) => updateSectionField("primaryCtaText", e.target.value)}
                      placeholder="Write a Faculty Tribute Story"
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-900"
                    />
                    <input
                      type="text"
                      value={spotlightData.primaryCtaHref}
                      onChange={(e) => updateSectionField("primaryCtaHref", e.target.value)}
                      placeholder="/tributes"
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-mono text-slate-700"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Secondary Button Text & Href</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={spotlightData.secondaryCtaText}
                      onChange={(e) => updateSectionField("secondaryCtaText", e.target.value)}
                      placeholder="Browse All Chronicles"
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-900"
                    />
                    <input
                      type="text"
                      value={spotlightData.secondaryCtaHref}
                      onChange={(e) => updateSectionField("secondaryCtaHref", e.target.value)}
                      placeholder="/tributes#chronicles"
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-mono text-slate-700"
                    />
                  </div>
                </div>
              </div>

              {/* Micro-Stats Proof Row */}
              <div className="pt-3 border-t border-slate-100">
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Proof Statistics Counters
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">Stat 01</span>
                    <input
                      type="text"
                      value={spotlightData.stat1Number}
                      onChange={(e) => updateSectionField("stat1Number", e.target.value)}
                      placeholder="120+"
                      className="w-full font-mono font-bold text-xs bg-white px-2 py-1 rounded-lg border border-slate-200 text-slate-900"
                    />
                    <input
                      type="text"
                      value={spotlightData.stat1Label}
                      onChange={(e) => updateSectionField("stat1Label", e.target.value)}
                      placeholder="Professors Honored"
                      className="w-full text-[11px] bg-white px-2 py-1 rounded-lg border border-slate-200 text-slate-600"
                    />
                  </div>

                  <div className="p-3 rounded-2xl bg-rose-50/40 border border-rose-200/60 space-y-1.5">
                    <span className="text-[10px] font-mono font-bold text-[#892C30] uppercase">Stat 02</span>
                    <input
                      type="text"
                      value={spotlightData.stat2Number}
                      onChange={(e) => updateSectionField("stat2Number", e.target.value)}
                      placeholder="4,200+"
                      className="w-full font-mono font-bold text-xs bg-white px-2 py-1 rounded-lg border border-rose-200 text-[#892C30]"
                    />
                    <input
                      type="text"
                      value={spotlightData.stat2Label}
                      onChange={(e) => updateSectionField("stat2Label", e.target.value)}
                      placeholder="Gratitude Letters"
                      className="w-full text-[11px] bg-white px-2 py-1 rounded-lg border border-rose-200 text-slate-600"
                    />
                  </div>

                  <div className="p-3 rounded-2xl bg-amber-50/40 border border-amber-200/60 space-y-1.5">
                    <span className="text-[10px] font-mono font-bold text-amber-700 uppercase">Stat 03</span>
                    <input
                      type="text"
                      value={spotlightData.stat3Number}
                      onChange={(e) => updateSectionField("stat3Number", e.target.value)}
                      placeholder="Est. 2008"
                      className="w-full font-mono font-bold text-xs bg-white px-2 py-1 rounded-lg border border-amber-200 text-amber-700"
                    />
                    <input
                      type="text"
                      value={spotlightData.stat3Label}
                      onChange={(e) => updateSectionField("stat3Label", e.target.value)}
                      placeholder="Saravanampatti Heritage"
                      className="w-full text-[11px] bg-white px-2 py-1 rounded-lg border border-amber-200 text-slate-600"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* C. Spotlight Carousel Cards Manager */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#892C30]/10 text-[#892C30] flex items-center justify-center font-bold text-xs">
                    02
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Spotlight Carousel Cards ({spotlightData.cards.length})
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Reorder slides, edit professor profiles, photos, quotes, and likes counter.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleOpenAddCardModal}
                  className="px-3 py-1.5 rounded-xl bg-[#892C30] hover:bg-[#6E1E22] text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-300" />
                  <span>Add Card</span>
                </button>
              </div>

              {/* Cards List in Order */}
              <div className="space-y-3">
                {spotlightData.cards.map((card, idx) => (
                  <div
                    key={card.id}
                    draggable
                    onDragStart={(e) => handleCardDragStart(e, card.id)}
                    onDragOver={handleCardDragOver}
                    onDrop={(e) => handleCardDrop(e, card.id)}
                    className="p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200 transition-all flex items-center justify-between gap-3 cursor-grab active:cursor-grabbing"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                      
                      <div className="w-8 h-8 rounded-xl bg-slate-900 text-amber-300 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </div>

                      <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-200 bg-slate-200">
                        <Image
                          src={withBasePath(card.photoUrl)}
                          alt={card.professorName}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {card.professorName}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            ({card.dossierNumber || `Dossier #${idx + 1}`})
                          </span>
                          {card.isActive === false && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] bg-slate-200 text-slate-600 font-bold">
                              Hidden
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                          {card.department} • Dedicated by <strong>{card.authorName}</strong>
                        </p>
                        
                        {/* Likes counter row */}
                        <div className="flex items-center gap-2 mt-1">
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600">
                            <Heart className="w-3 h-3 fill-rose-600" />
                            <span>{card.celebrationCount} likes</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Controls: Reorder, Active toggle, Edit, Delete */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMoveCard(idx, "up")}
                        disabled={idx === 0}
                        className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-200 disabled:opacity-30 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
                        title="Move slide earlier"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMoveCard(idx, "down")}
                        disabled={idx === spotlightData.cards.length - 1}
                        className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-200 disabled:opacity-30 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
                        title="Move slide later"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleCardActive(card.id)}
                        className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                          card.isActive !== false
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-white text-slate-400"
                        }`}
                        title={card.isActive !== false ? "Card visible" : "Card hidden"}
                      >
                        {card.isActive !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenEditCardModal(card)}
                        className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-[#892C30] hover:text-white flex items-center justify-center text-slate-600 transition-colors cursor-pointer ml-1"
                        title="Edit professor card"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteCard(card.id)}
                        className="w-7 h-7 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-600 hover:text-white flex items-center justify-center text-rose-600 transition-colors cursor-pointer"
                        title="Remove from spotlight"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT 5 COLS: INTERACTIVE LIVE FRONTEND SPLIT HERO PREVIEW */}
          <div className="xl:col-span-5 sticky top-6 space-y-4">
            <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#892C30]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Live Tributes Hero Preview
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
              className={`mx-auto transition-all duration-300 rounded-3xl overflow-hidden border border-slate-300 shadow-2xl bg-gradient-to-br from-[#FFFDF9] via-[#FAF8F5] to-amber-50/30 p-5 ${
                previewMode === "mobile" ? "max-w-[390px]" : "w-full"
              }`}
            >
              <div className="space-y-4">
                {/* Eyebrow */}
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-amber-200/80 shadow-2xs">
                  <Heart className="w-3 h-3 text-[#892C30] fill-[#892C30]" />
                  <span className="text-[10px] font-bold text-amber-950 truncate">
                    {spotlightData.badgeText}
                  </span>
                </div>

                {/* Headline */}
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F172A] leading-tight">
                  {spotlightData.headlinePrefix}{" "}
                  <span className="font-serif italic font-normal text-[#892C30]">
                    {spotlightData.headlineHighlight}
                  </span>
                </h1>

                {/* Narrative Description */}
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {spotlightData.description}
                </p>

                {/* Featured Quote Box */}
                {currentPreviewCard && (
                  <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-50/80 via-white to-rose-50/60 border border-amber-200/80">
                    <div className="flex items-start gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#892C30] to-[#BA382C] text-white flex items-center justify-center shrink-0">
                        <Quote className="w-4 h-4 text-amber-300" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-slate-700 italic line-clamp-2">
                          &ldquo;{currentPreviewCard.quoteText}&rdquo;
                        </p>
                        <span className="text-[10px] font-bold text-[#892C30] block mt-1 truncate">
                          — Dedicated to {currentPreviewCard.professorName} by {currentPreviewCard.authorName}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* CTA Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    className="px-3.5 py-2 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-[#892C30] to-[#BA382C] flex items-center gap-1.5 shadow-sm"
                  >
                    <Heart className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                    <span>{spotlightData.primaryCtaText}</span>
                  </button>
                  <span className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold">
                    {spotlightData.secondaryCtaText}
                  </span>
                </div>

                {/* Proof Micro-Stats */}
                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-200/80 text-left">
                  <div>
                    <div className="text-sm font-black text-[#0F172A] font-mono">
                      {spotlightData.stat1Number}
                    </div>
                    <div className="text-[9px] text-slate-500 leading-tight">
                      {spotlightData.stat1Label}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-black text-[#892C30] font-mono">
                      {spotlightData.stat2Number}
                    </div>
                    <div className="text-[9px] text-slate-500 leading-tight">
                      {spotlightData.stat2Label}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-black text-amber-600 font-mono">
                      {spotlightData.stat3Number}
                    </div>
                    <div className="text-[9px] text-slate-500 leading-tight">
                      {spotlightData.stat3Label}
                    </div>
                  </div>
                </div>

                {/* Right Card in Hero */}
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1">
                      <BookOpen className="w-3 h-3 text-[#892C30]" />
                      Faculty Spotlight
                    </span>

                    {/* Prev / Next controls */}
                    {previewCards.length > 1 && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setPreviewIndex((p) => (p > 0 ? p - 1 : previewCards.length - 1))}
                          className="w-6 h-6 rounded border border-slate-200 bg-white hover:bg-[#892C30] hover:text-white flex items-center justify-center text-xs transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-3 h-3" />
                        </button>
                        <span className="text-[10px] font-mono font-bold text-slate-500 px-1">
                          {(previewIndex % previewCards.length) + 1}/{previewCards.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => setPreviewIndex((p) => (p + 1) % previewCards.length)}
                          className="w-6 h-6 rounded border border-slate-200 bg-white hover:bg-[#892C30] hover:text-white flex items-center justify-center text-xs transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Spotlight Card Body */}
                  {currentPreviewCard && (
                    <div className="relative rounded-2xl overflow-hidden min-h-[260px] bg-slate-900 flex flex-col justify-end p-4 text-white shadow-xl border border-slate-700">
                      <Image
                        src={withBasePath(currentPreviewCard.photoUrl)}
                        alt={currentPreviewCard.professorName}
                        fill
                        sizes="350px"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/25" />

                      {/* Top Badges */}
                      <div className="absolute top-3 inset-x-3 flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-[#892C30] text-white">
                          {currentPreviewCard.collegeName || "PPGIT"}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-black/60 text-amber-300 border border-amber-300/30">
                          {currentPreviewCard.dossierNumber || `Dossier #${previewIndex + 1}`}
                        </span>
                      </div>

                      <div className="relative z-10 space-y-1.5">
                        <span className="text-[10px] font-bold text-amber-300 font-mono block">
                          {currentPreviewCard.department}
                        </span>
                        <h4 className="text-base font-bold font-serif leading-snug">
                          {currentPreviewCard.professorName}
                        </h4>
                        <p className="text-[10px] text-slate-300 truncate">
                          {currentPreviewCard.professorTitle}
                        </p>

                        <div className="p-2 rounded-xl bg-white/10 backdrop-blur-xs border border-white/10">
                          <p className="text-[11px] text-slate-200 italic line-clamp-2">
                            &ldquo;{currentPreviewCard.quoteText}&rdquo;
                          </p>
                        </div>

                        {/* Card Footer with Likes */}
                        <div className="pt-2 border-t border-white/15 flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-[10px]">
                            <span className="font-bold">{currentPreviewCard.authorName}</span>
                            <span className="text-slate-400">({currentPreviewCard.authorBatch})</span>
                          </div>

                          <div className="flex items-center gap-1 text-[11px] font-bold text-rose-400">
                            <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-400" />
                            <span>{currentPreviewCard.celebrationCount}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500 px-1">
                    <span className="inline-flex items-center gap-1">
                      <Award className="w-3 h-3 text-amber-600" />
                      <span>Decennial Teaching Excellence</span>
                    </span>
                    <span>Saravanampatti Campus Ground</span>
                  </div>
                </div>

              </div>
            </div>
          </div>

        </div>
      )}

      {/* ============================================================ */}
      {/* 4. SUB-TAB 2: TRIBUTE CHRONICLES CATALOG (FULL CRUD)         */}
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
                All Tributes ({tributesList.length})
              </button>
              <button
                type="button"
                onClick={() => setCatalogStatusFilter("pending")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  catalogStatusFilter === "pending"
                    ? "bg-amber-600 text-white shadow-md shadow-amber-950/40"
                    : "bg-white text-amber-800 border border-amber-300 hover:bg-amber-50"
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
                onClick={() => setCatalogStatusFilter("approved")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  catalogStatusFilter === "approved"
                    ? "bg-[#892C30] text-white shadow-xs"
                    : "bg-white text-slate-700 hover:text-slate-900 border border-slate-300 hover:bg-slate-50"
                }`}
              >
                Published Live ({approvedCount})
              </button>
              <button
                type="button"
                onClick={() => setCatalogStatusFilter("rejected")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  catalogStatusFilter === "rejected"
                    ? "bg-rose-600 text-white shadow-md shadow-rose-950/40"
                    : "bg-white text-rose-700 border border-rose-300 hover:bg-rose-50"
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
                  placeholder="Search professor or author..."
                  className="pl-8 pr-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#892C30] w-48 sm:w-64"
                />
              </div>

              <button
                type="button"
                onClick={handleOpenAddTributeModal}
                className="px-3.5 py-1.5 rounded-xl bg-[#892C30] hover:bg-[#6E1E22] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5 text-amber-300" />
                <span>Add Tribute</span>
              </button>
            </div>
          </div>

          {/* Chronicles Grid */}
          {filteredCatalog.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-white border border-slate-200 text-slate-500">
              <Heart className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">No faculty tributes match this view.</p>
              <p className="text-xs text-slate-400 mt-1">Try clearing filters or add a new tribute story.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredCatalog.map((trib) => {
                const isSpotlighted = spotlightData.cards.some(
                  (c) => c.professorName.toLowerCase() === trib.professorName.toLowerCase()
                );

                return (
                  <div
                    key={trib.id}
                    className={`p-5 rounded-3xl border shadow-md flex flex-col justify-between gap-4 transition-all ${
                      trib.approvalStatus === "pending"
                        ? "bg-amber-50/50 border-amber-300 ring-1 ring-amber-300"
                        : trib.approvalStatus === "rejected"
                        ? "bg-rose-50/40 border-rose-200 opacity-80"
                        : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="space-y-3">
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold font-mono uppercase bg-slate-100 text-slate-700 border border-slate-200">
                            {trib.collegeName || "PPGIT"}
                          </span>

                          {isSpotlighted && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md border border-amber-200">
                              <Star className="w-3 h-3 text-amber-600 fill-amber-500" /> In Spotlight
                            </span>
                          )}
                        </div>

                        {trib.approvalStatus === "pending" ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md border border-amber-300">
                            <Clock className="w-3 h-3" /> Pending Verification
                          </span>
                        ) : trib.approvalStatus === "rejected" ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-md border border-rose-300">
                            <X className="w-3 h-3" /> Rejected
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-300">
                            <CheckCircle2 className="w-3 h-3" /> Live on Wall
                          </span>
                        )}
                      </div>

                      {/* Professor Header & Photo */}
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-2xl overflow-hidden shrink-0 border border-slate-200 bg-slate-200">
                          <Image
                            src={withBasePath(trib.throwbackPhotoUrl || "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop&q=80")}
                            alt={trib.professorName}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold font-serif text-slate-900 leading-snug">
                            Tribute to: {trib.professorName}
                          </h3>
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {trib.professorTitle} • {trib.department}
                          </p>
                        </div>
                      </div>

                      {/* Tribute Story Quote */}
                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                        <p className="text-xs text-slate-700 italic leading-relaxed line-clamp-3">
                          &ldquo;{trib.tributeStory}&rdquo;
                        </p>
                      </div>

                      {/* Author Card & Likes */}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#892C30] to-amber-500 flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                            {trib.authorInitials || "AL"}
                          </div>
                          <span className="font-semibold text-slate-900 truncate">
                            {trib.authorName}
                          </span>
                          <span className="text-[11px] text-slate-400">({trib.authorBatch})</span>
                        </div>

                        <div className="flex items-center gap-1 font-mono font-bold text-rose-600 text-[11px]">
                          <Heart className="w-3.5 h-3.5 fill-rose-600" />
                          <span>{trib.celebrationCount}</span>
                        </div>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {/* Promote to Spotlight */}
                        {!isSpotlighted && (
                          <button
                            type="button"
                            onClick={() => handlePromoteTributeToSpotlight(trib)}
                            className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold flex items-center gap-1 border border-amber-200 transition-colors cursor-pointer"
                            title="Promote this tribute to the hero spotlight carousel"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                            <span>Feature in Spotlight</span>
                          </button>
                        )}

                        {/* Edit Button */}
                        <button
                          type="button"
                          onClick={() => handleOpenEditTributeModal(trib)}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1 border border-slate-200 transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {trib.approvalStatus === "pending" && (
                          <>
                            <button
                              type="button"
                              onClick={async () => {
                                approveStoredTribute(trib.id);
                                const updated = { ...trib, approvalStatus: "approved" as const };
                                await saveTributeToSupabase(updated);
                                setTributesList((prev) => prev.map((t) => (t.id === trib.id ? updated : t)));
                                showToast?.(`Approved tribute for Prof. ${trib.professorName}`);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-[#892C30] hover:bg-[#6E1E22] text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-all cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                rejectStoredTribute(trib.id);
                                const updated = { ...trib, approvalStatus: "rejected" as const };
                                await saveTributeToSupabase(updated);
                                setTributesList((prev) => prev.map((t) => (t.id === trib.id ? updated : t)));
                                showToast?.(`Rejected tribute for Prof. ${trib.professorName}`);
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-bold flex items-center gap-1 border border-rose-200 transition-all cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          </>
                        )}

                        {(!trib.approvalStatus || trib.approvalStatus === "approved") && (
                          <button
                            type="button"
                            onClick={async () => {
                              rejectStoredTribute(trib.id);
                              const updated = { ...trib, approvalStatus: "rejected" as const };
                              await saveTributeToSupabase(updated);
                              setTributesList((prev) => prev.map((t) => (t.id === trib.id ? updated : t)));
                              showToast?.(`Unpublished tribute for Prof. ${trib.professorName}`);
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 text-xs font-medium border border-slate-200 transition-colors cursor-pointer"
                            title="Unpublish from live wall"
                          >
                            Unpublish
                          </button>
                        )}

                        {trib.approvalStatus === "rejected" && (
                          <button
                            type="button"
                            onClick={async () => {
                              approveStoredTribute(trib.id);
                              const updated = { ...trib, approvalStatus: "approved" as const };
                              await saveTributeToSupabase(updated);
                              setTributesList((prev) => prev.map((t) => (t.id === trib.id ? updated : t)));
                              showToast?.(`Re-approved tribute for Prof. ${trib.professorName}`);
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-xs font-bold border border-emerald-300 transition-colors cursor-pointer"
                          >
                            Re-approve
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteTribute(trib.id, trib.professorName)}
                          className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer transition-colors"
                          title="Delete tribute"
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
      {/* 5. ADD / EDIT SPOTLIGHT CARD MODAL                           */}
      {/* ============================================================ */}
      {isSpotlightModalOpen && editingCard && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-7 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#892C30] text-white flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-serif">
                    {isAddCardMode ? "Add Professor Spotlight Card" : "Edit Spotlight Card"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Configure professor profile, laboratory photo, quote, and celebration counter.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsSpotlightModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Auto-fill helper */}
            {isAddCardMode && tributesList.length > 0 && (
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-between gap-3 text-xs">
                <span className="font-semibold text-amber-900">
                  ⚡ Auto-fill from existing approved tribute:
                </span>
                <select
                  onChange={(e) => {
                    handleAutoFillFromTribute(e.target.value);
                  }}
                  defaultValue=""
                  className="px-2.5 py-1 rounded-xl border border-amber-300 bg-white text-xs font-semibold text-slate-700"
                >
                  <option value="" disabled>Select a tribute...</option>
                  {tributesList
                    .filter((t) => !t.approvalStatus || t.approvalStatus === "approved")
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        Prof. {t.professorName} (by {t.authorName})
                      </option>
                    ))}
                </select>
              </div>
            )}

            <form onSubmit={handleSaveModalCard} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Professor Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCard.professorName || ""}
                    onChange={(e) => setEditingCard({ ...editingCard, professorName: e.target.value })}
                    placeholder="e.g. Dr. K. Saravanan"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#892C30]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Academic Title / Role
                  </label>
                  <input
                    type="text"
                    value={editingCard.professorTitle || ""}
                    onChange={(e) => setEditingCard({ ...editingCard, professorTitle: e.target.value })}
                    placeholder="e.g. Professor & Dean of Academic Affairs"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#892C30]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Department
                  </label>
                  <input
                    type="text"
                    value={editingCard.department || ""}
                    onChange={(e) => setEditingCard({ ...editingCard, department: e.target.value })}
                    placeholder="e.g. Department of Computer Science & Engineering"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#892C30]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    College / Institution
                  </label>
                  <input
                    type="text"
                    value={editingCard.collegeName || ""}
                    onChange={(e) => setEditingCard({ ...editingCard, collegeName: e.target.value.toUpperCase() })}
                    placeholder="e.g. PPG INSTITUTE OF TECHNOLOGY"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 font-mono focus:outline-none focus:border-[#892C30]"
                  />
                </div>
              </div>

              {/* Featured Quote */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Featured Quote / Memory <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={editingCard.quoteText || ""}
                  onChange={(e) => setEditingCard({ ...editingCard, quoteText: e.target.value })}
                  placeholder="Memories of lab mentoring, encouragement, project guidance..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 leading-relaxed focus:outline-none focus:border-[#892C30]"
                />
              </div>

              {/* Photo Upload & URL */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <span className="text-xs font-bold text-slate-800 block">
                  Professor / Laboratory Photo
                </span>
                <div className="flex items-center gap-3">
                  <div className="relative w-16 h-14 rounded-xl overflow-hidden bg-slate-200 border border-slate-300 shrink-0">
                    <Image
                      src={withBasePath(editingCard.photoUrl || "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop&q=80")}
                      alt="Preview"
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>

                  <input
                    type="text"
                    value={editingCard.photoUrl || ""}
                    onChange={(e) => setEditingCard({ ...editingCard, photoUrl: e.target.value })}
                    placeholder="Image URL or upload local file..."
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  />

                  <label className="px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0 transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploadingPhoto ? "Uploading..." : "Upload Photo"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleSpotlightPhotoUpload}
                      className="sr-only"
                      disabled={isUploadingPhoto}
                    />
                  </label>
                </div>
              </div>

              {/* Author & Likes */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Dedicated by (Student)</label>
                  <input
                    type="text"
                    value={editingCard.authorName || ""}
                    onChange={(e) => setEditingCard({ ...editingCard, authorName: e.target.value })}
                    placeholder="e.g. Meenakshi Sridhar"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Student Batch</label>
                  <input
                    type="text"
                    value={editingCard.authorBatch || ""}
                    onChange={(e) => setEditingCard({ ...editingCard, authorBatch: e.target.value })}
                    placeholder="e.g. B.Tech IT '16"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Celebration Likes</label>
                  <input
                    type="number"
                    value={editingCard.celebrationCount ?? 150}
                    onChange={(e) => setEditingCard({ ...editingCard, celebrationCount: Number(e.target.value) || 0 })}
                    placeholder="198"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold text-rose-600"
                  />
                </div>
              </div>

              {/* Dossier & Visibility */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Archival Dossier Label</label>
                  <input
                    type="text"
                    value={editingCard.dossierNumber || ""}
                    onChange={(e) => setEditingCard({ ...editingCard, dossierNumber: e.target.value })}
                    placeholder="e.g. Archival Dossier #01"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                  />
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingCard.isActive !== false}
                      onChange={(e) => setEditingCard({ ...editingCard, isActive: e.target.checked })}
                      className="w-4 h-4 rounded text-[#892C30] focus:ring-[#892C30]"
                    />
                    <span className="text-xs font-bold text-slate-800">
                      Card is Active & Visible in Carousel
                    </span>
                  </label>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsSpotlightModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#892C30] hover:bg-[#6E1E22] text-white text-xs font-bold shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-amber-300" />
                  <span>{isAddCardMode ? "Add Spotlight Card" : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 6. ADD / EDIT TRIBUTE CHRONICLE MODAL                        */}
      {/* ============================================================ */}
      {isTributeModalOpen && editingTribute && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-7 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#892C30] text-white flex items-center justify-center">
                  <Heart className="w-5 h-5 text-amber-300 fill-amber-300" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-serif">
                    {isAddTributeMode ? "Write Faculty Tribute Chronicle" : "Edit Faculty Tribute Story"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Praise, classroom lessons, and gratitude letters penned to PPG faculty.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsTributeModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModalTribute} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Professor Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingTribute.professorName || ""}
                    onChange={(e) => setEditingTribute({ ...editingTribute, professorName: e.target.value })}
                    placeholder="e.g. Dr. K. Saravanan"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 font-bold focus:outline-none focus:border-[#892C30]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Academic Title</label>
                  <input
                    type="text"
                    value={editingTribute.professorTitle || ""}
                    onChange={(e) => setEditingTribute({ ...editingTribute, professorTitle: e.target.value })}
                    placeholder="e.g. Professor & Dean of Academic Affairs"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Department</label>
                  <input
                    type="text"
                    value={editingTribute.department || ""}
                    onChange={(e) => setEditingTribute({ ...editingTribute, department: e.target.value })}
                    placeholder="e.g. Computer Science & Engineering"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">College / Institution</label>
                  <input
                    type="text"
                    value={editingTribute.collegeName || ""}
                    onChange={(e) => setEditingTribute({ ...editingTribute, collegeName: e.target.value })}
                    placeholder="e.g. PPG Institute of Technology"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
                  />
                </div>
              </div>

              {/* Tribute Story */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Tribute Story / Gratitude Letter <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={editingTribute.tributeStory || ""}
                  onChange={(e) => setEditingTribute({ ...editingTribute, tributeStory: e.target.value })}
                  placeholder="Share the classroom memory, project guidance, or life lesson..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 leading-relaxed font-serif focus:outline-none focus:border-[#892C30]"
                />
              </div>

              {/* Throwback Photo Upload */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <span className="text-xs font-bold text-slate-800 block">
                  Throwback / Memorial Photo
                </span>
                <div className="flex items-center gap-3">
                  <div className="relative w-16 h-14 rounded-xl overflow-hidden bg-slate-200 border border-slate-300 shrink-0">
                    <Image
                      src={withBasePath(editingTribute.throwbackPhotoUrl || "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop&q=80")}
                      alt="Tribute Preview"
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>

                  <input
                    type="text"
                    value={editingTribute.throwbackPhotoUrl || ""}
                    onChange={(e) => setEditingTribute({ ...editingTribute, throwbackPhotoUrl: e.target.value })}
                    placeholder="Image URL or upload local file..."
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  />

                  <label className="px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0 transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploadingTributePhoto ? "Uploading..." : "Upload Photo"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleTributePhotoUpload}
                      className="sr-only"
                      disabled={isUploadingTributePhoto}
                    />
                  </label>
                </div>
              </div>

              {/* Student Author Details */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <span className="text-xs font-bold text-slate-800 block">
                  Student Author Attribution
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">Author Name</label>
                    <input
                      type="text"
                      required
                      value={editingTribute.authorName || ""}
                      onChange={(e) => setEditingTribute({ ...editingTribute, authorName: e.target.value })}
                      placeholder="e.g. Meenakshi Sridhar"
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">Graduating Batch</label>
                    <input
                      type="text"
                      value={editingTribute.authorBatch || ""}
                      onChange={(e) => setEditingTribute({ ...editingTribute, authorBatch: e.target.value })}
                      placeholder="e.g. B.Tech IT '16"
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">Degree & Branch</label>
                    <input
                      type="text"
                      value={editingTribute.authorDegree || ""}
                      onChange={(e) => setEditingTribute({ ...editingTribute, authorDegree: e.target.value })}
                      placeholder="e.g. B.Tech Information Tech"
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Likes & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Celebration Likes</label>
                  <input
                    type="number"
                    value={editingTribute.celebrationCount ?? 150}
                    onChange={(e) => setEditingTribute({ ...editingTribute, celebrationCount: Number(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold text-rose-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Approval Status</label>
                  <select
                    value={editingTribute.approvalStatus || "approved"}
                    onChange={(e) =>
                      setEditingTribute({
                        ...editingTribute,
                        approvalStatus: e.target.value as "approved" | "pending" | "rejected",
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800"
                  >
                    <option value="approved">Published Live on Wall</option>
                    <option value="pending">Pending Verification</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsTributeModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#892C30] hover:bg-[#6E1E22] text-white text-xs font-bold shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-amber-300" />
                  <span>{isAddTributeMode ? "Publish Tribute" : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

