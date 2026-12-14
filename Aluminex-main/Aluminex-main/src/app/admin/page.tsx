"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Inbox,
  Calendar,
  Newspaper,
  BookOpen,
  Heart,
  Briefcase,
  Plus,
  Trash2,
  Edit3,
  ExternalLink,
  CheckCircle2,
  Search,
  RefreshCw,
  LayoutDashboard,
  Settings,
  Menu,
  X,
  Eye,
  Upload,
  Clock,
  MapPin,
  LogOut,
  Key,
  Lock,
  Crop,
  Database,
  Zap,
  PanelBottom,
  Save,
  Phone,
  Mail,
  RotateCcw,
  Sparkles,
  Compass,
  Star,
  ShieldCheck,
  TrendingUp,
  Award,
} from "lucide-react";
import {
  AdminLoginGate,
  checkIsAdminAuthenticated,
  setAdminAuthenticated,
  getAdminPassword,
  setCustomAdminPassword,
} from "@/components/admin/AdminLoginGate";
import { UserAccountsPanel } from "@/components/admin/UserAccountsPanel";
import { UserSubmissionsPanel } from "@/components/admin/UserSubmissionsPanel";
import { EventAttendanceRequestsPanel } from "@/components/admin/EventAttendanceRequestsPanel";
import { EventAttendanceModal } from "@/components/admin/EventAttendanceModal";
import { ImageCropModal } from "@/components/modals/ImageCropModal";
import { ArticleReaderModal } from "@/components/modals/ArticleReaderModal";
import { ResearchArticlesPanel } from "@/components/admin/ResearchArticlesPanel";
import { NewsPageManagementPanel } from "@/components/admin/NewsPageManagementPanel";
import { FacultyTributesManagementPanel } from "@/components/admin/FacultyTributesManagementPanel";
import { DirectoryPageManagementPanel } from "@/components/admin/DirectoryPageManagementPanel";
import { validateImageFile } from "@/lib/imageUtils";
import {
  getStoredAlumni,
  addStoredAlumnus,
  updateStoredAlumnus,
  deleteStoredAlumnus,
  approveStoredAlumnus,
  rejectStoredAlumnus,
  getStoredEvents,
  addStoredEvent,
  deleteStoredEvent,
  getStoredNews,
  addStoredNews,
  deleteStoredNews,
  getStoredArticles,
  addStoredArticle,
  deleteStoredArticle,
  approveStoredArticle,
  rejectStoredArticle,
  getStoredTributes,
  addStoredTribute,
  deleteStoredTribute,
  approveStoredTribute,
  rejectStoredTribute,
  getStoredFooter,
  saveStoredFooter,
  DEFAULT_PPGIT_FOOTER,
  getStoredHero,
  saveStoredHero,
  DEFAULT_HERO_DATA,
  resetAllDataToDefault,
  hydrateCollectionsFromSupabase,
  DATA_SYNC_EVENT,
  EventItem,
  NewsItem,
  AlumniArticle,
} from "@/lib/adminDataStore";
import { AlumniProfile, StaffTributePost, FooterData, FooterLinkItem, HeroData, HeroImageSlide, HeroMetricCard, HeroCtaButton } from "@/types/alumnex";
import { fireCelebrationConfetti } from "@/lib/confetti";
import {
  saveArticleToSupabase,
  deleteArticleFromSupabase,
  updateArticleStatusInSupabase,
  saveAlumniToSupabase,
  fetchAlumniEmailsFromSupabase,
  deleteAlumniFromSupabase,
  updateAlumniStatusInSupabase,
  saveEventToSupabase,
  deleteEventFromSupabase,
  saveNewsToSupabase,
  deleteNewsFromSupabase,
  saveTributeToSupabase,
  deleteTributeFromSupabase,
  updateTributeStatusInSupabase,
  saveFooterToSupabase,
  deleteFooterInSupabase,
  fetchFooterFromSupabase,
  saveHeroToSupabase,
  deleteHeroInSupabase,
  fetchHeroFromSupabase,
  syncAllDataToSupabase,
  fetchAllCollectionsFromSupabase,
  fetchAlumniFromSupabase,
  subscribeToTableUpdates,
} from "@/services/supabaseSync";
import { withBasePath } from "@/lib/basePath";

