"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Sparkles,
  ShieldCheck,
  GraduationCap,
  MapPin,
  Star,
  ArrowRight,
  UserPlus,
  RotateCcw,
  Upload,
  Link as LinkIcon,
  ExternalLink,
  Search,
  CheckCircle2,
  X,
  Eye,
  EyeOff,
  Trash2,
  Edit2,
  ArrowUp,
  ArrowDown,
  Clock,
  Sliders,
  Check,
  Building2,
  Plus,
  Save,
  Tag,
  Monitor,
  Smartphone,
  Layers,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  AlumniProfile,
  FeaturedAlumniHero,
  HeroData,
} from "@/types/alumnex";
import {
  DEFAULT_FEATURED_ALUMNI_HERO,
  getStoredHero,
  saveStoredHero,
  getStoredAlumni,
  saveStoredAlumni,
  addStoredAlumnus,
  updateStoredAlumnus,
  deleteStoredAlumnus,
  approveStoredAlumnus,
  rejectStoredAlumnus,
  getStoredDirectoryDomains,
  saveStoredDirectoryDomains,
  DEFAULT_DIRECTORY_DOMAINS,
  DATA_SYNC_EVENT,
} from "@/lib/adminDataStore";
import {
  fetchAlumniFromSupabase,
  saveAlumniToSupabase,
  deleteAlumniFromSupabase,
  saveHeroToSupabase,
} from "@/services/supabaseSync";
import { COLLEGES_DATA } from "@/data/mockData";
import { withBasePath } from "@/lib/basePath";
import { validateImageFile } from "@/lib/imageUtils";
import { fireCelebrationConfetti } from "@/lib/confetti";

interface DirectoryPageManagementPanelProps {
  showToast?: (message: string) => void;
}

type DirectoryAdminTab = "hero" | "records" | "carousel" | "filters";