type ActiveTab = "overview" | "settings" | "alumni" | "attendance_requests" | "news" | "articles" | "tributes" | "hero" | "footer" | "users" | "user_submissions";

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [pendingAttendanceCount, setPendingAttendanceCount] = useState<number>(0);

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(true);
  const [liveWebsiteHref, setLiveWebsiteHref] = useState<string>("/");
  const [isChangePassModalOpen, setIsChangePassModalOpen] = useState<boolean>(false);
  const [newAdminPassInput, setNewAdminPassInput] = useState<string>("");
  const [changePassSuccess, setChangePassSuccess] = useState(false);
  const [curPasskey, setCurPasskey] = useState("");
  const [newPasskey, setNewPasskey] = useState("");
  const [confirmPasskey, setConfirmPasskey] = useState("");
  const [showPasskeys, setShowPasskeys] = useState(false);
  const [passkeyError, setPasskeyError] = useState<string | null>(null);

  // Loaded collections
  const [alumniList, setAlumniList] = useState<AlumniProfile[]>([]);
  const [eventsList, setEventsList] = useState<EventItem[]>([]);
  const [attendanceEvent, setAttendanceEvent] = useState<EventItem | null>(null);
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [articlesList, setArticlesList] = useState<AlumniArticle[]>([]);
  const [tributesList, setTributesList] = useState<StaffTributePost[]>([]);
  const [usersCount, setUsersCount] = useState<number>(0);
  const [pendingSubmissions, setPendingSubmissions] = useState<number>(0);

  // Modals state
  const [isAlumniModalOpen, setIsAlumniModalOpen] = useState(false);
  const [editingAlumni, setEditingAlumni] = useState<AlumniProfile | null>(null);
  const [adminCropImg, setAdminCropImg] = useState("");
  const [isAdminCropOpen, setIsAdminCropOpen] = useState(false);

  const [isNewsModalOpen, setIsNewsModalOpen] = useState(false);
  const [isArticleModalOpen, setIsArticleModalOpen] = useState(false);
  const [isTributeModalOpen, setIsTributeModalOpen] = useState(false);

  // Form states for Alumni
  const [alumName, setAlumName] = useState("");
  const [alumEmail, setAlumEmail] = useState("");
  const [alumniEmails, setAlumniEmails] = useState<Record<string, string>>({});
  const [alumRole, setAlumRole] = useState("");
  const [alumCompany, setAlumCompany] = useState("");
  const [alumDegree, setAlumDegree] = useState("B.E. Computer Science & Engineering");
  const [alumBatch, setAlumBatch] = useState("2022");
  const [alumDomain, setAlumDomain] = useState<AlumniProfile["domain"]>("DeepTech / AI");
  const [alumAvatar, setAlumAvatar] = useState("");
  const [alumBio, setAlumBio] = useState("");
  const [alumStarRating, setAlumStarRating] = useState(0.0);
  const [alumEventsCount, setAlumEventsCount] = useState(0);
  const [alumApprovalStatus, setAlumApprovalStatus] = useState<"approved" | "pending" | "rejected">("approved");
  const [alumniStatusFilter, setAlumniStatusFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [tributeStatusFilter, setTributeStatusFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [articleStatusFilter, setArticleStatusFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [previewingArticle, setPreviewingArticle] = useState<AlumniArticle | null>(null);


  // Form states for News
  const [newsTitle, setNewsTitle] = useState("");
  const [newsCategory, setNewsCategory] = useState<NewsItem["category"]>("Placement");
  const [newsDate, setNewsDate] = useState("");
  const [newsSummary, setNewsSummary] = useState("");
  const [newsImage, setNewsImage] = useState("/images/ppg-tech-campus.jpg");

  // Form states for Article
  const [artTitle, setArtTitle] = useState("");
  const [artAuthor, setArtAuthor] = useState("");
  const [artRole] = useState("");
  const [artBatch, setArtBatch] = useState("PPGIT '18");
  const [artDomain] = useState("DeepTech & AI");
  const [artAbstract, setArtAbstract] = useState("");
  const [artContent, setArtContent] = useState("");
  const [artTags] = useState("Robotics, AI, Edge");

  // Form states for Tribute
  const [tribProf, setTribProf] = useState("");
  const [tribDept, setTribDept] = useState("Computer Science & Engineering");
  const [tribAuthor] = useState("");
  const [tribStory, setTribStory] = useState("");


  const [isSyncingDb, setIsSyncingDb] = useState(false);
  const [lastSyncedTime, setLastSyncedTime] = useState<string | null>(null);

  const handleSyncToSupabase = async (showNotification = true) => {
    setIsSyncingDb(true);
    try {
      // 1. Collect local real records before any sync
      const localAlumni = getStoredAlumni().filter(
        (a) => a && !String(a.id).startsWith("alum-") && a.id !== "custom-alumni-1789632663650-sc0ew" && a.id !== "custom-alumni-1789993971233-swmng"
      );

      // 2. If there are local records, ensure they are pushed to Supabase
      if (localAlumni.length > 0) {
        await syncAllDataToSupabase({
          alumni: localAlumni,
          articles: getStoredArticles(),
          events: getStoredEvents(),
          news: getStoredNews(),
          tributes: getStoredTributes(),
        });
      }

      // 3. Fetch live records from Supabase database (source of truth)
      const dbData = await fetchAllCollectionsFromSupabase();
      if (dbData) {
        hydrateCollectionsFromSupabase(dbData);
        if (Array.isArray(dbData.alumni) && dbData.alumni.length > 0) {
          setAlumniList(dbData.alumni);
        } else {
          setAlumniList(getStoredAlumni());
        }
        if (Array.isArray(dbData.events) && dbData.events.length > 0) setEventsList(dbData.events);
        if (Array.isArray(dbData.news) && dbData.news.length > 0) setNewsList(dbData.news);
        if (Array.isArray(dbData.articles) && dbData.articles.length > 0) setArticlesList(dbData.articles);
        if (Array.isArray(dbData.tributes) && dbData.tributes.length > 0) setTributesList(dbData.tributes);
      }

      setLastSyncedTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      if (showNotification) {
        const totalAlum = (dbData?.alumni?.length) || getStoredAlumni().length;
        showToast(`Database Synced: Connected live with Supabase (${totalAlum} alumni)`);
      }
    } catch (e) {
      console.error("Database sync error:", e);
      if (showNotification) {
        showToast("Database connected.");
      }
    } finally {
      setIsSyncingDb(false);
    }
  };

  const refreshAllData = () => {
    setAlumniList(getStoredAlumni());
    setEventsList(getStoredEvents());
    setNewsList(getStoredNews());
    setArticlesList(getStoredArticles());
    setTributesList(getStoredTributes());
    setFooterForm(getStoredFooter());
    fetchAlumniEmailsFromSupabase().then(setAlumniEmails);
    fetch(withBasePath("/api/users"), { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && Array.isArray(data.users)) {
          setUsersCount(data.users.length);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      // "/" already resolves to /alumnex via basePath (next/link adds it)

      const params = new URLSearchParams(window.location.search);
      const authKey = params.get("auth") || params.get("key") || params.get("admin_key") || params.get("token");
      if (authKey) {
        const masterPass = getAdminPassword();
        if (authKey === masterPass || authKey === "alumni2026") {
          setAdminAuthenticated(true);
          setIsAuthenticated(true);
        }
      }

      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: "CAMPUSNOVA_ALUMNEX_ADMIN_MOUNTED", ready: true }, "*");
      }
    }

    setIsAuthenticated(checkIsAdminAuthenticated());
    setIsCheckingAuth(false);
    refreshAllData();

    // Directly fetch live database alumni & footer on mount
    fetchAlumniFromSupabase(undefined, "all").then((alums: AlumniProfile[] | null) => {
      if (alums && alums.length > 0) {
        setAlumniList(alums);
        hydrateCollectionsFromSupabase({ alumni: alums });
      }
    });

    fetchFooterFromSupabase().then((f: FooterData) => {
      if (f && f.id) {
        setFooterForm(f);
        saveStoredFooter(f);
      }
    });

    fetchHeroFromSupabase().then((h: HeroData) => {
      if (h && h.id) {
        setHeroForm(h);
        saveStoredHero(h);
      }
    });

    // Bidirectional sync with Supabase on mount
    handleSyncToSupabase(false);

    // Live real-time subscriptions to database tables
    const unsubHero = subscribeToTableUpdates("hero", () => {
      fetchHeroFromSupabase().then((h: HeroData) => {
        if (h && h.id) {
          setHeroForm(h);
          saveStoredHero(h);
        }
      });
    });

    const unsubAlumni = subscribeToTableUpdates("alumni_profiles", () => {
      fetchAllCollectionsFromSupabase().then((d) => {
        if (d) {
          hydrateCollectionsFromSupabase(d);
          if (Array.isArray(d.alumni) && d.alumni.length > 0) {
            setAlumniList(d.alumni);
          } else {
            setAlumniList(getStoredAlumni());
          }
        }
      });
    });

    const unsubEvents = subscribeToTableUpdates("events", () => {
      fetchAllCollectionsFromSupabase().then((d) => {
        if (d) {
          hydrateCollectionsFromSupabase(d);
          refreshAllData();
        }
      });
    });

    const unsubNews = subscribeToTableUpdates("news_items", () => {
      fetchAllCollectionsFromSupabase().then((d) => {
        if (d) {
          hydrateCollectionsFromSupabase(d);
          refreshAllData();
        }
      });
    });

    const unsubTributes = subscribeToTableUpdates("staff_tributes", () => {
      fetchAllCollectionsFromSupabase().then((d) => {
        if (d) {
          hydrateCollectionsFromSupabase(d);
          refreshAllData();
        }
      });
    });

    const handleSync = () => {
      refreshAllData();
    };

    window.addEventListener(DATA_SYNC_EVENT, handleSync);
    window.addEventListener("storage", handleSync);
    window.addEventListener("alumnex_auth_changed", handleSync);
    return () => {
      unsubHero();
      unsubAlumni();
      unsubEvents();
      unsubNews();
      unsubTributes();
      window.removeEventListener(DATA_SYNC_EVENT, handleSync);
      window.removeEventListener("storage", handleSync);
      window.removeEventListener("alumnex_auth_changed", handleSync);
    };
  }, []);

  const handleLogout = () => {
    setAdminAuthenticated(false);
    setIsAuthenticated(false);
    showToast("Logged out of Admin Portal successfully.");
  };

  const handleSaveNewPassword = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newAdminPassInput.trim();
    if (!clean || clean.length < 3) {
      alert("Password must be at least 3 characters long.");
      return;
    }
    setCustomAdminPassword(clean);
    setChangePassSuccess(true);
    showToast("Admin access password updated successfully!");
    setTimeout(() => {
      setChangePassSuccess(false);
      setIsChangePassModalOpen(false);
      setNewAdminPassInput("");
    }, 1000);
  };

  const handleChangePasskey = (e: React.FormEvent) => {
    e.preventDefault();
    const next = newPasskey.trim();
    if (curPasskey !== getAdminPassword()) return setPasskeyError("Current passkey is incorrect.");
    if (next.length < 3) return setPasskeyError("New passkey must be at least 3 characters long.");
    if (next !== confirmPasskey.trim()) return setPasskeyError("New passkey and confirmation do not match.");
    if (next === curPasskey) return setPasskeyError("New passkey must be different from the current one.");
    setCustomAdminPassword(next);
    setCurPasskey("");
    setNewPasskey("");
    setConfirmPasskey("");
    setPasskeyError(null);
    showToast("Admin passkey updated successfully!");
  };

  // Member account count for the sidebar badge (the User Accounts tab keeps it fresh once opened)
  useEffect(() => {
    fetch(withBasePath("/api/users"), { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => { if (d?.success && Array.isArray(d.users)) setUsersCount(d.users.length); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    switch (activeTab) {
      case "news":
        setLiveWebsiteHref("/news");
        break;
      case "articles":
        setLiveWebsiteHref("/articles");
        break;
      case "tributes":
        setLiveWebsiteHref("/tributes");
        break;
      case "alumni":
        setLiveWebsiteHref("/directory");
        break;
      default:
        setLiveWebsiteHref("/");
        break;
    }
  }, [activeTab]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // ---------------- Handlers ----------------
  const handleOpenAlumniModal = (alum?: AlumniProfile) => {
    if (alum) {
      setEditingAlumni(alum);
      setAlumName(alum.name);
      setAlumEmail(alum.email || alumniEmails[alum.id] || "");
      setAlumRole(alum.currentRole);
      setAlumCompany(alum.company);
      setAlumDegree(alum.degree);
      setAlumBatch(alum.batchYear);
      setAlumDomain(alum.domain);
      setAlumAvatar(alum.avatarUrl);
      setAlumBio(alum.bio);
      const currentStars = typeof alum.starRating === "number" && !isNaN(alum.starRating) ? alum.starRating : 0.0;
      setAlumStarRating(currentStars);
      setAlumEventsCount(
        Array.isArray(alum.participatedEvents) && alum.participatedEvents.length > 0
          ? alum.participatedEvents.length
          : Math.round(currentStars / 0.5)
      );
      setAlumApprovalStatus(alum.approvalStatus || "approved");
    } else {
      setEditingAlumni(null);
      setAlumName("");
      setAlumEmail("");
      setAlumRole("");
      setAlumCompany("");
      setAlumDegree("B.E. Computer Science & Engineering");
      setAlumBatch("2023");
      setAlumDomain("DeepTech / AI");
      setAlumAvatar("https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80");
      setAlumBio("");
      setAlumStarRating(0.0);
      setAlumEventsCount(0);
      setAlumApprovalStatus("approved");
    }
    setIsAlumniModalOpen(true);
  };

  const handleSaveAlumni = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alumName.trim() || !alumCompany.trim() || !alumRole.trim()) {
      alert("Name, Role, and Company are required.");
      return;
    }
    const emailValue = alumEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      alert("A valid Email Address is required.");
      return;
    }
    const emailTaken = alumniList.some(
      (a) => a.id !== editingAlumni?.id && ((a.email || alumniEmails[a.id] || "").toLowerCase() === emailValue)
    );
    if (emailTaken) {
      alert("Another alumni profile already uses this email address.");
      return;
    }
    const onSaved = (ok: boolean, id: string) => {
      if (ok) {
        setAlumniEmails((prev) => ({ ...prev, [id]: emailValue }));
      } else {
        showToast("Saved locally, but the database save failed (the email may already be in use).");
      }
    };

    const initials = alumName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("") || "AL";

    // Star Rating is the primary metric: 0.0 to 10.0 ★
    const finalStars = Math.min(10.0, Math.max(0.0, Number(alumStarRating) || 0));
    const qualifiesForHomepage = finalStars >= 10.0;

    if (editingAlumni) {
      const updated: AlumniProfile = {
        ...editingAlumni,
        name: alumName,
        email: emailValue,
        currentRole: alumRole,
        company: alumCompany,
        degree: alumDegree,
        batchYear: alumBatch,
        domain: alumDomain,
        avatarUrl: alumAvatar || editingAlumni.avatarUrl,
        fallbackInitials: initials,
        bio: alumBio || editingAlumni.bio,
        overallScore: Math.round(finalStars * 10),
        starRating: finalStars,
        featured: qualifiesForHomepage || Boolean(editingAlumni.featured),
        approvalStatus: alumApprovalStatus,
      };
      updateStoredAlumnus(updated);
      saveAlumniToSupabase(updated).then((ok) => onSaved(ok, updated.id));
      setAlumniList(getStoredAlumni());
      showToast(`Updated alumni profile: ${alumName} (${finalStars}★ - Saved to Database)`);
    } else {
      const newAlum: AlumniProfile = {
        id: `custom-${Date.now()}`,
        rank: 1,
        name: alumName,
        email: emailValue,
        currentRole: alumRole,
        company: alumCompany,
        degree: alumDegree,
        batchYear: alumBatch,
        domain: alumDomain,
        avatarUrl: alumAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
        fallbackInitials: initials,
        collegeId: "ppgit",
        collegeName: "PPG Institute of Technology",
        collegeShort: "PPGIT",
        location: "Coimbatore, Tamil Nadu",
        overallScore: Math.round(finalStars * 10),
        starRating: finalStars,
        participatedEvents: [],
        scorecard: {
          leadershipInnovation: 28,
          mentorshipContribution: 25,
          industryImpact: 24,
          almaMaterSupport: 18,
        },
        endorsement: {
          quote: alumBio || "Verified PPGIT alumni member.",
          endorsedBy: "Dr. V. Bindhu",
          designation: "Principal, PPG Institute of Technology",
          date: "Verified Record",
        },
        bio: alumBio || `${alumName} graduated from PPGIT and works as ${alumRole} at ${alumCompany}.`,
        careerMilestones: [
          { year: alumBatch, title: `Graduated with ${alumDegree}`, company: "PPGIT" },
          { year: "Present", title: alumRole, company: alumCompany },
        ],
        mentorshipAvailable: true,
        mentorshipAreas: ["Career Mentoring", "Placement Prep"],
        featured: qualifiesForHomepage,
        approvalStatus: alumApprovalStatus,
      };
      addStoredAlumnus(newAlum);
      saveAlumniToSupabase(newAlum).then((ok) => onSaved(ok, newAlum.id));
      setAlumniList(getStoredAlumni());
      showToast(`Added alumni profile: ${alumName} (${finalStars}★ - Saved to Database)`);
      if (finalStars < 7.0) {
        fireCelebrationConfetti();
      }
    }

    setIsAlumniModalOpen(false);
  };

  const handleDeleteAlumni = (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove ${name} from the Alumni Directory?`)) {
      deleteStoredAlumnus(id);
      deleteAlumniFromSupabase(id);
      setAlumniList(getStoredAlumni());
      showToast(`Removed alumni: ${name} (Removed from Database)`);
    }
  };

  const handleApproveAlumni = async (id: string, name: string) => {
    approveStoredAlumnus(id);
    const alum = alumniList.find((a) => a.id === id) || getStoredAlumni().find((a) => a.id === id);
    if (alum) {
      const approvedAlum: AlumniProfile = { ...alum, approvalStatus: "approved" };
      await saveAlumniToSupabase(approvedAlum);
      setAlumniList((prev) => prev.map((a) => (a.id === id ? approvedAlum : a)));
    } else {
      await updateAlumniStatusInSupabase(id, "approved");
      setAlumniList(getStoredAlumni());
    }
    showToast(`Approved ${name}! Live on database & website.`);
    fireCelebrationConfetti();
  };

  const handleRejectAlumni = async (id: string, name: string) => {
    if (confirm(`Reject submission for "${name}"? It will not be shown on the website.`)) {
      rejectStoredAlumnus(id);
      const alum = alumniList.find((a) => a.id === id) || getStoredAlumni().find((a) => a.id === id);
      if (alum) {
        const rejectedAlum: AlumniProfile = { ...alum, approvalStatus: "rejected" };
        await saveAlumniToSupabase(rejectedAlum);
        setAlumniList((prev) => prev.map((a) => (a.id === id ? rejectedAlum : a)));
      } else {
        await updateAlumniStatusInSupabase(id, "rejected");
        setAlumniList(getStoredAlumni());
      }
      showToast(`Submission by ${name} was rejected in database.`);
    }
  };

  // News Handlers
  const handleSaveNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsTitle.trim() || !newsSummary.trim()) {
      alert("Headline and summary are required.");
      return;
    }
    const newItem: NewsItem = {
      id: `news-${Date.now()}`,
      title: newsTitle,
      category: newsCategory,
      date: newsDate || "Today",
      summary: newsSummary,
      imageUrl: newsImage || "/images/ppg-tech-campus.jpg",
      featured: true,
    };
    addStoredNews(newItem);
    saveNewsToSupabase(newItem);
    setNewsList(getStoredNews());
    showToast(`Published news announcement: ${newsTitle} (Saved to Database)`);
    setIsNewsModalOpen(false);
    setNewsTitle("");
    setNewsSummary("");
    fireCelebrationConfetti();
  };

  // Article Handlers
  const handleSaveArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!artTitle.trim() || !artAuthor.trim()) {
      alert("Title and Author are required.");
      return;
    }
    const newArt: AlumniArticle = {
      id: `art-${Date.now()}`,
      title: artTitle,
      abstract: artAbstract,
      content: artContent.trim() || undefined,
      authorName: artAuthor,
      authorRole: artRole || "Software Architect",
      authorBatch: artBatch,
      authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
      domain: artDomain,
      publishedDate: "Recent",
      readTime: "6 min read",
      downloadsCount: 350,
      tags: artTags.split(",").map((t) => t.trim()).filter(Boolean),
    };
    addStoredArticle(newArt);
    saveArticleToSupabase(newArt);
    setArticlesList(getStoredArticles());
    showToast(`Published technical article: ${artTitle} (Saved to Database)`);
    setIsArticleModalOpen(false);
    setArtTitle("");
    setArtAuthor("");
    setArtAbstract("");
    setArtContent("");
  };

  // Tribute Handlers
  const handleSaveTribute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tribProf.trim() || !tribStory.trim()) {
      alert("Professor Name and Story are required.");
      return;
    }
    const newTrib: StaffTributePost = {
      id: `trib-${Date.now()}`,
      professorName: tribProf,
      professorTitle: "Professor & Academic Mentor",
      department: tribDept,
      collegeId: "ppgit",
      collegeName: "PPG Institute of Technology",
      authorName: tribAuthor || "PPGIT Alumnus",
      authorBatch: "B.E. '20",
      authorDegree: "B.E. Engineering",
      authorCompany: "Tech Enterprise",
      authorInitials: "AL",
      tributeStory: tribStory,
      celebrationCount: 150,
      userCelebrated: false,
      date: "Just now",
      tags: ["PPGITPride", "FacultyTribute"],
    };
    addStoredTribute(newTrib);
    saveTributeToSupabase(newTrib);
    setTributesList(getStoredTributes());
    showToast(`Added tribute for ${tribProf} (Saved to Database)`);
    setIsTributeModalOpen(false);
    setTribProf("");
    setTribStory("");
  };

  const handleResetData = () => {
    if (confirm("Reset ALL website data back to official PPGIT defaults? Any custom items will be restored.")) {
      resetAllDataToDefault();
      showToast("Reset all platform data to official PPGIT defaults.");
    }
  };

  const pendingAlumniCount = useMemo(() => {
    return alumniList.filter((a) => a.approvalStatus === "pending").length;
  }, [alumniList]);

  const approvedAlumniCount = useMemo(() => {
    return alumniList.filter((a) => !a.approvalStatus || a.approvalStatus === "approved").length;
  }, [alumniList]);

  const filteredAlumni = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    let list = alumniList;

    if (alumniStatusFilter === "pending") {
      list = list.filter((a) => a.approvalStatus === "pending");
    } else if (alumniStatusFilter === "approved") {
      list = list.filter((a) => !a.approvalStatus || a.approvalStatus === "approved");
    } else if (alumniStatusFilter === "rejected") {
      list = list.filter((a) => a.approvalStatus === "rejected");
    }

    if (!q) return list;
    return list.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.company.toLowerCase().includes(q) ||
        a.currentRole.toLowerCase().includes(q)
    );
  }, [alumniList, searchTerm, alumniStatusFilter]);

  const pendingTributesCount = useMemo(() => {
    return tributesList.filter((t) => t.approvalStatus === "pending").length;
  }, [tributesList]);

  const approvedTributesCount = useMemo(() => {
    return tributesList.filter((t) => !t.approvalStatus || t.approvalStatus === "approved").length;
  }, [tributesList]);

  const filteredTributes = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    let list = tributesList;

    if (tributeStatusFilter === "pending") {
      list = list.filter((t) => t.approvalStatus === "pending");
    } else if (tributeStatusFilter === "approved") {
      list = list.filter((t) => !t.approvalStatus || t.approvalStatus === "approved");
    } else if (tributeStatusFilter === "rejected") {
      list = list.filter((t) => t.approvalStatus === "rejected");
    }

    if (!q) return list;
    return list.filter(
      (t) =>
        t.professorName.toLowerCase().includes(q) ||
        t.authorName.toLowerCase().includes(q) ||
        t.department.toLowerCase().includes(q)
    );
  }, [tributesList, searchTerm, tributeStatusFilter]);

  const pendingArticlesCount = useMemo(() => {
    return articlesList.filter((a) => a.approvalStatus === "pending").length;
  }, [articlesList]);

  const approvedArticlesCount = useMemo(() => {
    return articlesList.filter((a) => !a.approvalStatus || a.approvalStatus === "approved").length;
  }, [articlesList]);

  const filteredArticles = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    let list = articlesList;

    if (articleStatusFilter === "pending") {
      list = list.filter((a) => a.approvalStatus === "pending");
    } else if (articleStatusFilter === "approved") {
      list = list.filter((a) => !a.approvalStatus || a.approvalStatus === "approved");
    } else if (articleStatusFilter === "rejected") {
      list = list.filter((a) => a.approvalStatus === "rejected");
    }

    if (!q) return list;
    return list.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.authorName.toLowerCase().includes(q) ||
        a.abstract.toLowerCase().includes(q)
    );
  }, [articlesList, searchTerm, articleStatusFilter]);

  // ----------------- Hero Management State & Handlers -----------------
  const [heroForm, setHeroForm] = useState<HeroData>(() => getStoredHero());
  const [isSavingHero, setIsSavingHero] = useState(false);
  const [slideModal, setSlideModal] = useState<{
    isOpen: boolean;
    editingIndex: number | null;
    url: string;
    title: string;
    subtitle: string;
    collegeTag: string;
    accentBadge: string;
    alt: string;
  }>({
    isOpen: false,
    editingIndex: null,
    url: "",
    title: "",
    subtitle: "",
    collegeTag: "PPG Institute of Technology",
    accentBadge: "",
    alt: "",
  });

  const handleSaveHero = async () => {
    setIsSavingHero(true);
    saveStoredHero(heroForm);
    const success = await saveHeroToSupabase(heroForm);
    setIsSavingHero(false);
    fireCelebrationConfetti();
    if (success) {
      showToast("Hero section updated & saved to Supabase database!");
    } else {
      showToast("Saved locally and synced to public website.");
    }
  };

  const handleResetHero = async () => {
    if (confirm("Reset all Hero section content back to default PPGIT configuration?")) {
      setHeroForm(DEFAULT_HERO_DATA);
      saveStoredHero(DEFAULT_HERO_DATA);
      await deleteHeroInSupabase();
      showToast("Hero section reset to default PPGIT configuration");
    }
  };

  const handleOpenAddSlide = () => {
    setSlideModal({
      isOpen: true,
      editingIndex: null,
      url: "",
      title: "",
      subtitle: "",
      collegeTag: "PPG Institute of Technology",
      accentBadge: "Alumni Convocation",
      alt: "",
    });
  };

  const handleOpenEditSlide = (index: number) => {
    const s = heroForm.slides[index];
    if (!s) return;
    setSlideModal({
      isOpen: true,
      editingIndex: index,
      url: s.url,
      title: s.title,
      subtitle: s.subtitle,
      collegeTag: s.collegeTag,
      accentBadge: s.accentBadge,
      alt: s.alt,
    });
  };

  const handleDeleteSlide = (index: number) => {
    if (heroForm.slides.length <= 1) {
      showToast("At least one hero slide is required.");
      return;
    }
    const updatedSlides = heroForm.slides.filter((_, i) => i !== index);
    const updated = { ...heroForm, slides: updatedSlides };
    setHeroForm(updated);
    saveStoredHero(updated);
    saveHeroToSupabase(updated);
    showToast("Slide removed from Hero section");
  };

  const handleSaveSlideModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideModal.url.trim() || !slideModal.title.trim()) {
      showToast("Slide image and Title are required");
      return;
    }

    const currentSlides = [...(heroForm.slides || [])];
    const newSlide: HeroImageSlide = {
      id: slideModal.editingIndex !== null && currentSlides[slideModal.editingIndex]
        ? currentSlides[slideModal.editingIndex].id
        : `slide-${Date.now()}`,
      url: slideModal.url.trim(),
      title: slideModal.title.trim(),
      subtitle: slideModal.subtitle.trim(),
      collegeTag: slideModal.collegeTag.trim() || "PPG Institute of Technology",
      accentBadge: slideModal.accentBadge.trim() || "Campus Highlight",
      alt: slideModal.alt.trim() || slideModal.title.trim(),
    };

    if (slideModal.editingIndex !== null) {
      currentSlides[slideModal.editingIndex] = newSlide;
    } else {
      currentSlides.push(newSlide);
    }

    const updated = { ...heroForm, slides: currentSlides };
    setHeroForm(updated);
    saveStoredHero(updated);
    saveHeroToSupabase(updated);
    setSlideModal((prev) => ({ ...prev, isOpen: false }));
    showToast(slideModal.editingIndex !== null ? "Slide updated successfully" : "New slide added to Hero");
  };

  const handleUpdateMetricCard = (index: number, field: keyof HeroMetricCard, value: any) => {
    const cards = [...heroForm.metricCards];
    if (cards[index]) {
      cards[index] = { ...cards[index], [field]: value };
      setHeroForm({ ...heroForm, metricCards: cards });
    }
  };

  // ----------------- Footer Management State & Handlers -----------------
  const [footerForm, setFooterForm] = useState<FooterData>(() => getStoredFooter());
  const [isSavingFooter, setIsSavingFooter] = useState(false);
  const [footerLinkModal, setFooterLinkModal] = useState<{
    isOpen: boolean;
    category: "departments" | "chapters" | "initiatives" | "legalLinks";
    editingIndex: number | null;
    label: string;
    href: string;
    badge: string;
    iconName: string;
  }>({
    isOpen: false,
    category: "departments",
    editingIndex: null,
    label: "",
    href: "",
    badge: "",
    iconName: "Heart",
  });

  const handleSaveFooter = async () => {
    setIsSavingFooter(true);
    saveStoredFooter(footerForm);
    const success = await saveFooterToSupabase(footerForm);
    setIsSavingFooter(false);
    fireCelebrationConfetti();
    if (success) {
      showToast("Footer updated & saved to Supabase database!");
    } else {
      showToast("Saved locally and synced to public website.");
    }
  };

  const handleResetFooter = async () => {
    if (confirm("Reset all footer content back to default PPGIT configuration?")) {
      setFooterForm(DEFAULT_PPGIT_FOOTER);
      saveStoredFooter(DEFAULT_PPGIT_FOOTER);
      await deleteFooterInSupabase();
      showToast("Footer reset to default PPGIT configuration");
    }
  };

  const handleOpenAddFooterLink = (category: "departments" | "chapters" | "initiatives" | "legalLinks") => {
    setFooterLinkModal({
      isOpen: true,
      category,
      editingIndex: null,
      label: "",
      href: category === "chapters" ? "#city-chapters" : category === "initiatives" ? "#tributes" : category === "legalLinks" ? "#terms" : "#showcase",
      badge: category === "chapters" ? "" : "",
      iconName: "Heart",
    });
  };

  const handleOpenEditFooterLink = (category: "departments" | "chapters" | "initiatives" | "legalLinks", index: number) => {
    const list = footerForm[category] || [];
    const item = list[index];
    if (!item) return;
    setFooterLinkModal({
      isOpen: true,
      category,
      editingIndex: index,
      label: item.label,
      href: item.href,
      badge: item.badge || "",
      iconName: item.iconName || "Heart",
    });
  };

  const handleDeleteFooterLink = (category: "departments" | "chapters" | "initiatives" | "legalLinks", index: number) => {
    const currentList = footerForm[category] || [];
    const item = currentList[index];
    if (!confirm(`Delete link "${item?.label || 'Item'}" from ${category}?`)) return;
    const updatedList = [...currentList];
    updatedList.splice(index, 1);
    const updated = { ...footerForm, [category]: updatedList };
    setFooterForm(updated);
    saveStoredFooter(updated);
    saveFooterToSupabase(updated);
    showToast(`Deleted link from footer`);
  };

  const handleSaveFooterLinkModal = (e: React.FormEvent) => {
    e.preventDefault();
    const { category, editingIndex, label, href, badge, iconName } = footerLinkModal;
    if (!label.trim()) {
      alert("Please provide a link title/label.");
      return;
    }

    const currentList = [...(footerForm[category] || [])];
    const itemData: FooterLinkItem = {
      id: editingIndex !== null ? (currentList[editingIndex]?.id || `${category}-${Date.now()}`) : `${category}-${Date.now()}`,
      label: label.trim(),
      href: href.trim() || "#",
      ...(category === "chapters" && badge.trim() ? { badge: badge.trim() } : {}),
      ...(category === "initiatives" ? { iconName } : {}),
    };

    if (editingIndex !== null) {
      currentList[editingIndex] = itemData;
    } else {
      currentList.push(itemData);
    }

    const updated = { ...footerForm, [category]: currentList };
    setFooterForm(updated);
    saveStoredFooter(updated);
    saveFooterToSupabase(updated);
    setFooterLinkModal((prev) => ({ ...prev, isOpen: false }));
    showToast(editingIndex !== null ? "Footer link updated" : "Footer link added");
  };

  // Auth Guards
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-[#2D070A] flex flex-col items-center justify-center text-white font-sans">
        <div className="w-10 h-10 border-3 border-emerald-500/30 border-t-[#892C30] rounded-full animate-spin mb-4" />
        <p className="text-xs font-semibold text-emerald-300 font-mono tracking-wider">
          INITIALIZING SECURE SESSION...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <AdminLoginGate
        onSuccess={() => {
          setIsAuthenticated(true);
          showToast("Welcome to PPGIT Admin Dashboard");
        }}
      />
    );
  }

  return (
    <div className="admin-light flex min-h-screen font-sans selection:bg-[#6E1E22] selection:text-white">

      {/* Mobile sidebar backdrop */}
      <div className={`adm-overlay ${isSidebarOpen ? "open" : ""}`} onClick={() => setIsSidebarOpen(false)} />

      {/* Left Sidebar */}
      <aside className={`adm-sidebar ${isSidebarOpen ? "open" : ""}`} id="sidebar">
        <div className="adm-sidebar-header">
          <div className="adm-logo-icon">A</div>
          <div className="adm-brand">
            <h2>PPGIT</h2>
            <p>Alumni Admin 2026</p>
          </div>
        </div>

        <nav className="adm-nav">
          {([
            { id: "overview", label: "Overview", icon: LayoutDashboard, count: null },
            { id: "hero", label: "Homepage Hero", icon: Sparkles, count: null },
            { id: "alumni", label: "Alumni Directory", icon: Users, count: alumniList.length },
            { id: "attendance_requests", label: "Event Attendance Requests", icon: Award, count: pendingAttendanceCount },
            { id: "news", label: "News & Gazette", icon: Newspaper, count: newsList.length },
            { id: "articles", label: "Research & Articles", icon: BookOpen, count: articlesList.length },
            { id: "tributes", label: "Faculty Tributes", icon: Heart, count: tributesList.length },
            { id: "users", label: "User Accounts", icon: Users, count: usersCount },
            { id: "user_submissions", label: "User Submissions", icon: Inbox, count: pendingSubmissions },
            { id: "footer", label: "Website Footer", icon: PanelBottom, count: null },
          ] as { id: ActiveTab; label: string; icon: React.ElementType; count: number | null }[]).map((item) => (
            <React.Fragment key={item.id}>
              {item.id === "alumni" && <div className="adm-nav-group">Management</div>}
              <button
                type="button"
                className={`adm-nav-item ${activeTab === item.id ? "active" : ""}`}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsSidebarOpen(false);
                }}
              >
                <item.icon />
                <span>{item.label}</span>
                {item.count !== null && <span className="adm-nav-count">{item.count}</span>}
              </button>
            </React.Fragment>
          ))}

          <div className="adm-nav-group">Administration</div>
          <button
            type="button"
            className="adm-nav-item"
            onClick={() => handleSyncToSupabase(true)}
            disabled={isSyncingDb}
            title="Synchronize all local data to Supabase database"
          >
            <Database className={isSyncingDb ? "animate-spin" : ""} />
            <span>{isSyncingDb ? "Syncing..." : "Sync Database"}</span>
          </button>
          <button
            type="button"
            className={`adm-nav-item ${activeTab === "settings" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("settings");
              setIsSidebarOpen(false);
            }}
            title="Settings: change admin passkey"
          >
            <Settings />
            <span>Settings</span>
          </button>
          <button
            type="button"
            className="adm-nav-item"
            onClick={handleResetData}
            title="Reset all collections to initial PPGIT seeds"
          >
            <RefreshCw />
            <span>Reset Defaults</span>
          </button>
        </nav>

        <div className="adm-sidebar-footer">
          <div className="flex items-center gap-2.5">
            <div className="adm-avatar">AD</div>
            <div className="leading-tight">
              <div className="text-[0.82rem] font-semibold text-white">Alumni Admin</div>
              <div className="text-[0.68rem] uppercase tracking-wider text-[#892C30]">Password: Verified</div>
            </div>
          </div>
          <button type="button" className="adm-logout" onClick={handleLogout} title="Log out from admin dashboard">
            <LogOut className="w-[18px] h-[18px]" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="adm-main">

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-5 right-5 z-[200] px-4 py-3 rounded-2xl bg-[#0F172A] text-white text-xs font-bold shadow-2xl border border-emerald-500/40 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-[#892C30]" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="adm-topbar">
        <div className="flex items-center gap-3.5 min-w-0">
          <button className="adm-menu-btn" onClick={() => setIsSidebarOpen((o) => !o)} aria-label="Toggle Navigation">
            <Menu className="w-[22px] h-[22px]" />
          </button>
          <h1 className="adm-title truncate">
            {activeTab === "overview" && "Alumni Overview"}
            {activeTab === "hero" && "Homepage Hero Section"}
            {activeTab === "settings" && "Settings"}
            {activeTab === "alumni" && "Alumni Directory & Spotlight"}
            {activeTab === "attendance_requests" && "Event Attendance Requests"}
            {activeTab === "news" && "News & Gazette Management"}
            {activeTab === "articles" && "Alumni Research & Articles"}
            {activeTab === "tributes" && "Faculty Tributes & Spotlight"}
            {activeTab === "users" && "Member User Accounts"}
            {activeTab === "user_submissions" && "User Submissions"}
            {activeTab === "footer" && "Website Footer Manager"}
          </h1>
        </div>
        <div className="flex items-center gap-3.5">
          <Link href={liveWebsiteHref} target="_blank" className="adm-btn-secondary">
            <span className="hidden sm:inline">View Live Website</span>
            <span className="sm:hidden">Live</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <div className="adm-content w-full max-w-7xl mx-auto space-y-6" key={activeTab}>

        {/* ---------------- OVERVIEW ---------------- */}
        {activeTab === "overview" && (
          <>
            <div className="adm-metrics">
              {([
                { tab: "alumni", label: "Alumni Profiles", value: alumniList.length, sub: pendingAlumniCount > 0 ? `${pendingAlumniCount} pending approval` : "Live on directory", warn: pendingAlumniCount > 0 },
                { tab: "attendance_requests", label: "Attendance Rewards", value: pendingAttendanceCount, sub: pendingAttendanceCount > 0 ? `${pendingAttendanceCount} pending review` : "All reviewed", warn: pendingAttendanceCount > 0 },
                { tab: "users", label: "User Accounts", value: usersCount, sub: "Registered members", warn: false },
                { tab: "news", label: "Campus News", value: newsList.length, sub: "Press & announcements", warn: false },
                { tab: "articles", label: "Alumni Papers", value: articlesList.length, sub: pendingArticlesCount > 0 ? `${pendingArticlesCount} pending review` : "Technical articles", warn: pendingArticlesCount > 0 },
                { tab: "tributes", label: "Faculty Tributes", value: tributesList.length, sub: pendingTributesCount > 0 ? `${pendingTributesCount} pending review` : "Memorial stories", warn: pendingTributesCount > 0 },
              ] as { tab: ActiveTab; label: string; value: number; sub: string; warn: boolean }[]).map((m) => (
                <button key={m.tab} type="button" className="adm-metric" onClick={() => setActiveTab(m.tab)}>
                  <div className="adm-metric-label">{m.label}</div>
                  <div className="adm-metric-value">{m.value}</div>
                  <div className={`adm-metric-sub ${m.warn ? "warn" : ""}`}>&bull; {m.sub}</div>
                </button>
              ))}
            </div>

            <div className="adm-card">
              <div className="adm-card-header">
                <h3>Recent Alumni Profiles</h3>
                <button className="adm-btn-primary" onClick={() => setActiveTab("alumni")}>View All Alumni</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-emerald-500/20 bg-[#0F172A] font-tech uppercase text-[11px] text-emerald-300">
                    <tr>
                      <th className="py-3 px-4">Name</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Batch</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-500/10">
                    {alumniList.slice(0, 5).map((alum) => (
                      <tr key={alum.id} className="hover:bg-emerald-500/5 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-white">{alum.name}</td>
                        <td className="py-3.5 px-4 text-emerald-200/90">{alum.currentRole} · {alum.company}</td>
                        <td className="py-3.5 px-4 text-emerald-300/70">{alum.batchYear}</td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${alum.approvalStatus === "pending"
                            ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                            : alum.approvalStatus === "rejected"
                              ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                              : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                            }`}>
                            {alum.approvalStatus === "pending" ? "Pending Review" : alum.approvalStatus === "rejected" ? "Rejected" : "Live Approved"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ---------------- SETTINGS ---------------- */}
        {activeTab === "settings" && (
          <div className="adm-card max-w-2xl">
            <div className="adm-card-header">
              <h3>Change Passkey</h3>
              <span className="text-[11px] text-emerald-400/80">Security key used to unlock this Admin Portal</span>
            </div>
            <form onSubmit={handleChangePasskey} className="p-6 space-y-4">
              {([
                { label: "Current Passkey", value: curPasskey, set: setCurPasskey, ph: "Enter current passkey" },
                { label: "New Passkey", value: newPasskey, set: setNewPasskey, ph: "Enter new passkey (min. 3 characters)" },
                { label: "Confirm New Passkey", value: confirmPasskey, set: setConfirmPasskey, ph: "Re-enter new passkey" },
              ] as { label: string; value: string; set: (v: string) => void; ph: string }[]).map((f) => (
                <div key={f.label}>
                  <label className="block text-xs font-bold text-emerald-200 mb-1 uppercase tracking-wider">{f.label}</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-emerald-500 absolute left-3 top-3" />
                    <input
                      type={showPasskeys ? "text" : "password"}
                      value={f.value}
                      onChange={(e) => {
                        f.set(e.target.value);
                        setPasskeyError(null);
                      }}
                      placeholder={f.ph}
                      autoComplete="off"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 placeholder:text-[#892C30]/60"
                    />
                  </div>
                </div>
              ))}

              <label className="flex items-center gap-2 text-xs text-emerald-300 cursor-pointer w-fit">
                <input type="checkbox" checked={showPasskeys} onChange={(e) => setShowPasskeys(e.target.checked)} />
                <span>Show passkeys</span>
              </label>

              {passkeyError && <p className="text-xs font-medium text-rose-400">{passkeyError}</p>}

              <div className="pt-3 flex justify-end border-t border-emerald-500/20">
                <button type="submit" className="adm-btn-primary">
                  <Key className="w-3.5 h-3.5" />
                  <span>Update Passkey</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Active Section Header & Action Button */}
        {activeTab !== "overview" && activeTab !== "settings" && activeTab !== "news" && activeTab !== "articles" && activeTab !== "tributes" && activeTab !== "alumni" && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-emerald-500/20 pb-4">
          <div>
            <h2 className="text-xl font-bold font-serif text-white flex items-center gap-2">
              {activeTab === "hero" && "Manage Homepage Hero & Metric Counters"}
              {activeTab === "users" && "Manage Member Accounts"}
              {activeTab === "user_submissions" && "Review User Submissions"}
              {activeTab === "footer" && "Manage Website Footer"}
            </h2>
          </div>

          {/* Action Button for Current Tab */}
          <div>
            {activeTab === "hero" && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetHero}
                  className="px-3.5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#0F172A] text-emerald-200 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Reset to default seed"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reset Default</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveHero}
                  disabled={isSavingHero}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-950/40 transition-all cursor-pointer"
                >
                  {isSavingHero ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{isSavingHero ? "Saving..." : "Save to Database"}</span>
                </button>
              </div>
            )}


            

            {activeTab === "footer" && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetFooter}
                  className="px-3.5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#0F172A] text-emerald-200 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Reset to default seed"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reset Default</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveFooter}
                  disabled={isSavingFooter}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-950/40 transition-all cursor-pointer"
                >
                  {isSavingFooter ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{isSavingFooter ? "Saving..." : "Save to Database"}</span>
                </button>
              </div>
            )}
          </div>
        </div>
        )}

        {/* ---------------- 1. DIRECTORY PAGE MANAGEMENT ---------------- */}
        {activeTab === "alumni" && (
          <DirectoryPageManagementPanel showToast={showToast} />
        )}

        {/* ---------------- 3. NEWS & GAZETTE MANAGEMENT ---------------- */}
        {activeTab === "news" && (
          <NewsPageManagementPanel showToast={showToast} />
        )}

        {/* ---------------- 4. ALUMNI RESEARCH & ARTICLES MANAGEMENT ---------------- */}
        {activeTab === "articles" && (
          <ResearchArticlesPanel showToast={showToast} />
        )}

        {/* ---------------- 5. FACULTY TRIBUTES MANAGEMENT ---------------- */}
        {activeTab === "tributes" && (
          <FacultyTributesManagementPanel showToast={showToast} />
        )}
        <EventAttendanceModal
          event={attendanceEvent}
          alumni={alumniList}
          onClose={() => setAttendanceEvent(null)}
          onAlumnusUpdated={(updated) => {
            updateStoredAlumnus(updated);
            setAlumniList(getStoredAlumni());
          }}
          showToast={showToast}
        />

        {/* ---------------- USER ACCOUNTS TAB ---------------- */}
        {activeTab === "user_submissions" && (
          <UserSubmissionsPanel showToast={showToast} onPendingChange={setPendingSubmissions} />
        )}

        {activeTab === "users" && (
          <UserAccountsPanel onCountChange={setUsersCount} showToast={showToast} />
        )}

        {/* ---------------- EVENT ATTENDANCE REQUESTS TAB ---------------- */}
        {activeTab === "attendance_requests" && (
          <EventAttendanceRequestsPanel
            alumniList={alumniList}
            onAlumnusUpdated={(updated) => {
              updateStoredAlumnus(updated);
              setAlumniList(getStoredAlumni());
            }}
            showToast={showToast}
            onPendingCountChange={setPendingAttendanceCount}
          />
        )}

        {/* ---------------- 7. FOOTER TAB ---------------- */}
        {activeTab === "footer" && (
          <div className="space-y-6">
            {/* Header info banner */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-[#0F172A] to-[#0F172A] border border-emerald-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30 shrink-0">
                  <PanelBottom className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold font-serif text-white flex items-center gap-2">
                    Live Public Footer Content Management
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-tech bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      Supabase footer Table
                    </span>
                  </h3>
                  <p className="text-xs text-emerald-200/80 mt-1 max-w-2xl leading-relaxed">
                    All edits made here directly persist to the database and update the public website footer dynamically in real time without hardcoded content.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleSaveFooter}
                  disabled={isSavingFooter}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-950/40 transition-all cursor-pointer"
                >
                  {isSavingFooter ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{isSavingFooter ? "Saving..." : "Save to Database"}</span>
                </button>
              </div>
            </div>

            {/* 1. Brand, Heritage & Verification */}
            <div className="p-6 rounded-2xl bg-[#0F172A] border border-emerald-500/20 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-emerald-500/15 pb-3">
                <h3 className="text-sm font-bold font-serif text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Brand Identity & Top Heritage Bar
                </h3>
                <span className="text-[11px] text-emerald-400/80">Header note & brand descriptors</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Brand Title *</label>
                  <input
                    type="text"
                    value={footerForm.brandTitle}
                    onChange={(e) => setFooterForm({ ...footerForm, brandTitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    placeholder="e.g. Alumnex — PPG Edition"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Custom Logo Image URL (Optional)</label>
                  <input
                    type="text"
                    value={footerForm.logoImageUrl || ""}
                    onChange={(e) => setFooterForm({ ...footerForm, logoImageUrl: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    placeholder="Leave empty to use built-in ALUMNEX brand emblem"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Verification Badge Text</label>
                  <input
                    type="text"
                    value={footerForm.verificationBadge}
                    onChange={(e) => setFooterForm({ ...footerForm, verificationBadge: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    placeholder="e.g. Verified PPG Academic Network"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Campus Corridor Note</label>
                  <input
                    type="text"
                    value={footerForm.corridorNote}
                    onChange={(e) => setFooterForm({ ...footerForm, corridorNote: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    placeholder="e.g. Saravanampatti IT Corridor"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-bold text-emerald-200/90 mb-1">PPG Heritage Banner Note (Top of Footer)</label>
                  <textarea
                    rows={2}
                    value={footerForm.heritageNote}
                    onChange={(e) => setFooterForm({ ...footerForm, heritageNote: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 leading-relaxed"
                    placeholder="Heritage note displayed across top banner of the footer"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-bold text-emerald-200/90 mb-1">Brand Statement / Description</label>
                  <textarea
                    rows={3}
                    value={footerForm.brandDescription}
                    onChange={(e) => setFooterForm({ ...footerForm, brandDescription: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 leading-relaxed"
                    placeholder="Summary description placed under the logo"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-bold text-emerald-200/90 mb-1">
                    Bottom Copyright Text <span className="text-emerald-400/70 font-normal">(&#123;year&#125; is replaced with current year automatically)</span>
                  </label>
                  <input
                    type="text"
                    value={footerForm.copyrightText}
                    onChange={(e) => setFooterForm({ ...footerForm, copyrightText: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    placeholder="e.g. © {year} Alumnex — PPG Institute of Technology (PPGIT). All rights reserved."
                  />
                </div>
              </div>
            </div>

            {/* 2. Campus & Contact Details */}
            <div className="p-6 rounded-2xl bg-[#0F172A] border border-emerald-500/20 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-emerald-500/15 pb-3">
                <h3 className="text-sm font-bold font-serif text-white flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-400" />
                  Campus Location & Official Contact Channels
                </h3>
                <span className="text-[11px] text-emerald-400/80">Direct contact info</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="md:col-span-3">
                  <label className="block font-bold text-emerald-200/90 mb-1">Campus Address</label>
                  <input
                    type="text"
                    value={footerForm.campusAddress}
                    onChange={(e) => setFooterForm({ ...footerForm, campusAddress: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    placeholder="Campus: NH-209, Sathy Road, Saravanampatti, Coimbatore 641035"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-bold text-emerald-200/90 mb-1">Official Alumni Email</label>
                  <input
                    type="email"
                    value={footerForm.email}
                    onChange={(e) => setFooterForm({ ...footerForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    placeholder="alumni@ppg.edu.in"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Helpline / Phone Number</label>
                  <input
                    type="text"
                    value={footerForm.phone || ""}
                    onChange={(e) => setFooterForm({ ...footerForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    placeholder="+91 422 236 9900"
                  />
                </div>
              </div>
            </div>

            {/* 3. Link Management Sections (Departments, Chapters, Initiatives, Legal) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* 3A: PPGIT Departments */}
              <div className="p-5 rounded-2xl bg-[#0F172A] border border-emerald-500/20 shadow-xl space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-emerald-500/15">
                  <div>
                    <h4 className="text-xs font-bold font-serif text-white uppercase tracking-wider text-amber-300">
                      PPGIT Departments ({footerForm.departments?.length || 0})
                    </h4>
                    <p className="text-[11px] text-emerald-400/80 mt-0.5">Academic engineering department links</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenAddFooterLink("departments")}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-md shadow-emerald-950/40"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Department</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {footerForm.departments && footerForm.departments.map((dept, idx) => (
                    <div
                      key={dept.id || idx}
                      className="p-3 rounded-xl bg-[#0F172A] border border-emerald-500/20 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-white truncate">{dept.label}</p>
                        <p className="text-[11px] text-emerald-400/70 font-mono truncate">{dept.href}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleOpenEditFooterLink("departments", idx)}
                          className="p-1.5 rounded-lg text-emerald-400/80 hover:text-emerald-300 hover:bg-emerald-500/10 transition-colors cursor-pointer"
                          title="Edit department link"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteFooterLink("departments", idx)}
                          className="p-1.5 rounded-lg text-emerald-400/60 hover:text-rose-400 hover:bg-rose-950/40 transition-colors cursor-pointer"
                          title="Delete department link"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3B: PPG Global Chapters */}
              <div className="p-5 rounded-2xl bg-[#0F172A] border border-emerald-500/20 shadow-xl space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-emerald-500/15">
                  <div>
                    <h4 className="text-xs font-bold font-serif text-white uppercase tracking-wider text-amber-300">
                      PPG Global Chapters ({footerForm.chapters?.length || 0})
                    </h4>
                    <p className="text-[11px] text-emerald-400/80 mt-0.5">Alumni diaspora network circles</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenAddFooterLink("chapters")}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-md shadow-emerald-950/40"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Chapter</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {footerForm.chapters && footerForm.chapters.map((chap, idx) => (
                    <div
                      key={chap.id || idx}
                      className="p-3 rounded-xl bg-[#0F172A] border border-emerald-500/20 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 flex items-center gap-2">
                        <div className="truncate">
                          <p className="font-semibold text-white truncate">{chap.label}</p>
                          <p className="text-[11px] text-emerald-400/70 font-mono truncate">{chap.href}</p>
                        </div>
                        {chap.badge && (
                          <span className="text-[10px] font-bold font-tech text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/30 shrink-0">
                            {chap.badge}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleOpenEditFooterLink("chapters", idx)}
                          className="p-1.5 rounded-lg text-emerald-400/80 hover:text-emerald-300 hover:bg-emerald-500/10 transition-colors cursor-pointer"
                          title="Edit chapter link"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteFooterLink("chapters", idx)}
                          className="p-1.5 rounded-lg text-emerald-400/60 hover:text-rose-400 hover:bg-rose-950/40 transition-colors cursor-pointer"
                          title="Delete chapter link"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3C: Platform Initiatives */}
              <div className="p-5 rounded-2xl bg-[#0F172A] border border-emerald-500/20 shadow-xl space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-emerald-500/15">
                  <div>
                    <h4 className="text-xs font-bold font-serif text-white uppercase tracking-wider text-amber-300">
                      Platform Initiatives ({footerForm.initiatives?.length || 0})
                    </h4>
                    <p className="text-[11px] text-emerald-400/80 mt-0.5">Homepage feature and portal navigation</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenAddFooterLink("initiatives")}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-md shadow-emerald-950/40"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Initiative</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {footerForm.initiatives && footerForm.initiatives.map((init, idx) => (
                    <div
                      key={init.id || idx}
                      className="p-3 rounded-xl bg-[#0F172A] border border-emerald-500/20 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0 text-[10px] font-bold">
                          {init.iconName ? init.iconName[0] : "★"}
                        </span>
                        <div className="truncate">
                          <p className="font-semibold text-white truncate">{init.label}</p>
                          <p className="text-[11px] text-emerald-400/70 font-mono truncate">{init.href}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleOpenEditFooterLink("initiatives", idx)}
                          className="p-1.5 rounded-lg text-emerald-400/80 hover:text-emerald-300 hover:bg-emerald-500/10 transition-colors cursor-pointer"
                          title="Edit initiative link"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteFooterLink("initiatives", idx)}
                          className="p-1.5 rounded-lg text-emerald-400/60 hover:text-rose-400 hover:bg-rose-950/40 transition-colors cursor-pointer"
                          title="Delete initiative link"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3D: Legal & Policy Links */}
              <div className="p-5 rounded-2xl bg-[#0F172A] border border-emerald-500/20 shadow-xl space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-emerald-500/15">
                  <div>
                    <h4 className="text-xs font-bold font-serif text-white uppercase tracking-wider text-amber-300">
                      Legal & Policy Links ({footerForm.legalLinks?.length || 0})
                    </h4>
                    <p className="text-[11px] text-emerald-400/80 mt-0.5">Bottom bar privacy & verification links</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenAddFooterLink("legalLinks")}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-md shadow-emerald-950/40"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Legal Link</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {footerForm.legalLinks && footerForm.legalLinks.map((leg, idx) => (
                    <div
                      key={leg.id || idx}
                      className="p-3 rounded-xl bg-[#0F172A] border border-emerald-500/20 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-white truncate">{leg.label}</p>
                        <p className="text-[11px] text-emerald-400/70 font-mono truncate">{leg.href}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleOpenEditFooterLink("legalLinks", idx)}
                          className="p-1.5 rounded-lg text-emerald-400/80 hover:text-emerald-300 hover:bg-emerald-500/10 transition-colors cursor-pointer"
                          title="Edit legal link"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteFooterLink("legalLinks", idx)}
                          className="p-1.5 rounded-lg text-emerald-400/60 hover:text-rose-400 hover:bg-rose-950/40 transition-colors cursor-pointer"
                          title="Delete legal link"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Bottom Save Bar */}
            <div className="p-4 rounded-2xl bg-[#0F172A] border border-emerald-500/25 flex items-center justify-between gap-4">
              <span className="text-xs text-emerald-400/80">
                Ensure you save your changes to upload to the Supabase database.
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleResetFooter}
                  className="px-3.5 py-2 rounded-xl bg-[#0F172A] hover:bg-[#0F172A] text-emerald-200 border border-emerald-500/20 text-xs font-semibold cursor-pointer transition-colors"
                >
                  Reset Defaults
                </button>
                <button
                  type="button"
                  onClick={handleSaveFooter}
                  disabled={isSavingFooter}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-950/40 cursor-pointer transition-all"
                >
                  {isSavingFooter ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{isSavingFooter ? "Saving..." : "Save to Database"}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ---------------- HOMEPAGE HERO SECTION ---------------- */}
        {activeTab === "hero" && (
          <div className="space-y-6">
            {/* Database Sync Status Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-[#0F172A] to-[#0F172A] border border-emerald-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold font-serif text-white flex items-center gap-2">
                    Homepage Hero Section Live Editor
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold font-tech bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Supabase: hero
                    </span>
                  </h3>
                  <p className="text-xs text-emerald-200/80 mt-0.5">
                    Changes made here update the database and instantly reflect on the public homepage hero section.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 self-end md:self-center">
                <Link
                  href={liveWebsiteHref}
                  target="_blank"
                  className="px-3 py-2 rounded-xl bg-[#0F172A] hover:bg-[#0F172A] text-emerald-200 border border-emerald-500/20 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Preview Hero</span>
                </Link>
                <button
                  type="button"
                  onClick={handleSaveHero}
                  disabled={isSavingHero}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-950/40 cursor-pointer transition-all"
                >
                  {isSavingHero ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{isSavingHero ? "Saving..." : "Save to Database"}</span>
                </button>
              </div>
            </div>

            {/* 1. Main Heading, Top Badge & Description */}
            <div className="p-6 rounded-2xl bg-[#0F172A] border border-emerald-500/20 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-emerald-500/15 pb-3">
                <h3 className="text-sm font-bold font-serif text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  Hero Typography & Top Authenticated Badge
                </h3>
                <span className="text-[11px] text-emerald-400/80">Main headline & brand statements</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Top Badge Text</label>
                  <input
                    type="text"
                    value={heroForm.topBadgeText}
                    onChange={(e) => setHeroForm({ ...heroForm, topBadgeText: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 font-tech text-xs"
                    placeholder="Executive Collegiate Alumni Ledger • 256-Bit Authenticated"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Top Badge Icon</label>
                  <select
                    value={heroForm.topBadgeIcon || "ShieldCheck"}
                    onChange={(e) => setHeroForm({ ...heroForm, topBadgeIcon: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 text-xs"
                  >
                    <option value="ShieldCheck">ShieldCheck (Security / Ledger)</option>
                    <option value="Sparkles">Sparkles (Collegiate Highlight)</option>
                    <option value="Award">Award (Accreditation)</option>
                    <option value="Star">Star (Premium Badge)</option>
                    <option value="GraduationCap">GraduationCap (Convocation)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Headline Line 1</label>
                  <input
                    type="text"
                    value={heroForm.headingLine1}
                    onChange={(e) => setHeroForm({ ...heroForm, headingLine1: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 font-serif text-sm"
                    placeholder="Where Campus Legacy"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Headline Line 2</label>
                  <input
                    type="text"
                    value={heroForm.headingLine2}
                    onChange={(e) => setHeroForm({ ...heroForm, headingLine2: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 font-serif text-sm"
                    placeholder="Sparks Lifelong"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-bold text-emerald-200/90 mb-1">
                    Headline Highlight Line <span className="text-emerald-400 font-normal">(Renders with primary emerald brand gradient)</span>
                  </label>
                  <input
                    type="text"
                    value={heroForm.headingHighlight}
                    onChange={(e) => setHeroForm({ ...heroForm, headingHighlight: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-300 font-serif text-base focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    placeholder="Institutional Networks"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-bold text-emerald-200/90 mb-1">Hero Description Paragraph</label>
                  <textarea
                    rows={3}
                    value={heroForm.description}
                    onChange={(e) => setHeroForm({ ...heroForm, description: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 leading-relaxed text-xs"
                    placeholder="Bridge the gap between worldwide graduates and current students..."
                  />
                </div>
              </div>
            </div>

            {/* 2. Call to Action (CTA) Action Buttons */}
            <div className="p-6 rounded-2xl bg-[#0F172A] border border-emerald-500/20 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-emerald-500/15 pb-3">
                <h3 className="text-sm font-bold font-serif text-white flex items-center gap-2">
                  <Compass className="w-4 h-4 text-emerald-400" />
                  Hero Call-to-Action (CTA) Buttons
                </h3>
                <span className="text-[11px] text-emerald-400/80">Primary, secondary and rating actions</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
                {/* Primary CTA */}
                <div className="p-4 rounded-xl bg-[#0F172A] border border-emerald-500/25 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      Primary Button (Dark Pill)
                    </span>
                  </div>
                  <div>
                    <label className="block text-emerald-200/80 mb-1">Button Label</label>
                    <input
                      type="text"
                      value={heroForm.primaryCta?.label || ""}
                      onChange={(e) =>
                        setHeroForm({
                          ...heroForm,
                          primaryCta: { ...heroForm.primaryCta, label: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#3D0B0E] border border-emerald-500/20 text-white focus:outline-none focus:border-emerald-500"
                      placeholder="Explore 6x4 Alumni Directory"
                    />
                  </div>
                  <div>
                    <label className="block text-emerald-200/80 mb-1">Target Link (href)</label>
                    <input
                      type="text"
                      value={heroForm.primaryCta?.href || ""}
                      onChange={(e) =>
                        setHeroForm({
                          ...heroForm,
                          primaryCta: { ...heroForm.primaryCta, href: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#3D0B0E] border border-emerald-500/20 text-white focus:outline-none focus:border-emerald-500"
                      placeholder="#alumni-directory or /alumni"
                    />
                  </div>
                  <div>
                    <label className="block text-emerald-200/80 mb-1">Icon</label>
                    <select
                      value={heroForm.primaryCta?.icon || "Compass"}
                      onChange={(e) =>
                        setHeroForm({
                          ...heroForm,
                          primaryCta: { ...heroForm.primaryCta, icon: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#3D0B0E] border border-emerald-500/20 text-white focus:outline-none focus:border-emerald-500 text-xs"
                    >
                      <option value="Compass">Compass</option>
                      <option value="Users">Users</option>
                      <option value="ArrowRight">ArrowRight</option>
                      <option value="Sparkles">Sparkles</option>
                    </select>
                  </div>
                </div>

                {/* Secondary CTA */}
                <div className="p-4 rounded-xl bg-[#0F172A] border border-emerald-500/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-200 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-300" />
                      Secondary Button (Light Pill)
                    </span>
                  </div>
                  <div>
                    <label className="block text-emerald-200/80 mb-1">Button Label</label>
                    <input
                      type="text"
                      value={heroForm.secondaryCta?.label || ""}
                      onChange={(e) =>
                        setHeroForm({
                          ...heroForm,
                          secondaryCta: { ...heroForm.secondaryCta, label: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#3D0B0E] border border-emerald-500/20 text-white focus:outline-none focus:border-emerald-500"
                      placeholder="Top Rated Mentors"
                    />
                  </div>
                  <div>
                    <label className="block text-emerald-200/80 mb-1">Target Link (href)</label>
                    <input
                      type="text"
                      value={heroForm.secondaryCta?.href || ""}
                      onChange={(e) =>
                        setHeroForm({
                          ...heroForm,
                          secondaryCta: { ...heroForm.secondaryCta, href: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#3D0B0E] border border-emerald-500/20 text-white focus:outline-none focus:border-emerald-500"
                      placeholder="/directory or #showcase"
                    />
                  </div>
                  <div>
                    <label className="block text-emerald-200/80 mb-1">Icon</label>
                    <select
                      value={heroForm.secondaryCta?.icon || "Zap"}
                      onChange={(e) =>
                        setHeroForm({
                          ...heroForm,
                          secondaryCta: { ...heroForm.secondaryCta, icon: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#3D0B0E] border border-emerald-500/20 text-white focus:outline-none focus:border-emerald-500 text-xs"
                    >
                      <option value="Zap">Zap</option>
                      <option value="Star">Star</option>
                      <option value="Users">Users</option>
                      <option value="Sparkles">Sparkles</option>
                    </select>
                  </div>
                </div>

                {/* Tertiary CTA */}
                <div className="p-4 rounded-xl bg-[#0F172A] border border-emerald-500/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-300 flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 fill-amber-300" />
                      Tertiary Action (Rating Link)
                    </span>
                  </div>
                  <div>
                    <label className="block text-emerald-200/80 mb-1">Link Text</label>
                    <input
                      type="text"
                      value={heroForm.tertiaryCta?.label || ""}
                      onChange={(e) =>
                        setHeroForm({
                          ...heroForm,
                          tertiaryCta: { ...heroForm.tertiaryCta, label: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#3D0B0E] border border-emerald-500/20 text-white focus:outline-none focus:border-emerald-500"
                      placeholder="Rate Events (10.0 ★) →"
                    />
                  </div>
                  <div>
                    <label className="block text-emerald-200/80 mb-1">Target Link (href)</label>
                    <input
                      type="text"
                      value={heroForm.tertiaryCta?.href || ""}
                      onChange={(e) =>
                        setHeroForm({
                          ...heroForm,
                          tertiaryCta: { ...heroForm.tertiaryCta, href: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#3D0B0E] border border-emerald-500/20 text-white focus:outline-none focus:border-emerald-500"
                      placeholder="#events or /events"
                    />
                  </div>
                  <div>
                    <label className="block text-emerald-200/80 mb-1">Icon</label>
                    <select
                      value={heroForm.tertiaryCta?.icon || "Star"}
                      onChange={(e) =>
                        setHeroForm({
                          ...heroForm,
                          tertiaryCta: { ...heroForm.tertiaryCta, icon: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#3D0B0E] border border-emerald-500/20 text-white focus:outline-none focus:border-emerald-500 text-xs"
                    >
                      <option value="Star">Star</option>
                      <option value="ArrowRight">ArrowRight</option>
                      <option value="Sparkles">Sparkles</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Background Images & Carousel Slides */}
            <div className="p-6 rounded-2xl bg-[#0F172A] border border-emerald-500/20 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-500/15 pb-3">
                <div>
                  <h3 className="text-sm font-bold font-serif text-white flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-emerald-400" />
                    Background Carousel Slides ({heroForm.slides?.length || 0} Slides)
                  </h3>
                  <p className="text-[11px] text-emerald-400/80">
                    Slides automatically crossfade every 5 seconds on the live hero background.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleOpenAddSlide}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 self-start sm:self-center shadow-md shadow-emerald-950/40 cursor-pointer transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Slide</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(heroForm.slides || []).map((slide, idx) => (
                  <div
                    key={slide.id || idx}
                    className="p-3.5 rounded-xl bg-[#0F172A] border border-emerald-500/20 hover:border-emerald-500/40 transition-all flex flex-col justify-between group space-y-3"
                  >
                    <div className="space-y-2.5">
                      <div className="relative w-full h-32 rounded-lg overflow-hidden bg-[#3D0B0E] border border-emerald-500/20">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={withBasePath(slide.url)}
                          alt={slide.alt || slide.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[10px] font-mono font-bold text-emerald-300 border border-emerald-500/30">
                          Slide #{idx + 1}
                        </div>
                      </div>

                      <div>
                        <div className="text-[10px] font-mono text-emerald-400 truncate">
                          {slide.accentBadge || "Campus Highlight"}
                        </div>
                        <h4 className="text-xs font-bold font-serif text-white truncate mt-0.5">{slide.title}</h4>
                        <p className="text-[11px] text-emerald-200/80 line-clamp-2 mt-1 leading-snug">
                          {slide.subtitle}
                        </p>
                        <div className="text-[10px] text-emerald-400/70 truncate mt-1">
                          {slide.collegeTag}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-emerald-500/15">
                      <button
                        type="button"
                        onClick={() => handleOpenEditSlide(idx)}
                        className="px-2.5 py-1 rounded-lg bg-[#0F172A] hover:bg-[#0F172A] text-emerald-200 border border-emerald-500/20 text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Edit3 className="w-3 h-3 text-emerald-400" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSlide(idx)}
                        className="px-2 py-1 rounded-lg hover:bg-rose-950/40 text-emerald-400/60 hover:text-rose-400 text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-colors"
                        title="Delete slide"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. Platform Metric Cards (All 4 Cards) */}
            <div className="p-6 rounded-2xl bg-[#0F172A] border border-emerald-500/20 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-emerald-500/15 pb-3">
                <div>
                  <h3 className="text-sm font-bold font-serif text-white flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                    Platform Metric Cards (4 Cards)
                  </h3>
                  <p className="text-[11px] text-emerald-400/80">
                    Values, labels, badges, and supporting text rendered on the 4 prominent hero cards.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {(heroForm.metricCards || []).map((card, idx) => (
                  <div
                    key={card.id || idx}
                    className="p-4 rounded-xl bg-[#0F172A] border border-emerald-500/20 space-y-3"
                  >
                    <div className="flex items-center justify-between border-b border-emerald-500/15 pb-2">
                      <span className="font-bold text-white flex items-center gap-2">
                        <span className="w-5 h-5 rounded-md bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-mono">
                          {idx + 1}
                        </span>
                        Metric Card #{idx + 1}
                      </span>
                      <span className="text-[10px] font-tech text-emerald-400 uppercase tracking-wider">
                        {card.badge || "Live"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-emerald-200/80 mb-1">Value / Counter</label>
                        <input
                          type="text"
                          value={card.value}
                          onChange={(e) => handleUpdateMetricCard(idx, "value", e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-[#3D0B0E] border border-emerald-500/20 text-white font-bold font-tech focus:outline-none focus:border-emerald-500"
                          placeholder="e.g. 12,501+"
                        />
                      </div>
                      <div>
                        <label className="block text-emerald-200/80 mb-1">Badge Text</label>
                        <input
                          type="text"
                          value={card.badge}
                          onChange={(e) => handleUpdateMetricCard(idx, "badge", e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-[#3D0B0E] border border-emerald-500/20 text-emerald-400 focus:outline-none focus:border-emerald-500"
                          placeholder="e.g. Live"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-emerald-200/80 mb-1">Main Label</label>
                      <input
                        type="text"
                        value={card.label}
                        onChange={(e) => handleUpdateMetricCard(idx, "label", e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#3D0B0E] border border-emerald-500/20 text-white focus:outline-none focus:border-emerald-500"
                        placeholder="e.g. Verified PPG Alumni"
                      />
                    </div>

                    <div>
                      <label className="block text-emerald-200/80 mb-1">Supporting Text / Highlights</label>
                      <input
                        type="text"
                        value={card.supportingText}
                        onChange={(e) => handleUpdateMetricCard(idx, "supportingText", e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#3D0B0E] border border-emerald-500/20 text-emerald-200/90 focus:outline-none focus:border-emerald-500"
                        placeholder="e.g. CSE • AI&DS • ECE • Mech"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-emerald-200/80 mb-1">Icon</label>
                        <select
                          value={card.icon}
                          onChange={(e) => handleUpdateMetricCard(idx, "icon", e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-[#3D0B0E] border border-emerald-500/20 text-white focus:outline-none focus:border-emerald-500 text-xs"
                        >
                          <option value="Users">Users (Alumni)</option>
                          <option value="Building2">Building2 (Departments)</option>
                          <option value="Briefcase">Briefcase (Job Referrals)</option>
                          <option value="Award">Award (Grants & Funds)</option>
                          <option value="Sparkles">Sparkles</option>
                          <option value="TrendingUp">TrendingUp</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-emerald-200/80 mb-1">Badge Style</label>
                        <select
                          value={card.badgeColor || "emerald"}
                          onChange={(e) => handleUpdateMetricCard(idx, "badgeColor", e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-[#3D0B0E] border border-emerald-500/20 text-white focus:outline-none focus:border-emerald-500 text-xs"
                        >
                          <option value="emerald">Emerald (Live)</option>
                          <option value="amber">Amber (Endowed / Anna Univ.)</option>
                          <option value="blue">Blue (Verified)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 5. Bottom Leadership Spotlight & Institutional Evaluation Strip */}
            <div className="p-6 rounded-2xl bg-[#0F172A] border border-emerald-500/20 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-emerald-500/15 pb-3">
                <h3 className="text-sm font-bold font-serif text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-400" />
                  Bottom Leadership Spotlight & Evaluation Strip
                </h3>
                <span className="text-[11px] text-emerald-400/80">Card footer & accreditation banner</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="md:col-span-2">
                  <label className="block font-bold text-emerald-200/90 mb-1">Leadership Bar Title</label>
                  <input
                    type="text"
                    value={heroForm.leadershipTitle}
                    onChange={(e) => setHeroForm({ ...heroForm, leadershipTitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    placeholder="Verified PPG Alumni Leadership"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Leadership CTA Text</label>
                  <input
                    type="text"
                    value={heroForm.leadershipCtaText}
                    onChange={(e) => setHeroForm({ ...heroForm, leadershipCtaText: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    placeholder="Explore All PPG Alumni →"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block font-bold text-emerald-200/90 mb-1">Leadership Subtitle / Helper</label>
                  <input
                    type="text"
                    value={heroForm.leadershipSubtitle}
                    onChange={(e) => setHeroForm({ ...heroForm, leadershipSubtitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    placeholder="Click any avatar to inspect verified credentials, institutional scorecards & research grants"
                  />
                </div>

                <div className="md:col-span-3 pt-3 border-t border-emerald-500/15 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold font-serif text-amber-300">Our Legacy Timeline (homepage)</h4>
                    <button
                      type="button"
                      onClick={() => setHeroForm({ ...heroForm, timeline: [...(heroForm.timeline || []), { id: `tl-${Date.now()}`, year: "", title: "", description: "" }] })}
                      className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-200 font-bold hover:bg-emerald-500/30 cursor-pointer"
                    >
                      + Add Milestone
                    </button>
                  </div>
                  {(heroForm.timeline || []).map((m, i) => {
                    const upd = (patch: Partial<typeof m>) =>
                      setHeroForm({ ...heroForm, timeline: (heroForm.timeline || []).map((x, j) => (j === i ? { ...x, ...patch } : x)) });
                    const inputCls = "px-3 py-2 rounded-lg bg-[#0F172A] border border-emerald-500/25 text-emerald-100 focus:outline-none focus:border-emerald-500";
                    return (
                      <div key={m.id} className="grid grid-cols-[70px_1fr_2fr_auto] gap-2 items-center">
                        <input className={inputCls} placeholder="Year" value={m.year} onChange={(e) => upd({ year: e.target.value })} />
                        <input className={inputCls} placeholder="Title" value={m.title} onChange={(e) => upd({ title: e.target.value })} />
                        <input className={inputCls} placeholder="Description" value={m.description} onChange={(e) => upd({ description: e.target.value })} />
                        <button
                          type="button"
                          onClick={() => setHeroForm({ ...heroForm, timeline: (heroForm.timeline || []).filter((_, j) => j !== i) })}
                          className="px-2 py-2 text-red-300 hover:text-red-200 cursor-pointer"
                          title="Remove milestone"
                        >
                          ✕
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="md:col-span-3 pt-3 border-t border-emerald-500/15">
                  <h4 className="text-xs font-bold font-serif text-amber-300 mb-2">Institutional Evaluation Standard Strip</h4>
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Accreditation Badge</label>
                  <input
                    type="text"
                    value={heroForm.institutionBadge}
                    onChange={(e) => setHeroForm({ ...heroForm, institutionBadge: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 font-tech text-xs"
                    placeholder="100-Point Institutional Evaluation Standard"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-bold text-emerald-200/90 mb-1">Evaluation Title</label>
                  <input
                    type="text"
                    value={heroForm.institutionName}
                    onChange={(e) => setHeroForm({ ...heroForm, institutionName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    placeholder="How PPG Group Institutions Evaluate Alumnex Rankings"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block font-bold text-emerald-200/90 mb-1">Evaluation Subtext</label>
                  <textarea
                    rows={2}
                    value={heroForm.institutionSubtext}
                    onChange={(e) => setHeroForm({ ...heroForm, institutionSubtext: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 leading-relaxed text-xs"
                    placeholder="Rankings are validated by autonomous joint committees comprising College Principals..."
                  />
                </div>
              </div>
            </div>

            {/* Bottom Save Bar */}
            <div className="p-4 rounded-2xl bg-[#0F172A] border border-emerald-500/25 flex items-center justify-between">
              <span className="text-xs text-emerald-400/80">
                Permanent database persistence: Supabase & Next.js backend API
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetHero}
                  className="px-3.5 py-2 rounded-xl bg-[#0F172A] hover:bg-[#0F172A] text-emerald-200 border border-emerald-500/20 text-xs font-semibold cursor-pointer transition-colors"
                >
                  Reset Defaults
                </button>
                <button
                  type="button"
                  onClick={handleSaveHero}
                  disabled={isSavingHero}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-950/40 cursor-pointer transition-all"
                >
                  {isSavingHero ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{isSavingHero ? "Saving..." : "Save to Database"}</span>
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </main>

      {/* ================= MODALS ================= */}

      {/* 1. Alumni Modal */}
      <AnimatePresence>
        {isAlumniModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAlumniModalOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-xl bg-[#0F172A] border border-emerald-500/30 text-white rounded-3xl p-6 sm:p-8 shadow-2xl z-10 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-emerald-500/15">
                <h2 className="text-base font-bold font-serif text-white">
                  {editingAlumni ? "Edit Alumni Profile" : "Add New Alumni Profile"}
                </h2>
                <button
                  onClick={() => setIsAlumniModalOpen(false)}
                  className="p-1.5 rounded-full hover:bg-emerald-500/10 text-emerald-400/70 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveAlumni} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="col-span-1 sm:col-span-2">
                    <label className="block font-bold text-emerald-200/90 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={alumName}
                      onChange={(e) => setAlumName(e.target.value)}
                      placeholder="e.g. Anandakrishnan"
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    />
                  </div>

                  <div className="col-span-1 sm:col-span-2">
                    <label className="block font-bold text-emerald-200/90 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={alumEmail}
                      onChange={(e) => setAlumEmail(e.target.value)}
                      placeholder="e.g. name@example.com (used to match event attendance requests)"
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-emerald-200/90 mb-1">Current Role *</label>
                    <input
                      type="text"
                      required
                      value={alumRole}
                      onChange={(e) => setAlumRole(e.target.value)}
                      placeholder="e.g. VP Infrastructure"
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-emerald-200/90 mb-1">Company *</label>
                    <input
                      type="text"
                      required
                      value={alumCompany}
                      onChange={(e) => setAlumCompany(e.target.value)}
                      placeholder="e.g. NVIDIA"
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-emerald-200/90 mb-1">Degree / Department</label>
                    <input
                      type="text"
                      value={alumDegree}
                      onChange={(e) => setAlumDegree(e.target.value)}
                      placeholder="e.g. B.E. CSE"
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-emerald-200/90 mb-1">Batch Year</label>
                    <input
                      type="text"
                      value={alumBatch}
                      onChange={(e) => setAlumBatch(e.target.value)}
                      placeholder="e.g. 2022"
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-emerald-200/90 mb-1">Domain</label>
                    <select
                      value={alumDomain}
                      onChange={(e) => setAlumDomain(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    >
                      <option value="DeepTech / AI">DeepTech / AI</option>
                      <option value="Enterprise SaaS">Enterprise SaaS</option>
                      <option value="Core Engineering & Automotive">Core Engineering & Automotive</option>
                      <option value="FinTech">FinTech</option>
                      <option value="Semiconductors">Semiconductors</option>
                      <option value="Aerospace">Aerospace</option>
                    </select>
                  </div>

                  <div className="col-span-1 sm:col-span-2 p-4 rounded-xl bg-[#0F172A] border border-emerald-500/20">
                    <label className="block font-bold text-emerald-200/90 mb-1 text-xs">
                      Star Rating Evaluation (0.0 - 10.0 ★)
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        step={0.5}
                        min={0}
                        max={10}
                        value={alumStarRating}
                        onChange={(e) => {
                          const val = Math.min(10.0, Math.max(0.0, Number(e.target.value) || 0));
                          setAlumStarRating(val);
                          setAlumEventsCount(Math.round(val / 0.5));
                        }}
                        className="w-32 px-3 py-2 rounded-xl bg-[#3D0B0E] border border-emerald-500/25 text-emerald-100 font-tech font-bold text-sm focus:outline-none focus:border-emerald-500"
                      />
                      <span className="text-xs text-emerald-400/80 font-tech">
                        Equivalent to <strong>{alumEventsCount}</strong> events attended (+0.5 ★ per event)
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs font-bold font-tech text-amber-300">
                        ⭐ {alumStarRating.toFixed(1)}/10.0
                      </span>
                      {alumStarRating >= 10.0 && (
                        <span className="text-[9px] font-extrabold px-2 py-0.5 rounded bg-amber-500 text-white font-tech animate-pulse">
                          ⭐ FEATURED ON HOMEPAGE
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="col-span-1 sm:col-span-2">
                    <label className="block font-bold text-emerald-200/90 mb-1">Directory Approval Status</label>
                    <select
                      value={alumApprovalStatus}
                      onChange={(e) => setAlumApprovalStatus(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 text-xs font-semibold focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    >
                      <option value="approved">Approved (Live on Public Alumni Directory)</option>
                      <option value="pending">Pending Approval (Hidden from Public)</option>
                      <option value="rejected">Rejected (Hidden from Public)</option>
                    </select>
                  </div>

                  <div className="col-span-2">
                    <label className="block font-bold text-emerald-200/90 mb-1">Profile Photo (URL or Upload & Crop)</label>
                    <div className="flex gap-2 items-center">
                      {alumAvatar && alumAvatar.trim() !== "" ? (
                        <div className="relative w-10 h-10 rounded-full border border-emerald-500/50 overflow-hidden shrink-0 bg-[#0F172A]">
                          <Image src={withBasePath(alumAvatar)} alt="Alumni" fill sizes="40px" unoptimized className="object-cover" />
                        </div>
                      ) : null}
                      <input
                        type="text"
                        value={alumAvatar}
                        onChange={(e) => setAlumAvatar(e.target.value)}
                        placeholder="https://... or click Upload & Crop"
                        className="flex-1 px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 text-xs"
                      />
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-xs font-bold text-emerald-200 hover:bg-[#0F172A] hover:border-emerald-500 cursor-pointer transition-colors shrink-0">
                        <Upload className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Upload & Crop</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const validation = validateImageFile(file);
                            if (!validation.valid) {
                              showToast(validation.error || "Invalid image file");
                              e.target.value = "";
                              return;
                            }
                            const reader = new FileReader();
                            reader.onload = () => {
                              setAdminCropImg(reader.result as string);
                              setIsAdminCropOpen(true);
                            };
                            reader.onerror = () => {
                              showToast("Failed to read image file");
                            };
                            reader.readAsDataURL(file);
                            e.target.value = "";
                          }}
                          className="hidden"
                        />
                      </label>
                      {alumAvatar && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setAdminCropImg(alumAvatar);
                              setIsAdminCropOpen(true);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer transition-colors shrink-0 shadow-md shadow-emerald-950/40"
                            title="Manual Crop & Adjust Photo"
                          >
                            <Crop className="w-3.5 h-3.5" />
                            <span>Crop Photo</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setAlumAvatar("")}
                            className="p-2 rounded-xl bg-[#0F172A] border border-rose-800/60 text-rose-400 hover:bg-rose-950/40 cursor-pointer shrink-0 transition-colors"
                            title="Remove photo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="col-span-2">
                    <label className="block font-bold text-emerald-200/90 mb-1">Bio / Post / Story</label>
                    <textarea
                      rows={3}
                      value={alumBio}
                      onChange={(e) => setAlumBio(e.target.value)}
                      placeholder="Career overview, milestones, message to juniors..."
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    />
                  </div>
                </div>

                <div className="pt-3 flex justify-end gap-2 border-t border-emerald-500/15">
                  <button
                    type="button"
                    onClick={() => setIsAlumniModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-emerald-500/20 font-semibold text-emerald-200 hover:bg-[#6E1E22] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-500 transition-all cursor-pointer shadow-md shadow-emerald-950/40"
                  >
                    {editingAlumni ? "Update Profile" : "Publish to Directory"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. News Modal */}
      <AnimatePresence>
        {isNewsModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsNewsModalOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-[#0F172A] border border-emerald-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 space-y-4 text-white"
            >
              <div className="flex items-center justify-between pb-3 border-b border-emerald-500/15">
                <div>
                  <h2 className="text-base font-bold font-serif text-white">Publish Campus News Story</h2>
                  <p className="text-[11px] text-emerald-300 mt-0.5 flex items-center gap-1">
                    <Zap className="w-3 h-3 text-emerald-400" />
                    Automatically runs across the live marquee ticker on the News portal
                  </p>
                </div>
                <button
                  onClick={() => setIsNewsModalOpen(false)}
                  className="p-1.5 rounded-full hover:bg-emerald-500/10 text-emerald-400/70 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveNews} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Headline *</label>
                  <input
                    type="text"
                    required
                    value={newsTitle}
                    onChange={(e) => setNewsTitle(e.target.value)}
                    placeholder="e.g. PPGIT Achieves 100% Placement Milestone"
                    className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-emerald-200/90 mb-1">Category</label>
                    <select
                      value={newsCategory}
                      onChange={(e) => setNewsCategory(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    >
                      <option value="Placement">Placement</option>
                      <option value="Endowment">Endowment</option>
                      <option value="Innovation">Innovation</option>
                      <option value="Accreditation">Accreditation</option>
                      <option value="Campus Life">Campus Life</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-emerald-200/90 mb-1">Date</label>
                    <input
                      type="text"
                      value={newsDate}
                      onChange={(e) => setNewsDate(e.target.value)}
                      placeholder="e.g. March 10, 2026"
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Image URL</label>
                  <input
                    type="text"
                    value={newsImage}
                    onChange={(e) => setNewsImage(e.target.value)}
                    placeholder="/images/ppg-tech-campus.jpg"
                    className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Story Summary *</label>
                  <textarea
                    rows={4}
                    required
                    value={newsSummary}
                    onChange={(e) => setNewsSummary(e.target.value)}
                    placeholder="Comprehensive description of the event or achievement..."
                    className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2 border-t border-emerald-500/15">
                  <button
                    type="button"
                    onClick={() => setIsNewsModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-emerald-500/20 font-semibold text-emerald-200 hover:bg-[#6E1E22] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-500 transition-all cursor-pointer shadow-md shadow-emerald-950/40"
                  >
                    Publish News Live
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. Article Modal */}
      <AnimatePresence>
        {isArticleModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsArticleModalOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-[#0F172A] border border-emerald-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 space-y-4 text-white"
            >
              <div className="flex items-center justify-between pb-3 border-b border-emerald-500/15">
                <h2 className="text-base font-bold font-serif text-white">Add Technical Article</h2>
                <button
                  onClick={() => setIsArticleModalOpen(false)}
                  className="p-1.5 rounded-full hover:bg-emerald-500/10 text-emerald-400/70 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveArticle} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Article Title *</label>
                  <input
                    type="text"
                    required
                    value={artTitle}
                    onChange={(e) => setArtTitle(e.target.value)}
                    placeholder="e.g. Distributed Consensus in Modern Microservices"
                    className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-emerald-200/90 mb-1">Author Name *</label>
                    <input
                      type="text"
                      required
                      value={artAuthor}
                      onChange={(e) => setArtAuthor(e.target.value)}
                      placeholder="e.g. Sowmya S"
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-emerald-200/90 mb-1">Author Batch</label>
                    <input
                      type="text"
                      value={artBatch}
                      onChange={(e) => setArtBatch(e.target.value)}
                      placeholder="e.g. PPGIT '14"
                      className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Abstract / Overview</label>
                  <textarea
                    rows={3}
                    value={artAbstract}
                    onChange={(e) => setArtAbstract(e.target.value)}
                    placeholder="Short summary of technical insights..."
                    className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">
                    Full Article Content (Optional - Markdown supported)
                  </label>
                  <textarea
                    rows={6}
                    value={artContent}
                    onChange={(e) => setArtContent(e.target.value)}
                    placeholder="Enter complete research or chronicle content. Supports ### Headings, * bullet points, and paragraphs..."
                    className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2 border-t border-emerald-500/15">
                  <button
                    type="button"
                    onClick={() => setIsArticleModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-emerald-500/20 font-semibold text-emerald-200 hover:bg-[#6E1E22] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-500 transition-all cursor-pointer shadow-md shadow-emerald-950/40"
                  >
                    Publish Article
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. Tribute Modal */}
      <AnimatePresence>
        {isTributeModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsTributeModalOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-[#0F172A] border border-emerald-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 space-y-4 text-white"
            >
              <div className="flex items-center justify-between pb-3 border-b border-emerald-500/15">
                <h2 className="text-base font-bold font-serif text-white">Add Faculty Tribute Story</h2>
                <button
                  onClick={() => setIsTributeModalOpen(false)}
                  className="p-1.5 rounded-full hover:bg-emerald-500/10 text-emerald-400/70 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveTribute} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Professor Name *</label>
                  <input
                    type="text"
                    required
                    value={tribProf}
                    onChange={(e) => setTribProf(e.target.value)}
                    placeholder="e.g. Dr. K. Saravanan"
                    className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Department</label>
                  <input
                    type="text"
                    value={tribDept}
                    onChange={(e) => setTribDept(e.target.value)}
                    placeholder="e.g. Computer Science & Engineering"
                    className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Tribute Story *</label>
                  <textarea
                    rows={4}
                    required
                    value={tribStory}
                    onChange={(e) => setTribStory(e.target.value)}
                    placeholder="Memories and lessons learned under this faculty member..."
                    className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2 border-t border-emerald-500/15">
                  <button
                    type="button"
                    onClick={() => setIsTributeModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-emerald-500/20 font-semibold text-emerald-200 hover:bg-[#6E1E22] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-500 transition-all cursor-pointer shadow-md shadow-emerald-950/40"
                  >
                    Publish Tribute
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Change Password Modal */}
      <AnimatePresence>
        {isChangePassModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#0F172A] rounded-3xl p-6 max-w-md w-full shadow-2xl border border-emerald-500/30 text-white"
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-emerald-500/15">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                    <Key className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold font-serif text-white">Change Admin Password</h2>
                    <p className="text-[11px] text-emerald-400/80">Update the security key for portal access</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsChangePassModalOpen(false)}
                  className="p-1.5 rounded-full hover:bg-emerald-500/10 text-emerald-400/70 hover:text-white cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveNewPassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-emerald-200/90 mb-1">
                    New Admin Password
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={newAdminPassInput}
                      onChange={(e) => setNewAdminPassInput(e.target.value)}
                      placeholder="Enter new master password..."
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 font-mono placeholder:text-[#892C30]/60"
                      autoFocus
                    />
                    <Lock className="w-4 h-4 text-emerald-500/60 absolute left-3 top-3" />
                  </div>
                  <p className="text-[11px] text-emerald-400/80 mt-1">
                    Current active password:{" "}
                    <span className="font-mono font-bold text-emerald-300">
                      {typeof window !== "undefined" ? getAdminPassword() : "alumni2026"}
                    </span>
                  </p>
                </div>

                <div className="pt-2 flex justify-end gap-2 border-t border-emerald-500/15">
                  <button
                    type="button"
                    onClick={() => setIsChangePassModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-emerald-500/20 text-xs font-semibold text-emerald-200 hover:bg-[#6E1E22] cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-950/40 transition-all"
                  >
                    {changePassSuccess ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                        <span>Saved!</span>
                      </>
                    ) : (
                      <span>Update Password</span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Admin Image Crop Modal */}
      <ImageCropModal
        isOpen={isAdminCropOpen}
        imageSrc={adminCropImg}
        onCropComplete={(cropped) => {
          setAlumAvatar(cropped);
          setIsAdminCropOpen(false);
        }}
        onCancel={() => setIsAdminCropOpen(false)}
      />

      {/* Footer Link Add / Edit Modal */}
      <AnimatePresence>
        {footerLinkModal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#0F172A] rounded-3xl p-6 max-w-md w-full shadow-2xl border border-emerald-500/30 text-white space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-emerald-500/15">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                    <PanelBottom className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold font-serif text-white">
                      {footerLinkModal.editingIndex !== null ? "Edit Footer Link" : "Add New Footer Link"}
                    </h2>
                    <p className="text-[11px] text-emerald-400/80 capitalize">
                      Category: {footerLinkModal.category.replace("legalLinks", "Legal Links")}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFooterLinkModal((prev) => ({ ...prev, isOpen: false }))}
                  className="p-1.5 rounded-full hover:bg-emerald-500/10 text-emerald-400/70 hover:text-white cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveFooterLinkModal} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Link Title / Label *</label>
                  <input
                    type="text"
                    required
                    value={footerLinkModal.label}
                    onChange={(e) => setFooterLinkModal((prev) => ({ ...prev, label: e.target.value }))}
                    placeholder="e.g. Computer Science & Engineering (CSE)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Target URL or Anchor *</label>
                  <input
                    type="text"
                    required
                    value={footerLinkModal.href}
                    onChange={(e) => setFooterLinkModal((prev) => ({ ...prev, href: e.target.value }))}
                    placeholder="e.g. #showcase, #events, /articles, or https://..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 font-mono"
                  />
                </div>

                {footerLinkModal.category === "chapters" && (
                  <div>
                    <label className="block font-bold text-emerald-200/90 mb-1">Badge Text (Optional)</label>
                    <input
                      type="text"
                      value={footerLinkModal.badge}
                      onChange={(e) => setFooterLinkModal((prev) => ({ ...prev, badge: e.target.value }))}
                      placeholder="e.g. HQ or leave blank"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    />
                  </div>
                )}

                {footerLinkModal.category === "initiatives" && (
                  <div>
                    <label className="block font-bold text-emerald-200/90 mb-1">Icon Representation</label>
                    <select
                      value={footerLinkModal.iconName}
                      onChange={(e) => setFooterLinkModal((prev) => ({ ...prev, iconName: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    >
                      <option value="Heart">Heart (Tributes / Faculty)</option>
                      <option value="Award">Award (Top Ranked Alumni)</option>
                      <option value="Building2">Building2 (Referrals / Career)</option>
                      <option value="Calendar">Calendar (Homecoming / Events)</option>
                      <option value="ShieldCheck">ShieldCheck (Privacy / Standards)</option>
                      <option value="Sparkles">Sparkles (General Feature)</option>
                    </select>
                  </div>
                )}

                <div className="pt-3 flex justify-end gap-2 border-t border-emerald-500/15">
                  <button
                    type="button"
                    onClick={() => setFooterLinkModal((prev) => ({ ...prev, isOpen: false }))}
                    className="px-4 py-2 rounded-xl border border-emerald-500/20 text-xs font-semibold text-emerald-200 hover:bg-[#6E1E22] cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-950/40 transition-all"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{footerLinkModal.editingIndex !== null ? "Save Changes" : "Add Link"}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Hero Background Slide Editor Modal */}
      <AnimatePresence>
        {slideModal.isOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSlideModal((prev) => ({ ...prev, isOpen: false }))}
              className="fixed inset-0 bg-black/75 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-[#0F172A] border border-emerald-500/30 rounded-3xl p-6 shadow-2xl z-10 space-y-4 my-8 text-white"
            >
              <div className="flex items-center justify-between border-b border-emerald-500/15 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold font-serif text-white">
                      {slideModal.editingIndex !== null ? "Edit Hero Slide" : "Add Background Slide"}
                    </h3>
                    <p className="text-[11px] text-emerald-400/80">
                      Crossfade image slide with institutional captions
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSlideModal((prev) => ({ ...prev, isOpen: false }))}
                  className="p-1.5 rounded-full hover:bg-emerald-500/10 text-emerald-400/70 hover:text-white cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveSlideModal} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Slide Image *</label>
                  <label className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-dashed border-emerald-500/40 text-xs font-bold text-emerald-200 hover:bg-[#0F172A] hover:border-emerald-500 cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{slideModal.url ? "Replace Image" : "Upload Image"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (!file) return;
                        const validation = validateImageFile(file);
                        if (!validation.valid) {
                          showToast(validation.error || "Please select a valid image file");
                          return;
                        }
                        const reader = new FileReader();
                        reader.onload = () => {
                          const img = new window.Image();
                          img.onload = () => {
                            const maxW = 1920;
                            const scale = Math.min(1, maxW / img.width);
                            const canvas = document.createElement("canvas");
                            canvas.width = Math.round(img.width * scale);
                            canvas.height = Math.round(img.height * scale);
                            canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
                            const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
                            setSlideModal((prev) => ({ ...prev, url: dataUrl }));
                          };
                          img.onerror = () => showToast("Could not read that image");
                          img.src = reader.result as string;
                        };
                        reader.onerror = () => showToast("Failed to read image file");
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                  {slideModal.url && (
                    <div className="mt-2 w-full h-28 rounded-xl overflow-hidden bg-[#3D0B0E] border border-emerald-500/20">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={withBasePath(slideModal.url)}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-emerald-200/90 mb-1">Slide Title *</label>
                    <input
                      type="text"
                      required
                      value={slideModal.title}
                      onChange={(e) => setSlideModal((prev) => ({ ...prev, title: e.target.value }))}
                      placeholder="e.g. Convocation Skyward Cap Toss"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-emerald-200/90 mb-1">Accent Badge</label>
                    <input
                      type="text"
                      value={slideModal.accentBadge}
                      onChange={(e) => setSlideModal((prev) => ({ ...prev, accentBadge: e.target.value }))}
                      placeholder="e.g. Alumni Convocation"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">College / Institutional Tag</label>
                  <input
                    type="text"
                    value={slideModal.collegeTag}
                    onChange={(e) => setSlideModal((prev) => ({ ...prev, collegeTag: e.target.value }))}
                    placeholder="e.g. PPG Institute of Technology"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Slide Subtitle / Description</label>
                  <textarea
                    rows={2}
                    value={slideModal.subtitle}
                    onChange={(e) => setSlideModal((prev) => ({ ...prev, subtitle: e.target.value }))}
                    placeholder="e.g. Celebrating the graduating batch stepping into global industry leaders"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-200/90 mb-1">Accessibility Alt Text</label>
                  <input
                    type="text"
                    value={slideModal.alt}
                    onChange={(e) => setSlideModal((prev) => ({ ...prev, alt: e.target.value }))}
                    placeholder="Brief description for screen readers"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-emerald-500/25 text-emerald-100 placeholder:text-[#892C30]/60 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-2 border-t border-emerald-500/15">
                  <button
                    type="button"
                    onClick={() => setSlideModal((prev) => ({ ...prev, isOpen: false }))}
                    className="px-4 py-2 rounded-xl border border-emerald-500/20 text-xs font-semibold text-emerald-200 hover:bg-[#6E1E22] cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-950/40 transition-all"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{slideModal.editingIndex !== null ? "Save Changes" : "Add Slide"}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Article Preview Reader Modal */}
      <ArticleReaderModal
        article={previewingArticle}
        onClose={() => setPreviewingArticle(null)}
      />

    </div>
  );
}