export const DirectoryPageManagementPanel: React.FC<DirectoryPageManagementPanelProps> = ({
  showToast,
}) => {
  const [activeTab, setActiveTab] = useState<DirectoryAdminTab>("hero");
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // ---------------- 1. Hero Spotlight State ----------------
  const [heroConfig, setHeroConfig] = useState<FeaturedAlumniHero>(DEFAULT_FEATURED_ALUMNI_HERO);

  // ---------------- 2. Alumni Directory State ----------------
  const [alumniList, setAlumniList] = useState<AlumniProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "approved" | "pending" | "rejected">("all");
  const [collegeFilter, setCollegeFilter] = useState("all");
  const [domainFilter, setDomainFilter] = useState("all");

  // ---------------- 3. Domains & Categories State ----------------
  const [domainList, setDomainList] = useState<string[]>(DEFAULT_DIRECTORY_DOMAINS);
  const [newDomainInput, setNewDomainInput] = useState("");

  // ---------------- 4. Modal States ----------------
  const [isAlumniModalOpen, setIsAlumniModalOpen] = useState(false);
  const [editingAlumni, setEditingAlumni] = useState<AlumniProfile | null>(null);

  // Alumni Form Fields
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formRole, setFormRole] = useState("");
  const [formCompany, setFormCompany] = useState("");
  const [formDegree, setFormDegree] = useState("B.E. Computer Science & Engineering");
  const [formBatch, setFormBatch] = useState("2023");
  const [formCollege, setFormCollege] = useState("PPG Institute of Technology");
  const [formDomain, setFormDomain] = useState("DeepTech / AI");
  const [formLocation, setFormLocation] = useState("Coimbatore, Tamil Nadu");
  const [formAvatar, setFormAvatar] = useState("");
  const [formBio, setFormBio] = useState("");
  const [formStarRating, setFormStarRating] = useState(7.0);
  const [formApprovalStatus, setFormApprovalStatus] = useState<"approved" | "pending" | "rejected">("approved");
  const [formIsModalUploading, setFormIsModalUploading] = useState(false);

  // Load initial data
  useEffect(() => {
    // 1. Hero configuration
    try {
      const storedHero = getStoredHero();
      if (storedHero?.featuredAlumniHero) {
        setHeroConfig({
          ...DEFAULT_FEATURED_ALUMNI_HERO,
          ...storedHero.featuredAlumniHero,
        });
      }
    } catch {}

    // 2. Local alumni records
    const localAlumni = getStoredAlumni();
    setAlumniList(localAlumni);

    // 3. Domains
    setDomainList(getStoredDirectoryDomains());

    // 4. Fresh fetch from Supabase
    fetchAlumniFromSupabase(undefined, "all").then((live) => {
      if (live && live.length > 0) {
        setAlumniList(live);
      }
    });

    const handleSync = () => {
      setAlumniList(getStoredAlumni());
      const sh = getStoredHero();
      if (sh?.featuredAlumniHero) {
        setHeroConfig((prev) => ({ ...prev, ...sh.featuredAlumniHero }));
      }
      setDomainList(getStoredDirectoryDomains());
    };

    window.addEventListener(DATA_SYNC_EVENT, handleSync);
    window.addEventListener("alumnex_directory_updated", handleSync);
    window.addEventListener("storage", handleSync);

    return () => {
      window.removeEventListener(DATA_SYNC_EVENT, handleSync);
      window.removeEventListener("alumnex_directory_updated", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // Update a single field in heroConfig
  const updateHeroField = <K extends keyof FeaturedAlumniHero>(
    field: K,
    value: FeaturedAlumniHero[K]
  ) => {
    setHeroConfig((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Quick Pre-Fill / Promote into Hero Spotlight
  const handlePromoteToHero = (alum: AlumniProfile) => {
    const updated: FeaturedAlumniHero = {
      ...heroConfig,
      alumniName: alum.name,
      alumniRole: alum.currentRole || "Alumnus",
      alumniCompany: alum.company || "PPG Alumni Network",
      alumniBatch: alum.batchYear || "2023",
      description:
        alum.bio ||
        (alum.endorsement && alum.endorsement.quote) ||
        `${alum.name} graduated from ${alum.collegeShort || "PPGIT"} in ${alum.batchYear} and currently works as ${alum.currentRole} at ${alum.company}. Open to alumni networking and student mentorship.`,
      degree: alum.degree || "B.E. Computer Science & Engineering",
      location: alum.location || "Coimbatore, Tamil Nadu",
      rating: `${(alum.starRating || 7.0).toFixed(1)}/10.0 Rating`,
      profileImage: alum.avatarUrl || heroConfig.profileImage,
      badgeText: alum.collegeName ? alum.collegeName.toUpperCase() : heroConfig.badgeText,
      primaryCtaHref: `/directory`,
    };

    // Ensure this alumnus is also placed first in the carousel list
    const currentCarousel = heroConfig.featuredAlumniIds || [];
    const filteredCarousel = currentCarousel.filter((id) => id !== alum.id);
    updated.featuredAlumniIds = [alum.id, ...filteredCarousel];

    setHeroConfig(updated);
    showToast?.(`Featured ${alum.name} in Directory Hero Spotlight!`);
  };

  // Upload image for hero profile
  const handleHeroImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      alert(validation.error || "Invalid image file");
      e.target.value = "";
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        updateHeroField("profileImage", result);
        showToast?.("Featured portrait photo updated.");
      }
      setIsUploading(false);
    };
    reader.onerror = () => {
      setIsUploading(false);
      alert("Failed to read image file.");
    };
    reader.readAsDataURL(file);
  };

  // Save All Changes (Persistent save to localStorage + API + Supabase)
  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      // 1. Save Hero Configuration
      const currentStoredHero = getStoredHero();
      const updatedHeroData: HeroData = {
        ...currentStoredHero,
        featuredAlumniHero: heroConfig,
        updatedAt: new Date().toISOString(),
      };
      saveStoredHero(updatedHeroData);
      await saveHeroToSupabase(updatedHeroData);

      // 2. Save Alumni Directory Records
      saveStoredAlumni(alumniList);

      // 3. Save Directory Domains
      saveStoredDirectoryDomains(domainList);

      fireCelebrationConfetti();
      showToast?.("Directory Page configuration saved & synchronized live!");
    } catch (err) {
      console.error("Save directory failed:", err);
      showToast?.("Error saving changes. Local storage updated.");
    } finally {
      setIsSaving(false);
    }
  };

  // Reset to factory seed defaults
  const handleResetDefaults = () => {
    if (confirm("Reset Directory Hero Spotlight and domain filters to official PPG defaults?")) {
      setHeroConfig(DEFAULT_FEATURED_ALUMNI_HERO);
      setDomainList(DEFAULT_DIRECTORY_DOMAINS);
      showToast?.("Reset Directory Hero settings to factory defaults.");
    }
  };

  // Filtered alumni for directory table
  const filteredAlumni = useMemo(() => {
    let list = [...alumniList];

    if (statusFilter !== "all") {
      list = list.filter((a) => {
        const s = a.approvalStatus || "approved";
        return s === statusFilter;
      });
    }

    if (collegeFilter !== "all") {
      list = list.filter((a) => {
        const cName = (a.collegeName || "").toLowerCase();
        const cShort = (a.collegeShort || "").toLowerCase();
        return cName.includes(collegeFilter.toLowerCase()) || cShort.includes(collegeFilter.toLowerCase());
      });
    }

    if (domainFilter !== "all") {
      list = list.filter((a) => (a.domain || "").toLowerCase() === domainFilter.toLowerCase());
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      list = list.filter(
        (a) =>
          (a.name && a.name.toLowerCase().includes(q)) ||
          (a.company && a.company.toLowerCase().includes(q)) ||
          (a.currentRole && a.currentRole.toLowerCase().includes(q)) ||
          (a.degree && a.degree.toLowerCase().includes(q)) ||
          (a.batchYear && String(a.batchYear).toLowerCase().includes(q))
      );
    }

    return list;
  }, [alumniList, statusFilter, collegeFilter, domainFilter, searchTerm]);

  // Counts for status tabs
  const pendingCount = useMemo(
    () => alumniList.filter((a) => a.approvalStatus === "pending").length,
    [alumniList]
  );
  const approvedCount = useMemo(
    () => alumniList.filter((a) => !a.approvalStatus || a.approvalStatus === "approved").length,
    [alumniList]
  );
  const rejectedCount = useMemo(
    () => alumniList.filter((a) => a.approvalStatus === "rejected").length,
    [alumniList]
  );

  // Carousel Alumni List (Ordered by heroConfig.featuredAlumniIds)
  const carouselAlumniList = useMemo(() => {
    const ids = heroConfig.featuredAlumniIds || [];
    const map = new Map(alumniList.map((a) => [a.id, a]));
    const ordered: AlumniProfile[] = [];

    // Add explicitly ordered IDs
    for (const id of ids) {
      const found = map.get(id);
      if (found) {
        ordered.push(found);
        map.delete(id);
      }
    }

    // Append remaining approved profiles up to 12
    for (const remaining of map.values()) {
      if (ordered.length >= 12) break;
      if (!remaining.approvalStatus || remaining.approvalStatus === "approved") {
        ordered.push(remaining);
      }
    }

    return ordered;
  }, [alumniList, heroConfig.featuredAlumniIds]);

  // Carousel Reordering handlers
  const handleMoveCarouselItem = (index: number, direction: "up" | "down") => {
    const list = [...carouselAlumniList];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= list.length) return;

    const temp = list[index];
    list[index] = list[targetIndex];
    list[targetIndex] = temp;

    const newIds = list.map((a) => a.id);
    updateHeroField("featuredAlumniIds", newIds);
    showToast?.("Reordered carousel switcher sequence.");
  };

  const handleToggleCarouselInclusion = (id: string) => {
    const current = heroConfig.featuredAlumniIds || carouselAlumniList.map((a) => a.id);
    const exists = current.includes(id);
    const updated = exists ? current.filter((x) => x !== id) : [...current, id];
    updateHeroField("featuredAlumniIds", updated);
    showToast?.(exists ? "Removed from switcher carousel" : "Added to switcher carousel");
  };

  // ---------------- Alumni CRUD Modals ----------------
  const handleOpenAddAlumni = () => {
    setEditingAlumni(null);
    setFormName("");
    setFormEmail("");
    setFormRole("");
    setFormCompany("");
    setFormDegree("B.E. Computer Science & Engineering");
    setFormBatch("2023");
    setFormCollege("PPG Institute of Technology");
    setFormDomain("DeepTech / AI");
    setFormLocation("Coimbatore, Tamil Nadu");
    setFormAvatar("https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80");
    setFormBio("");
    setFormStarRating(7.0);
    setFormApprovalStatus("approved");
    setIsAlumniModalOpen(true);
  };

  const handleOpenEditAlumni = (alum: AlumniProfile) => {
    setEditingAlumni(alum);
    setFormName(alum.name || "");
    setFormEmail(alum.email || "");
    setFormRole(alum.currentRole || "");
    setFormCompany(alum.company || "");
    setFormDegree(alum.degree || "B.E. Computer Science & Engineering");
    setFormBatch(alum.batchYear || "2023");
    setFormCollege(alum.collegeName || "PPG Institute of Technology");
    setFormDomain(alum.domain || "DeepTech / AI");
    setFormLocation(alum.location || "Coimbatore, Tamil Nadu");
    setFormAvatar(alum.avatarUrl || "");
    setFormBio(alum.bio || "");
    setFormStarRating(alum.starRating || 7.0);
    setFormApprovalStatus(alum.approvalStatus || "approved");
    setIsAlumniModalOpen(true);
  };

  const handleSaveAlumniSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formRole.trim() || !formCompany.trim()) {
      alert("Name, Role, and Company are required.");
      return;
    }

    if (editingAlumni) {
      const updated: AlumniProfile = {
        ...editingAlumni,
        name: formName.trim(),
        email: formEmail.trim().toLowerCase(),
        currentRole: formRole.trim(),
        company: formCompany.trim(),
        degree: formDegree.trim(),
        batchYear: formBatch.trim(),
        collegeName: formCollege,
        collegeShort: formCollege.includes("Technology") ? "PPGIT" : "PPG",
        domain: formDomain,
        location: formLocation.trim(),
        avatarUrl: formAvatar.trim(),
        bio: formBio.trim(),
        starRating: Number(formStarRating),
        approvalStatus: formApprovalStatus,
      };

      updateStoredAlumnus(updated);
      await saveAlumniToSupabase(updated);
      setAlumniList((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      showToast?.(`Updated profile for ${updated.name}`);
    } else {
      const newAlumnus: AlumniProfile = {
        id: `custom-alumni-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: formName.trim(),
        email: formEmail.trim().toLowerCase(),
        currentRole: formRole.trim(),
        company: formCompany.trim(),
        degree: formDegree.trim(),
        batchYear: formBatch.trim(),
        collegeId: formCollege.toLowerCase().includes("tech") ? "ppgit" : "ppgcas",
        collegeName: formCollege,
        collegeShort: formCollege.includes("Technology") ? "PPGIT" : "PPG",
        collegeCategory: formCollege.toLowerCase().includes("institute") ? "Institute" : "College",
        domain: formDomain,
        location: formLocation.trim(),
        avatarUrl: formAvatar.trim() || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
        bio: formBio.trim() || `${formName} graduated from ${formCollege} in ${formBatch} and works as ${formRole} at ${formCompany}.`,
        starRating: Number(formStarRating),
        overallScore: Math.round(Number(formStarRating) * 10),
        approvalStatus: formApprovalStatus,
        rank: alumniList.length + 1,
        fallbackInitials: formName.slice(0, 2).toUpperCase(),
        participatedEvents: [],
        scorecard: {
          leadershipInnovation: 28,
          mentorshipContribution: 24,
          industryImpact: 23,
          almaMaterSupport: 19,
        },
        endorsement: {
          quote: "Distinguished alumnus contributing significantly to industry and research.",
          endorsedBy: "Alumni Directorate",
          designation: "PPG Group of Institutions",
          date: "2026",
        },
        careerMilestones: [
          { year: formBatch.trim(), title: formRole.trim(), company: formCompany.trim(), description: "Active contributor" },
        ],
        mentorshipAvailable: true,
        mentorshipAreas: ["Career Guidance", "Technical Mentorship"],
        featured: true,
      };

      addStoredAlumnus(newAlumnus);
      await saveAlumniToSupabase(newAlumnus);
      setAlumniList((prev) => [newAlumnus, ...prev]);
      showToast?.(`Added new alumnus: ${newAlumnus.name}`);
    }

    setIsAlumniModalOpen(false);
  };

  const handleDeleteAlumniAction = async (id: string, name: string) => {
    if (confirm(`Permanently remove ${name} from the Alumni Directory database?`)) {
      deleteStoredAlumnus(id);
      await deleteAlumniFromSupabase(id);
      setAlumniList((prev) => prev.filter((a) => a.id !== id));
      showToast?.(`Deleted profile: ${name}`);
    }
  };

  const handleApproveAction = async (alum: AlumniProfile) => {
    approveStoredAlumnus(alum.id);
    const updated = { ...alum, approvalStatus: "approved" as const };
    await saveAlumniToSupabase(updated);
    setAlumniList((prev) => prev.map((a) => (a.id === alum.id ? updated : a)));
    showToast?.(`Approved & published ${alum.name} to live website!`);
  };

  const handleRejectAction = async (alum: AlumniProfile) => {
    rejectStoredAlumnus(alum.id);
    const updated = { ...alum, approvalStatus: "rejected" as const };
    await saveAlumniToSupabase(updated);
    setAlumniList((prev) => prev.map((a) => (a.id === alum.id ? updated : a)));
    showToast?.(`Revoked / rejected ${alum.name}`);
  };

  // Add domain tag
  const handleAddDomain = () => {
    const clean = newDomainInput.trim();
    if (!clean) return;
    if (domainList.includes(clean)) {
      alert("This domain category already exists.");
      return;
    }
    const updated = [...domainList, clean];
    setDomainList(updated);
    saveStoredDirectoryDomains(updated);
    setNewDomainInput("");
    showToast?.(`Added domain: ${clean}`);
  };

  const handleDeleteDomain = (dom: string) => {
    if (dom === "All Domains") {
      alert("Cannot remove the default 'All Domains' selector.");
      return;
    }
    if (confirm(`Remove '${dom}' from available directory filter tags?`)) {
      const updated = domainList.filter((d) => d !== dom);
      setDomainList(updated);
      saveStoredDirectoryDomains(updated);
      showToast?.(`Removed domain tag: ${dom}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* ============================================================== */}
      {/* 1. TOP HEADER & ACTION BAR                                      */}
      {/* ============================================================== */}
      <div className="p-6 rounded-3xl bg-[#0F172A] border border-emerald-500/20 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold font-tech uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Live Directory CMS
            </span>
            <span className="text-xs text-emerald-400/80 font-mono">
              Total Records: {alumniList.length} • Live: {approvedCount} • Pending: {pendingCount}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold font-serif text-white flex items-center gap-2.5">
            <Users className="w-6 h-6 text-emerald-400" />
            <span>Directory Page Management</span>
          </h2>
          <p className="text-xs sm:text-sm text-emerald-300/80 mt-1 max-w-2xl leading-relaxed">
            100% editing control over the entire Directory page (<code className="text-emerald-300 font-mono">/directory</code>): Hero Spotlight, Featured Alumni carousel order, full CRUD over alumni records, verification badges, and domain categories.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/directory"
            target="_blank"
            className="px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-emerald-950/40 text-emerald-200 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Live Directory</span>
          </Link>

          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-emerald-950/40 text-emerald-200 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Reset to official seed settings"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={isSaving}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-950/50 transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className={`w-4 h-4 ${isSaving ? "animate-spin" : ""}`} />
            <span>{isSaving ? "Saving..." : "Save All Changes"}</span>
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. TAB NAVIGATION                                              */}
      {/* ============================================================== */}
      <div className="flex items-center gap-2 border-b border-emerald-500/20 pb-2 overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveTab("hero")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "hero"
              ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/40"
              : "bg-[#0F172A] text-emerald-300 hover:text-white border border-emerald-500/20 hover:bg-emerald-950/30"
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Hero & Spotlight Showcase</span>
          {heroConfig.isVisible === false && (
            <span className="px-1.5 py-0.5 rounded text-[10px] bg-rose-500/30 text-rose-300 border border-rose-500/40">
              Hidden
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("records")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "records"
              ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/40"
              : "bg-[#0F172A] text-emerald-300 hover:text-white border border-emerald-500/20 hover:bg-emerald-950/30"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Alumni Directory Records (CRUD)</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 font-mono">
            {alumniList.length}
          </span>
          {pendingCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-400 text-amber-950">
              {pendingCount} Pending
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("carousel")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "carousel"
              ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/40"
              : "bg-[#0F172A] text-emerald-300 hover:text-white border border-emerald-500/20 hover:bg-emerald-950/30"
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Featured Carousel Order</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 font-mono">
            {carouselAlumniList.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("filters")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "filters"
              ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/40"
              : "bg-[#0F172A] text-emerald-300 hover:text-white border border-emerald-500/20 hover:bg-emerald-950/30"
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Categories & Domain Filters</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 font-mono">
            {domainList.length}
          </span>
        </button>
      </div>

      {/* ============================================================== */}
      {/* TAB 1: HERO & SPOTLIGHT SHOWCASE                               */}
      {/* ============================================================== */}
      {activeTab === "hero" && (
        <div className="space-y-6">
          {/* Master Visibility & Pre-Fill Banner */}
          <div className="p-5 rounded-2xl bg-[#0F172A] border border-emerald-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => updateHeroField("isVisible", heroConfig.isVisible === false ? true : false)}
                className={`p-2 rounded-xl transition-all cursor-pointer ${
                  heroConfig.isVisible !== false
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    : "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                }`}
                title="Toggle Directory Hero Spotlight Visibility"
              >
                {heroConfig.isVisible !== false ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
              </button>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  Hero Spotlight Banner
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      heroConfig.isVisible !== false
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                    }`}
                  >
                    {heroConfig.isVisible !== false ? "Visible on /directory" : "Hidden from Visitors"}
                  </span>
                </h3>
                <p className="text-xs text-emerald-400/80">
                  {heroConfig.isVisible !== false
                    ? "Hero section is currently live at the top of the Directory page."
                    : "Hero section is hidden on the frontend."}
                </p>
              </div>
            </div>

            {/* Quick Pre-Fill from Registered Alumni */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-emerald-300 font-semibold whitespace-nowrap">
                Quick Feature Alumnus:
              </span>
              <select
                defaultValue=""
                onChange={(e) => {
                  const alum = alumniList.find((a) => a.id === e.target.value);
                  if (alum) handlePromoteToHero(alum);
                  e.target.value = "";
                }}
                className="px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/30 text-emerald-100 text-xs font-semibold focus:outline-none focus:border-emerald-400 cursor-pointer max-w-xs truncate"
              >
                <option value="" disabled>
                  Select registered alumnus to spotlight...
                </option>
                {alumniList.map((alum) => (
                  <option key={alum.id} value={alum.id}>
                    {alum.name} — {alum.currentRole} at {alum.company} ({alum.batchYear})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Form Fields Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* 1. Collegiate Badge & Creative Headline */}
            <div className="p-5 rounded-2xl bg-[#0F172A] border border-emerald-500/20 space-y-4">
              <div className="border-b border-emerald-500/15 pb-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5 font-tech">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Eyebrow Badge & Creative Headline
                </h4>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">
                    Eyebrow Badge Text
                  </label>
                  <input
                    type="text"
                    value={heroConfig.badgeText}
                    onChange={(e) => updateHeroField("badgeText", e.target.value)}
                    placeholder="e.g. PPG INSTITUTE OF TECHNOLOGY"
                    className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">
                    Badge Highlight Capsule Word <span className="text-emerald-400/60 font-normal">(Renders in solid crimson chip)</span>
                  </label>
                  <input
                    type="text"
                    value={heroConfig.badgeHighlight || ""}
                    onChange={(e) => updateHeroField("badgeHighlight", e.target.value)}
                    placeholder="e.g. INSTITUTE"
                    className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block font-bold text-emerald-200/90 mb-1">Headline Prefix</label>
                    <input
                      type="text"
                      value={heroConfig.headlinePrefix}
                      onChange={(e) => updateHeroField("headlinePrefix", e.target.value)}
                      placeholder="e.g. Get ready for"
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white font-bold focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-emerald-200/90 mb-1">
                      Headline Highlight <span className="text-amber-400 font-normal">(Gradient Text)</span>
                    </label>
                    <input
                      type="text"
                      value={heroConfig.headlineHighlight}
                      onChange={(e) => updateHeroField("headlineHighlight", e.target.value)}
                      placeholder="e.g. next Stage"
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-amber-300 font-bold focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Featured Alumnus Identity */}
            <div className="p-5 rounded-2xl bg-[#0F172A] border border-emerald-500/20 space-y-4">
              <div className="border-b border-emerald-500/15 pb-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5 font-tech">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  Featured Alumnus Identity
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Alumnus Name *</label>
                  <input
                    type="text"
                    value={heroConfig.alumniName}
                    onChange={(e) => updateHeroField("alumniName", e.target.value)}
                    placeholder="e.g. Jegankumar Perumal"
                    className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white font-bold focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Current Role *</label>
                  <input
                    type="text"
                    value={heroConfig.alumniRole}
                    onChange={(e) => updateHeroField("alumniRole", e.target.value)}
                    placeholder="e.g. founder, VP, Software Engineer"
                    className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Company / Organization *</label>
                  <input
                    type="text"
                    value={heroConfig.alumniCompany}
                    onChange={(e) => updateHeroField("alumniCompany", e.target.value)}
                    placeholder="e.g. Tech Key Monk, Google, NVIDIA"
                    className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Batch Year *</label>
                  <input
                    type="text"
                    value={heroConfig.alumniBatch}
                    onChange={(e) => updateHeroField("alumniBatch", e.target.value)}
                    placeholder="e.g. 2023"
                    className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white font-mono focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>
            </div>

            {/* 3. Description & Narrative Story (Span 2) */}
            <div className="p-5 rounded-2xl bg-[#0F172A] border border-emerald-500/20 space-y-3 md:col-span-2">
              <div className="border-b border-emerald-500/15 pb-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 font-tech">
                  Alumnus Bio & Story Description
                </h4>
              </div>
              <textarea
                rows={3}
                value={heroConfig.description}
                onChange={(e) => updateHeroField("description", e.target.value)}
                placeholder="e.g. Jegankumar Perumal graduated from PPGIT (Engineering) in 2023 and currently works as owner at Tech Key Monk..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 text-xs leading-relaxed focus:outline-none focus:border-emerald-400"
              />
            </div>

            {/* 4. Credentials, Location & Rating Badges */}
            <div className="p-5 rounded-2xl bg-[#0F172A] border border-emerald-500/20 space-y-4">
              <div className="border-b border-emerald-500/15 pb-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5 font-tech">
                  <GraduationCap className="w-4 h-4 text-emerald-400" />
                  Course, Location & Rating Badges
                </h4>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1 flex items-center gap-1">
                    <GraduationCap className="w-3.5 h-3.5 text-emerald-400" />
                    Course / Degree Department
                  </label>
                  <input
                    type="text"
                    value={heroConfig.degree}
                    onChange={(e) => updateHeroField("degree", e.target.value)}
                    placeholder="e.g. B.E. Computer Science & Engineering"
                    className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                    Location
                  </label>
                  <input
                    type="text"
                    value={heroConfig.location}
                    onChange={(e) => updateHeroField("location", e.target.value)}
                    placeholder="e.g. Coimbatore, Tamil Nadu"
                    className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1 flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    Rating Badge Display
                  </label>
                  <input
                    type="text"
                    value={heroConfig.rating}
                    onChange={(e) => updateHeroField("rating", e.target.value)}
                    placeholder="e.g. 7.0/10.0 Rating"
                    className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-amber-300 font-bold focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>
            </div>

            {/* 5. Floating Shield Verification Badge */}
            <div className="p-5 rounded-2xl bg-[#0F172A] border border-emerald-500/20 space-y-4">
              <div className="border-b border-emerald-500/15 pb-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5 font-tech">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Floating Verification Badge Card
                </h4>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">
                    Verification Title
                  </label>
                  <input
                    type="text"
                    value={heroConfig.verificationTitle}
                    onChange={(e) => updateHeroField("verificationTitle", e.target.value)}
                    placeholder="e.g. 100% VERIFIED"
                    className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white font-bold uppercase tracking-wider focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">
                    Verification Subtitle / Directorate
                  </label>
                  <input
                    type="text"
                    value={heroConfig.verificationSubtitle}
                    onChange={(e) => updateHeroField("verificationSubtitle", e.target.value)}
                    placeholder="e.g. PPG Alumni Directorate"
                    className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-300 focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>
            </div>

            {/* 6. Profile Image & File Upload (Span 2) */}
            <div className="p-5 rounded-2xl bg-[#0F172A] border border-emerald-500/20 space-y-4 md:col-span-2">
              <div className="border-b border-emerald-500/15 pb-2 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 font-tech">
                    Alumnus Portrait Photograph
                  </h4>
                  <p className="text-[11px] text-emerald-400/80 mt-0.5">
                    Displayed inside the central concentric orbital ring with glow effect
                  </p>
                </div>
                {heroConfig.profileImage && (
                  <span className="text-[10px] font-bold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/30">
                    Portrait Loaded
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1.5 bg-gradient-to-tr from-[#892C30] via-[#C93B32] to-[#F15E2F] shadow-lg shrink-0">
                  <div className="w-full h-full rounded-full overflow-hidden relative bg-[#0F172A]">
                    {heroConfig.profileImage ? (
                      <Image
                        src={withBasePath(heroConfig.profileImage)}
                        alt={heroConfig.alumniName || "Featured Alumnus"}
                        fill
                        sizes="128px"
                        unoptimized
                        className="object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#892C30] text-white flex items-center justify-center font-bold text-2xl font-display">
                        {heroConfig.alumniName ? heroConfig.alumniName.slice(0, 2).toUpperCase() : "AL"}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex-1 w-full space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-emerald-200/90 mb-1">Image Direct URL</label>
                    <input
                      type="text"
                      value={heroConfig.profileImage}
                      onChange={(e) => updateHeroField("profileImage", e.target.value)}
                      placeholder="https://... or /images/..."
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white font-mono focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  <div>
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 font-bold cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploading ? "Uploading..." : "Upload New Portrait Photo"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleHeroImageUpload}
                        disabled={isUploading}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* 7. Call-to-Action Buttons (Span 2) */}
            <div className="p-5 rounded-2xl bg-[#0F172A] border border-emerald-500/20 space-y-4 md:col-span-2">
              <div className="border-b border-emerald-500/15 pb-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 font-tech">
                  Call-to-Action Buttons
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {/* Primary Button */}
                <div className="p-4 rounded-xl bg-[#0F172A] border border-emerald-500/20 space-y-2.5">
                  <span className="font-bold text-amber-400 flex items-center gap-1.5">
                    <ArrowRight className="w-3.5 h-3.5" /> Primary CTA Button (Gradient Pill)
                  </span>
                  <div>
                    <label className="block text-emerald-200/90 mb-1">Label</label>
                    <input
                      type="text"
                      value={heroConfig.primaryCtaLabel}
                      onChange={(e) => updateHeroField("primaryCtaLabel", e.target.value)}
                      placeholder="e.g. Explore Profile"
                      className="w-full px-3 py-1.5 rounded-lg bg-[#0F172A] border border-emerald-500/25 text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-emerald-200/90 mb-1">Target Link (href)</label>
                    <input
                      type="text"
                      value={heroConfig.primaryCtaHref}
                      onChange={(e) => updateHeroField("primaryCtaHref", e.target.value)}
                      placeholder="e.g. /directory"
                      className="w-full px-3 py-1.5 rounded-lg bg-[#0F172A] border border-emerald-500/25 text-white font-mono focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                {/* Secondary Button */}
                <div className="p-4 rounded-xl bg-[#0F172A] border border-emerald-500/20 space-y-2.5">
                  <span className="font-bold text-emerald-300 flex items-center gap-1.5">
                    <UserPlus className="w-3.5 h-3.5" /> Secondary CTA Button (White Pill)
                  </span>
                  <div>
                    <label className="block text-emerald-200/90 mb-1">Label</label>
                    <input
                      type="text"
                      value={heroConfig.secondaryCtaLabel}
                      onChange={(e) => updateHeroField("secondaryCtaLabel", e.target.value)}
                      placeholder="e.g. Add Your Profile"
                      className="w-full px-3 py-1.5 rounded-lg bg-[#0F172A] border border-emerald-500/25 text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-emerald-200/90 mb-1">Target Link (href)</label>
                    <input
                      type="text"
                      value={heroConfig.secondaryCtaHref}
                      onChange={(e) => updateHeroField("secondaryCtaHref", e.target.value)}
                      placeholder="e.g. /directory/create"
                      className="w-full px-3 py-1.5 rounded-lg bg-[#0F172A] border border-emerald-500/25 text-white font-mono focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* ========================================================== */}
          {/* INTERACTIVE LIVE PREVIEW FRAME                             */}
          {/* ========================================================== */}
          <div className="p-6 rounded-3xl bg-[#0F172A] border border-emerald-500/30 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-emerald-500/15 pb-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <h4 className="text-sm font-bold text-white font-serif">
                  Directory Hero Live Interactive Mockup
                </h4>
              </div>

              <div className="flex items-center gap-1.5 bg-[#0F172A] p-1 rounded-xl border border-emerald-500/20">
                <button
                  type="button"
                  onClick={() => setPreviewMode("desktop")}
                  className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                    previewMode === "desktop"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-emerald-400 hover:text-white"
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode("mobile")}
                  className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                    previewMode === "mobile"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-emerald-400 hover:text-white"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile</span>
                </button>
              </div>
            </div>

            {/* Rendered Mockup Container */}
            <div className="flex justify-center bg-slate-900/60 p-4 rounded-2xl border border-emerald-500/10">
              <div
                className={`transition-all duration-300 bg-gradient-to-b from-white via-[#FCFCFD] to-[#F8FAFC] text-slate-900 rounded-2xl shadow-xl overflow-hidden p-6 sm:p-8 border border-slate-200 relative ${
                  previewMode === "mobile" ? "w-[360px]" : "w-full max-w-5xl"
                }`}
              >
                {/* Decorative Sun & Wave */}
                <div className="w-6 h-6 rounded-full bg-[#FFAE00] shadow-sm mb-2" />
                <svg className="w-12 h-3.5 text-sky-400 mb-2" viewBox="0 0 54 18" fill="none">
                  <path d="M2 9C8 3 14 3 20 9C26 15 32 15 38 9C44 3 50 3 52 9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>

                <div className={`grid gap-6 items-center ${previewMode === "mobile" ? "grid-cols-1" : "grid-cols-12"}`}>
                  
                  {/* Left Column */}
                  <div className={previewMode === "mobile" ? "col-span-1" : "col-span-7"}>
                    {/* Badge */}
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDF4F4] border border-[#F2D5D6] mb-3">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#892C30] animate-pulse" />
                      <span className="text-[10px] font-bold text-[#892C30] uppercase tracking-wider flex items-center gap-1">
                        {heroConfig.badgeText || "PPG INSTITUTE OF TECHNOLOGY"}
                      </span>
                    </div>

                    {/* Headline */}
                    <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] leading-tight">
                      {heroConfig.headlinePrefix || "Get ready for"}{" "}
                      <span className="bg-gradient-to-r from-[#892C30] via-[#C93B32] to-[#F15E2F] bg-clip-text text-transparent">
                        {heroConfig.headlineHighlight || "next Stage"}
                      </span>
                    </h2>

                    {/* Identity */}
                    <div className="mt-3 text-xs font-bold text-slate-800 flex flex-wrap items-center gap-1.5">
                      <span className="text-[#892C30] font-extrabold">{heroConfig.alumniName}</span>
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-600 font-medium">{heroConfig.alumniRole} at <strong>{heroConfig.alumniCompany}</strong></span>
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-500 font-mono">{heroConfig.alumniBatch}</span>
                    </div>

                    <p className="mt-2 text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {heroConfig.description}
                    </p>

                    {/* Badges */}
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1 font-semibold text-slate-700">
                        <GraduationCap className="w-3.5 h-3.5 text-[#892C30]" />
                        {heroConfig.degree}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {heroConfig.location}
                      </span>
                      <span className="flex items-center gap-1 font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                        {heroConfig.rating}
                      </span>
                    </div>

                    {/* CTA Buttons */}
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <span className="px-5 py-2.5 rounded-full text-white font-bold text-xs bg-gradient-to-r from-[#892C30] to-[#F15E2F] shadow-sm flex items-center gap-1.5 cursor-pointer">
                        <span>{heroConfig.primaryCtaLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                      <span className="px-4 py-2.5 rounded-full font-bold text-xs bg-white border border-slate-300 text-slate-700 shadow-2xs flex items-center gap-1.5 cursor-pointer">
                        <UserPlus className="w-3.5 h-3.5 text-[#892C30]" />
                        <span>{heroConfig.secondaryCtaLabel}</span>
                      </span>
                    </div>
                  </div>

                  {/* Right Column: Circular Portrait & Badges */}
                  <div className={`flex justify-center items-center relative ${previewMode === "mobile" ? "col-span-1 mt-4" : "col-span-5"}`}>
                    <div className="relative w-52 h-52 sm:w-64 sm:h-64 flex items-center justify-center">
                      <div className="absolute inset-0 rounded-full border border-dashed border-[#F15E2F]/40" />
                      <div className="absolute inset-2 rounded-full border border-rose-300/60" />
                      
                      {/* Floating Shield Badge */}
                      <div className="absolute -top-1 left-0 z-20 bg-white/95 border border-white shadow-md rounded-xl p-2 flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#892C30] to-[#F15E2F] text-white flex items-center justify-center shadow-xs">
                          <ShieldCheck className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <div className="text-[9px] font-black uppercase text-slate-900">{heroConfig.verificationTitle}</div>
                          <div className="text-[8px] font-bold text-[#892C30]">{heroConfig.verificationSubtitle}</div>
                        </div>
                      </div>

                      {/* Portrait */}
                      <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-full p-1.5 bg-gradient-to-tr from-[#892C30] via-[#C93B32] to-[#F15E2F] shadow-xl">
                        <div className="w-full h-full rounded-full overflow-hidden relative bg-slate-200">
                          {heroConfig.profileImage ? (
                            <Image
                              src={withBasePath(heroConfig.profileImage)}
                              alt={heroConfig.alumniName}
                              fill
                              sizes="180px"
                              unoptimized
                              className="object-cover object-top"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-bold text-2xl text-[#892C30]">
                              AL
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Cyan Dot */}
                      <div className="absolute -bottom-1 left-4 w-6 h-6 rounded-full bg-[#0284C7] shadow-md shadow-sky-500/30" />
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: ALUMNI DIRECTORY RECORDS (FULL CRUD)                    */}
      {/* ============================================================== */}
      {activeTab === "records" && (
        <div className="space-y-4">
          {/* Filter Bar & Add Button */}
          <div className="p-4 rounded-2xl bg-[#0F172A] border border-emerald-500/20 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            
            {/* Status Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  statusFilter === "all"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-[#0F172A] text-emerald-300 hover:text-white border border-emerald-500/20"
                }`}
              >
                All ({alumniList.length})
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter("approved")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  statusFilter === "approved"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-[#0F172A] text-emerald-300 hover:text-white border border-emerald-500/20"
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Live ({approvedCount})</span>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter("pending")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  statusFilter === "pending"
                    ? "bg-amber-600 text-white shadow-xs"
                    : "bg-[#0F172A] text-amber-300 hover:text-white border border-amber-500/20"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Pending ({pendingCount})</span>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter("rejected")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  statusFilter === "rejected"
                    ? "bg-rose-600 text-white shadow-xs"
                    : "bg-[#0F172A] text-rose-300 hover:text-white border border-rose-500/20"
                }`}
              >
                <X className="w-3.5 h-3.5" />
                <span>Rejected ({rejectedCount})</span>
              </button>
            </div>

            {/* Search & College/Domain Filters */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-3.5 h-3.5 text-emerald-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search name, role, company..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white text-xs placeholder:text-emerald-400/50 focus:outline-none focus:border-emerald-400"
                />
              </div>

              <select
                value={collegeFilter}
                onChange={(e) => setCollegeFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 text-xs focus:outline-none cursor-pointer"
              >
                <option value="all">All Colleges</option>
                {COLLEGES_DATA.filter((c) => c.id !== "all").map((c) => (
                  <option key={c.id} value={c.shortName}>
                    {c.shortName}
                  </option>
                ))}
              </select>

              <select
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 text-xs focus:outline-none cursor-pointer"
              >
                <option value="all">All Domains</option>
                {domainList.filter((d) => d !== "All Domains").map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleOpenAddAlumni}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Alumni</span>
              </button>
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-[#0F172A] rounded-2xl border border-emerald-500/20 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#0F172A] border-b border-emerald-500/20 text-emerald-300 font-tech uppercase text-[11px] font-bold tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4 whitespace-nowrap text-left font-bold min-w-[200px]">Alumnus</th>
                    <th className="py-3.5 px-4 whitespace-nowrap text-left font-bold min-w-[180px]">Role & Company</th>
                    <th className="py-3.5 px-4 whitespace-nowrap text-left font-bold min-w-[190px]">Department & Batch</th>
                    <th className="py-3.5 px-4 whitespace-nowrap text-left font-bold min-w-[130px]">Domain</th>
                    <th className="py-3.5 px-4 whitespace-nowrap text-center font-bold min-w-[120px]">Status</th>
                    <th className="py-3.5 px-4 whitespace-nowrap text-center font-bold min-w-[120px]">Rating</th>
                    <th className="py-3.5 px-4 whitespace-nowrap text-right font-bold min-w-[180px]">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-500/10 font-sans">
                  {filteredAlumni.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-emerald-400/60 font-medium">
                        No alumni records matched the current filter.
                      </td>
                    </tr>
                  ) : (
                    filteredAlumni.map((alum) => {
                      const isHeroFeatured = heroConfig.alumniName === alum.name;
                      const isCarouselActive = (heroConfig.featuredAlumniIds || []).includes(alum.id);

                      return (
                        <tr key={alum.id} className="hover:bg-emerald-500/5 transition-colors">
                          {/* Alumnus Identity */}
                          <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-[#0F172A] border border-emerald-500/25 shrink-0 flex items-center justify-center">
                                {alum.avatarUrl ? (
                                  <Image
                                    src={withBasePath(alum.avatarUrl)}
                                    alt={alum.name}
                                    fill
                                    sizes="40px"
                                    unoptimized
                                    className="object-cover"
                                  />
                                ) : (
                                  <span className="font-bold text-xs text-emerald-400 font-mono">
                                    {alum.fallbackInitials || alum.name.slice(0, 2).toUpperCase()}
                                  </span>
                                )}
                              </div>
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <p className="font-bold text-xs text-white leading-snug">{alum.name}</p>
                                  {isHeroFeatured && (
                                    <span className="px-1.5 py-0.2 rounded text-[9px] font-black bg-amber-400 text-amber-950 uppercase font-mono">
                                      ★ In Hero
                                    </span>
                                  )}
                                </div>
                                <span className="text-[10px] font-tech font-bold block mt-0.5 tracking-wider text-emerald-400">
                                  {alum.collegeShort || "PPGIT"} • Rank #{alum.rank || "—"}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Role & Company */}
                          <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                            <p className="font-semibold text-xs text-emerald-100 leading-snug">{alum.currentRole}</p>
                            <p className="text-[11px] font-medium text-emerald-400/80 mt-0.5">{alum.company}</p>
                          </td>

                          {/* Dept & Batch */}
                          <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                            <p className="font-medium text-xs text-emerald-200 leading-snug truncate max-w-[200px]">
                              {alum.degree}
                            </p>
                            <p className="text-[11px] font-medium text-emerald-400/70 mt-0.5">
                              Batch of {alum.batchYear}
                            </p>
                          </td>

                          {/* Domain */}
                          <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-lg font-semibold text-[10px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                              {alum.domain || "Technology"}
                            </span>
                          </td>

                          {/* Approval Status */}
                          <td className="py-3.5 px-4 align-middle whitespace-nowrap text-center">
                            {alum.approvalStatus === "pending" ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-500/40">
                                <Clock className="w-3 h-3" /> Pending
                              </span>
                            ) : alum.approvalStatus === "rejected" ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-300 bg-rose-500/20 px-2 py-0.5 rounded-full border border-rose-500/40">
                                <X className="w-3 h-3" /> Rejected
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/40">
                                <CheckCircle2 className="w-3 h-3" /> Live Approved
                              </span>
                            )}
                          </td>

                          {/* Rating */}
                          <td className="py-3.5 px-4 align-middle whitespace-nowrap text-center">
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400 font-mono bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                              {(alum.starRating || 7.0).toFixed(1)}/10.0
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 px-4 align-middle whitespace-nowrap text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* Quick Feature in Hero */}
                              <button
                                type="button"
                                onClick={() => handlePromoteToHero(alum)}
                                className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                                  isHeroFeatured
                                    ? "bg-amber-400 text-amber-950 font-black shadow-xs"
                                    : "bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30"
                                }`}
                                title="Feature this alumnus in the Directory Spotlight Hero"
                              >
                                {isHeroFeatured ? "★ Featured" : "Feature in Hero"}
                              </button>

                              {/* Edit */}
                              <button
                                type="button"
                                onClick={() => handleOpenEditAlumni(alum)}
                                className="p-1.5 rounded-lg text-emerald-400 hover:text-white hover:bg-emerald-500/20 transition-colors cursor-pointer"
                                title="Edit profile"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>

                              {/* Approve / Reject actions */}
                              {alum.approvalStatus === "pending" && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleApproveAction(alum)}
                                    className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-600 hover:text-white transition-colors cursor-pointer"
                                    title="Approve alumnus"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRejectAction(alum)}
                                    className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                                    title="Reject alumnus"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}

                              {(!alum.approvalStatus || alum.approvalStatus === "approved") && (
                                <button
                                  type="button"
                                  onClick={() => handleRejectAction(alum)}
                                  className="px-2 py-1 rounded-lg text-[10px] text-amber-400/90 hover:text-amber-300 hover:bg-amber-500/10 transition-colors cursor-pointer"
                                  title="Revoke / unpublish from directory"
                                >
                                  Revoke
                                </button>
                              )}

                              {alum.approvalStatus === "rejected" && (
                                <button
                                  type="button"
                                  onClick={() => handleApproveAction(alum)}
                                  className="px-2 py-1 rounded-lg text-[10px] text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer"
                                  title="Re-approve"
                                >
                                  Re-approve
                                </button>
                              )}

                              {/* Delete */}
                              <button
                                type="button"
                                onClick={() => handleDeleteAlumniAction(alum.id, alum.name)}
                                className="p-1.5 rounded-lg text-rose-400/70 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                                title="Delete alumnus"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: FEATURED CAROUSEL SWITCHER ORDERING                     */}
      {/* ============================================================== */}
      {activeTab === "carousel" && (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-[#0F172A] border border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-white font-serif flex items-center gap-2">
                Featured Carousel Switcher Ordering
                <span className="text-xs text-emerald-400 font-mono font-normal">
                  ({carouselAlumniList.length} Active in Switcher Bar)
                </span>
              </h3>
              <p className="text-xs text-emerald-400/80 mt-0.5">
                Control the exact order and sequence of profiles displayed in the bottom thumbnail carousel of the Directory Hero spotlight. Use Up/Down buttons to reorder.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {carouselAlumniList.map((alum, index) => {
              const isFirst = index === 0;
              const isLast = index === carouselAlumniList.length - 1;

              return (
                <div
                  key={alum.id}
                  className="p-4 rounded-2xl bg-[#0F172A] border border-emerald-500/20 flex items-center justify-between gap-3 shadow-lg"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-bold flex items-center justify-center shrink-0">
                      {index + 1}
                    </span>

                    <div className="relative w-10 h-10 rounded-full overflow-hidden bg-slate-800 shrink-0 border border-emerald-500/30">
                      {alum.avatarUrl ? (
                        <Image
                          src={withBasePath(alum.avatarUrl)}
                          alt={alum.name}
                          fill
                          sizes="40px"
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-bold text-xs text-emerald-300">
                          {alum.fallbackInitials}
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{alum.name}</p>
                      <p className="text-[11px] text-emerald-400/80 truncate">
                        {alum.currentRole} at {alum.company}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleMoveCarouselItem(index, "up")}
                      disabled={isFirst}
                      className="p-1.5 rounded-lg text-emerald-400 hover:text-white hover:bg-emerald-500/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      title="Move earlier in sequence"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveCarouselItem(index, "down")}
                      disabled={isLast}
                      className="p-1.5 rounded-lg text-emerald-400 hover:text-white hover:bg-emerald-500/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      title="Move later in sequence"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleCarouselInclusion(alum.id)}
                      className="p-1.5 rounded-lg text-rose-400/80 hover:text-rose-300 hover:bg-rose-500/20 transition-colors cursor-pointer"
                      title="Remove from carousel"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 4: CATEGORIES & DOMAIN FILTERS                             */}
      {/* ============================================================== */}
      {activeTab === "filters" && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-[#0F172A] border border-emerald-500/20 space-y-4">
            <div className="border-b border-emerald-500/15 pb-2">
              <h3 className="text-sm font-bold text-white font-serif flex items-center gap-2">
                <Tag className="w-4 h-4 text-emerald-400" />
                Directory Domain Filters Configuration
              </h3>
              <p className="text-xs text-emerald-400/80 mt-0.5">
                Manage the professional domain pills shown in the filter dropdown on the Directory page.
              </p>
            </div>

            {/* Add new domain */}
            <div className="flex items-center gap-2 max-w-md">
              <input
                type="text"
                placeholder="Enter new domain tag (e.g. Robotics & Autonomous Systems)..."
                value={newDomainInput}
                onChange={(e) => setNewDomainInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddDomain()}
                className="flex-1 px-3.5 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white text-xs placeholder:text-emerald-400/50 focus:outline-none focus:border-emerald-400"
              />
              <button
                type="button"
                onClick={handleAddDomain}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Tag</span>
              </button>
            </div>

            {/* Existing Domains Pills */}
            <div className="flex flex-wrap gap-2 pt-2">
              {domainList.map((dom) => (
                <div
                  key={dom}
                  className="px-3 py-1.5 rounded-xl bg-[#0F172A] border border-emerald-500/30 text-emerald-200 text-xs font-semibold flex items-center gap-2 shadow-xs"
                >
                  <span>{dom}</span>
                  {dom !== "All Domains" && (
                    <button
                      type="button"
                      onClick={() => handleDeleteDomain(dom)}
                      className="p-0.5 rounded-full hover:bg-rose-500/20 text-emerald-400 hover:text-rose-400 transition-colors cursor-pointer"
                      title="Remove domain"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* ADD / EDIT ALUMNI MODAL                                        */}
      {/* ============================================================== */}
      <AnimatePresence>
        {isAlumniModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAlumniModalOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-2xl bg-[#0F172A] border border-emerald-500/30 text-white rounded-3xl p-6 sm:p-8 shadow-2xl z-10 space-y-5 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-emerald-500/15">
                <h3 className="text-base font-bold font-serif text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-emerald-400" />
                  <span>{editingAlumni ? "Edit Alumni Profile" : "Add New Alumni Profile"}</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAlumniModalOpen(false)}
                  className="p-1.5 rounded-full hover:bg-emerald-500/10 text-emerald-400/70 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveAlumniSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Name */}
                  <div className="col-span-1 sm:col-span-2">
                    <label className="block font-bold text-emerald-200 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="e.g. Shyam Ganesh M"
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block font-bold text-emerald-200 mb-1">Email Address</label>
                    <input
                      type="email"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="e.g. shyam@example.com"
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  {/* Current Role */}
                  <div>
                    <label className="block font-bold text-emerald-200 mb-1">Current Role *</label>
                    <input
                      type="text"
                      required
                      value={formRole}
                      onChange={(e) => setFormRole(e.target.value)}
                      placeholder="e.g. Senior Systems Architect"
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  {/* Company */}
                  <div>
                    <label className="block font-bold text-emerald-200 mb-1">Company / Organization *</label>
                    <input
                      type="text"
                      required
                      value={formCompany}
                      onChange={(e) => setFormCompany(e.target.value)}
                      placeholder="e.g. Zoho, NVIDIA, PPG Tech"
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  {/* Batch Year */}
                  <div>
                    <label className="block font-bold text-emerald-200 mb-1">Batch Year *</label>
                    <input
                      type="text"
                      required
                      value={formBatch}
                      onChange={(e) => setFormBatch(e.target.value)}
                      placeholder="e.g. 2023"
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white font-mono focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  {/* Degree */}
                  <div>
                    <label className="block font-bold text-emerald-200 mb-1">Degree / Course</label>
                    <input
                      type="text"
                      value={formDegree}
                      onChange={(e) => setFormDegree(e.target.value)}
                      placeholder="e.g. B.E. Computer Science & Engineering"
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  {/* College */}
                  <div>
                    <label className="block font-bold text-emerald-200 mb-1">College Institution</label>
                    <select
                      value={formCollege}
                      onChange={(e) => setFormCollege(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white focus:outline-none cursor-pointer"
                    >
                      {COLLEGES_DATA.filter((c) => c.id !== "all").map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Domain */}
                  <div>
                    <label className="block font-bold text-emerald-200 mb-1">Domain</label>
                    <select
                      value={formDomain}
                      onChange={(e) => setFormDomain(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white focus:outline-none cursor-pointer"
                    >
                      {domainList.filter((d) => d !== "All Domains").map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Location */}
                  <div>
                    <label className="block font-bold text-emerald-200 mb-1">Location</label>
                    <input
                      type="text"
                      value={formLocation}
                      onChange={(e) => setFormLocation(e.target.value)}
                      placeholder="e.g. Bengaluru, Karnataka"
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  {/* Star Rating */}
                  <div>
                    <label className="block font-bold text-emerald-200 mb-1 flex items-center justify-between">
                      <span>Star Rating (0.0 to 10.0)</span>
                      <span className="text-amber-400 font-mono font-bold">★ {Number(formStarRating).toFixed(1)}/10.0</span>
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="10"
                      value={formStarRating}
                      onChange={(e) => setFormStarRating(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white font-mono focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  {/* Approval Status */}
                  <div>
                    <label className="block font-bold text-emerald-200 mb-1">Publication Status</label>
                    <select
                      value={formApprovalStatus}
                      onChange={(e) => setFormApprovalStatus(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white focus:outline-none cursor-pointer"
                    >
                      <option value="approved">Live on Website (Approved)</option>
                      <option value="pending">Pending Verification</option>
                      <option value="rejected">Rejected / Hidden</option>
                    </select>
                  </div>

                  {/* Avatar URL / Image Upload (Span 2) */}
                  <div className="col-span-1 sm:col-span-2 space-y-2">
                    <label className="block font-bold text-emerald-200">Profile Avatar Photo</label>
                    <div className="flex items-center gap-3">
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-[#0F172A] border border-emerald-500/30 shrink-0 flex items-center justify-center">
                        {formAvatar ? (
                          <Image
                            src={withBasePath(formAvatar)}
                            alt="Avatar"
                            fill
                            sizes="48px"
                            unoptimized
                            className="object-cover"
                          />
                        ) : (
                          <Users className="w-5 h-5 text-emerald-400" />
                        )}
                      </div>

                      <div className="flex-1">
                        <input
                          type="text"
                          value={formAvatar}
                          onChange={(e) => setFormAvatar(e.target.value)}
                          placeholder="Image URL https://... or /images/..."
                          className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white text-xs font-mono focus:outline-none focus:border-emerald-400 mb-1.5"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold cursor-pointer hover:bg-emerald-600/30 transition-colors">
                          <Upload className="w-3 h-3" />
                          <span>{formIsModalUploading ? "Uploading..." : "Upload from Computer"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={formIsModalUploading}
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              const val = validateImageFile(f);
                              if (!val.valid) {
                                alert(val.error);
                                return;
                              }
                              setFormIsModalUploading(true);
                              const reader = new FileReader();
                              reader.onload = (ev) => {
                                setFormAvatar(ev.target?.result as string);
                                setFormIsModalUploading(false);
                              };
                              reader.readAsDataURL(f);
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Bio Narrative (Span 2) */}
                  <div className="col-span-1 sm:col-span-2">
                    <label className="block font-bold text-emerald-200 mb-1">
                      Bio Narrative / Endorsement Quote
                    </label>
                    <textarea
                      rows={3}
                      value={formBio}
                      onChange={(e) => setFormBio(e.target.value)}
                      placeholder="Brief bio, achievements, or career story..."
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                </div>

                {/* Modal Buttons */}
                <div className="pt-3 border-t border-emerald-500/15 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAlumniModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-emerald-500/20 text-emerald-300 hover:text-white font-semibold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-all shadow-md shadow-emerald-950/40 cursor-pointer"
                  >
                    {editingAlumni ? "Update Profile" : "Create Alumni Record"}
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

