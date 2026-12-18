"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  User,
  Bookmark,
  FileText,
  LogOut,
  Award,
  Menu,
  X,
} from "lucide-react";
import { UserLoginModal, ActiveUser } from "@/components/modals/UserLoginModal";
import { clearUserToken, OPEN_LOGIN_EVENT } from "@/lib/userContent";
import { EventAttendanceSubmissionModal } from "@/components/modals/EventAttendanceSubmissionModal";
import { withBasePath } from "@/lib/basePath";
import { getAllAlumniProfiles } from "@/lib/alumniStorage";
import { INSTITUTION_ALUMNI_PROFILES } from "@/data/institutionAlumni";
import { AlumniProfile } from "@/types/alumnex";

const PPGIT_WEBSITE_URL = "https://www.ppgit.edu.in/";
const INSTAGRAM_PROFILE_URL = "https://www.instagram.com/";
const X_PROFILE_URL = "https://x.com/";

type HeaderIconName = "globe" | "search" | "instagram" | "x";

const HeaderIcon: React.FC<{ name: HeaderIconName }> = ({ name }) => {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.8,
  };

  if (name === "globe") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
        <circle cx="12" cy="12" r="9" {...common} />
        <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" {...common} />
      </svg>
    );
  }
  if (name === "search") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
        <circle cx="10.8" cy="10.8" r="6.8" {...common} />
        <path d="m16 16 4.5 4.5" {...common} />
      </svg>
    );
  }
  if (name === "instagram") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
        <rect x="3" y="3" width="18" height="18" rx="5" {...common} />
        <circle cx="12" cy="12" r="4" {...common} />
        <circle cx="17.5" cy="6.5" r=".7" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
      <path d="M18.8 3H21l-7.1 8.1L22.2 21h-6.4l-5-6.5L5.1 21H2.9l7.6-8.7L2.4 3h6.6l4.5 5.9L18.8 3Zm-1.1 16.3h1.2L7 4.6H5.7l12 14.7Z" fill="currentColor" />
    </svg>
  );
};

interface HeaderProps {
  onOpenSearch: () => void;
  onOpenWriteTribute?: () => void;
  onOpenJoinModal?: () => void;
  onFilterCollege?: (collegeId: string) => void;
  onNavigateSection?: (sectionId: string) => void;
}

export const ALUMNI_NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Alumni Directory", href: "/directory" },
  { label: "Events & Reunions", href: "/events" },
  { label: "Faculty Tributes", href: "/tributes" },
  { label: "Alumni Articles", href: "/articles" },
  { label: "Campus News", href: "/news" },
];

export const Header: React.FC<HeaderProps> = ({
  onOpenSearch,
  onOpenWriteTribute,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAuthChecked, setIsAuthChecked] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [activeUser, setActiveUser] = useState<ActiveUser | null>(null);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isAlumniSearchOpen, setIsAlumniSearchOpen] = useState(false);
  const [alumniSearchQuery, setAlumniSearchQuery] = useState("");
  const [activeSearchIndex, setActiveSearchIndex] = useState(0);
  const [alumniProfiles, setAlumniProfiles] = useState<AlumniProfile[]>(
    INSTITUTION_ALUMNI_PROFILES
  );
  const navRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const updateHeaderHeight = () => document.documentElement.style.setProperty("--site-header-h", `${header.offsetHeight}px`);
    const observer = new ResizeObserver(updateHeaderHeight);
    observer.observe(header);
    updateHeaderHeight();
    return () => observer.disconnect();
  }, []);

  const alumniSearchResults = useMemo(() => {
    const query = alumniSearchQuery.trim().toLowerCase();
    if (!query) return alumniProfiles.slice(0, 6);
    return alumniProfiles
      .filter((profile) =>
        [
          profile.name,
          profile.batchYear,
          profile.degree,
          profile.domain,
          profile.currentRole,
          profile.company,
        ].some((value) => value?.toLowerCase().includes(query))
      )
      .slice(0, 8);
  }, [alumniProfiles, alumniSearchQuery]);

  useEffect(() => {
    const refreshProfiles = () => setAlumniProfiles(getAllAlumniProfiles());
    refreshProfiles();
    window.addEventListener("storage", refreshProfiles);
    window.addEventListener("alumnex_directory_updated", refreshProfiles);
    window.addEventListener("alumnex_data_sync", refreshProfiles);
    return () => {
      window.removeEventListener("storage", refreshProfiles);
      window.removeEventListener("alumnex_directory_updated", refreshProfiles);
      window.removeEventListener("alumnex_data_sync", refreshProfiles);
    };
  }, []);

  useEffect(() => {
    if (!isAlumniSearchOpen) return;
    const frameId = window.requestAnimationFrame(() => searchInputRef.current?.focus());
    return () => window.cancelAnimationFrame(frameId);
  }, [isAlumniSearchOpen]);

  useEffect(() => {
    const handleOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) {
        setIsAlumniSearchOpen(false);
      }
    };
    document.addEventListener("pointerdown", handleOutsidePointer);
    return () => document.removeEventListener("pointerdown", handleOutsidePointer);
  }, []);

  // Read auth session from storage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("alumnex_active_user");
      if (stored) {
        const u = JSON.parse(stored);
        setActiveUser(u);
        setIsLoggedIn(true);
      }
    } catch {}
    setIsAuthChecked(true);

    const handleAuthChange = () => {
      try {
        const stored = localStorage.getItem("alumnex_active_user");
        if (stored) {
          const u = JSON.parse(stored);
          setActiveUser(u);
          setIsLoggedIn(true);
        } else {
          setActiveUser(null);
          setIsLoggedIn(false);
        }
      } catch {}
    };

    const handleOpenLogin = () => setIsLoginModalOpen(true);
    window.addEventListener("alumnex_auth_changed", handleAuthChange);
    window.addEventListener(OPEN_LOGIN_EVENT, handleOpenLogin);

    return () => {
      window.removeEventListener("alumnex_auth_changed", handleAuthChange);
      window.removeEventListener(OPEN_LOGIN_EVENT, handleOpenLogin);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    try {
      localStorage.removeItem("alumnex_active_user");
      clearUserToken();
      window.dispatchEvent(new Event("alumnex_auth_changed"));
    } catch {}
    setIsLoggedIn(false);
    setActiveUser(null);
    setIsProfileMenuOpen(false);
  };

  const userInitials = activeUser?.name
    ? activeUser.name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() || "")
        .join("") || "AL"
    : "SK";

  const userDisplayName = activeUser?.name || "S. Karthikeyan";
  const userDisplayEmail = activeUser?.email || "karthik.s@alumnex.ppg";
  const userDisplayBatch = activeUser?.batch ? `PPGIT '${activeUser.batch.slice(-2)}` : "PPGIT '18";

  // Ctrl+K for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenSearch();
      }
      if (e.key === "Escape") {
        setIsProfileMenuOpen(false);
        setIsMobileNavOpen(false);
        setIsAlumniSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onOpenSearch]);

  const selectSearchProfile = (profile: AlumniProfile) => {
    setIsAlumniSearchOpen(false);
    setAlumniSearchQuery("");
    router.push(`/directory/${encodeURIComponent(profile.id)}`);
  };

  const handleSearchInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && alumniSearchResults.length > 0) {
      event.preventDefault();
      setActiveSearchIndex((index) => (index + 1) % alumniSearchResults.length);
    } else if (event.key === "ArrowUp" && alumniSearchResults.length > 0) {
      event.preventDefault();
      setActiveSearchIndex(
        (index) => (index - 1 + alumniSearchResults.length) % alumniSearchResults.length
      );
    } else if (event.key === "Enter" && alumniSearchResults[activeSearchIndex]) {
      event.preventDefault();
      selectSearchProfile(alumniSearchResults[activeSearchIndex]);
    }
  };

  const getProfileInitials = (profile: AlumniProfile) =>
    profile.fallbackInitials ||
    profile.name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] || "")
      .join("")
      .toUpperCase();

  const headerIconButtons = (
    <div className="flex shrink-0 items-center gap-2">
      <button type="button" aria-label="Search alumni" aria-expanded={isAlumniSearchOpen} onClick={() => { setAlumniSearchQuery(""); setActiveSearchIndex(0); setIsAlumniSearchOpen(true); }} className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-[#FCA311] hover:text-[#14213D]"><HeaderIcon name="search" /></button>
      <a href={PPGIT_WEBSITE_URL} target="_blank" rel="noopener noreferrer" aria-label="Visit PPGIT website" className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-[#FCA311] hover:text-[#14213D]"><HeaderIcon name="globe" /></a>
      <a href={INSTAGRAM_PROFILE_URL} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-[#FCA311] hover:text-[#14213D]"><HeaderIcon name="instagram" /></a>
      <a href={X_PROFILE_URL} target="_blank" rel="noopener noreferrer" aria-label="X / Twitter" className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-[#FCA311] hover:text-[#14213D]"><HeaderIcon name="x" /></a>
    </div>
  );

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" || pathname === "/alumnex";
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* White Top Brand & Action Header (Matches AlumNex Design) */}
      <header ref={headerRef} className={`site-header ${isScrolled ? "site-header--scrolled" : ""}`}>
        <div className="site-header__top w-full border-b border-[#DDE2EA] bg-white">
          <div className="site-header__content max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap justify-between items-center gap-4">
            <Link href="/" className="site-brand focus:outline-none" aria-label="Alumnex home">
              <span className="site-brand__mark" aria-hidden="true">
                <Image
                  src={withBasePath("/images/alumnex-logo-brand.png")}
                  alt=""
                  width={90}
                  height={68}
                  priority
                  className="site-brand__mark-image"
                />
              </span>
              <span className="site-brand__name">
                Alum<span>nex</span>
              </span>
              <span className="site-brand__tagline">
              PPG Institute of Technology · Where journeys connect
              </span>
            </Link>

            <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Log in / User Profile */}
            {!isAuthChecked ? (
              <div className="h-11 px-5 invisible" aria-hidden="true">
                Log in
              </div>
            ) : isLoggedIn ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="h-11 flex items-center gap-2 px-3 rounded-lg border border-[#14213D] bg-white text-[#14213D] text-xs font-bold cursor-pointer"
                >
                  <span className="w-7 h-7 rounded-md bg-[#14213D] text-white flex items-center justify-center text-xs font-bold">
                    {userInitials}
                  </span>
                  <span className="hidden sm:inline">{userDisplayName}</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                <AnimatePresence>
                  {isProfileMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsProfileMenuOpen(false)}
                      />
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-56 rounded-xl bg-white shadow-xl border border-[#DDE2EA] py-1.5 z-50 text-[#14213D]"
                      >
                        <div className="px-4 py-2.5 border-b border-slate-100">
                          <p className="text-xs font-bold">{userDisplayName}</p>
                          <p className="text-[11px] text-[#4A5568]">{userDisplayEmail}</p>
                          <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#F5F6F8] text-[#A8570A]">
                            {userDisplayBatch} · Verified
                          </span>
                        </div>
                        <div className="py-1">
                          <button
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              alert(`Logged in as ${userDisplayName}`);
                            }}
                            className="w-full px-4 py-2 text-left text-xs hover:bg-[#F5F6F8] flex items-center gap-2.5 cursor-pointer"
                          >
                            <User className="w-3.5 h-3.5 text-[#14213D]" />
                            My Profile
                          </button>
                          <button
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              setIsAttendanceModalOpen(true);
                            }}
                            className="w-full px-4 py-2 text-left text-xs hover:bg-[#F5F6F8] flex items-center justify-between cursor-pointer"
                          >
                            <span className="flex items-center gap-2.5">
                              <Award className="w-3.5 h-3.5 text-[#A8570A]" />
                              Attendance Request
                            </span>
                            <span className="text-[10px] font-bold text-[#A8570A]">+0.5★</span>
                          </button>
                          <button
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              onOpenWriteTribute?.();
                            }}
                            className="w-full px-4 py-2 text-left text-xs hover:bg-[#F5F6F8] flex items-center gap-2.5 cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5 text-[#14213D]" />
                            My Drafts &amp; Tributes
                          </button>
                          <button
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              router.push("/directory");
                            }}
                            className="w-full px-4 py-2 text-left text-xs hover:bg-[#F5F6F8] flex items-center gap-2.5 cursor-pointer"
                          >
                            <Bookmark className="w-3.5 h-3.5 text-[#14213D]" />
                            Saved Referrals
                          </button>
                        </div>
                        <div className="pt-1 border-t border-slate-100">
                          <button
                            onClick={handleLogout}
                            className="w-full px-4 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            Log Out
                          </button>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                id="header-login-btn"
                type="button"
                onClick={() => setIsLoginModalOpen(true)}
                className="h-11 px-5 border border-[#14213D] bg-white hover:bg-[#F5F6F8] text-[#14213D] rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Log in
              </button>
            )}

            {/* Join Directory Gold CTA */}
            <Link
              href="/directory/create"
              className="hidden sm:inline-flex items-center justify-center h-11 px-5 bg-[#FCA311] hover:bg-[#e5920e] text-[#14213D] rounded-lg text-sm font-bold transition-colors whitespace-nowrap"
            >
              Join directory
            </Link>

            {/* Mobile Nav Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileNavOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden h-11 w-11 rounded-lg border border-[#DDE2EA] bg-white text-[#14213D] flex items-center justify-center cursor-pointer"
            >
              {isMobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            </div>
          </div>
        </div>

        {/* Horizontal Midnight Navy Navigation Bar */}
        <nav ref={navRef} aria-label="Primary Navigation" className="site-header__nav relative bg-[#14213D] text-white">
          <div className="site-header__nav-content max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 hidden md:flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-8">
            {ALUMNI_NAV_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`py-3.5 text-sm font-medium transition-colors border-b-2 ${
                    active
                      ? "text-[#FCA311] border-[#FCA311] font-bold"
                      : "text-white/90 hover:text-white border-transparent"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            </div>
            {headerIconButtons}
          </div>

          <div className="flex items-center justify-end px-3 py-1 md:hidden">{headerIconButtons}</div>

          <AnimatePresence>
            {isAlumniSearchOpen && (
              <motion.div
                role="dialog"
                aria-label="Search alumni"
                initial={{ opacity: 0, scaleX: 0.1, scaleY: 0.85 }}
                animate={{ opacity: 1, scaleX: 1, scaleY: 1 }}
                exit={{ opacity: 0, scaleX: 0.1, scaleY: 0.85 }}
                transition={{ duration: 0.2 }}
                style={{ transformOrigin: "right top" }}
                className="absolute right-3 top-full z-[80] mt-2 w-[min(440px,calc(100vw-24px))] rounded-2xl border border-[#DDE2EA] bg-white p-3 text-[#14213D] shadow-xl md:right-8"
              >
                <div className="flex items-center gap-2 rounded-full border border-[#DDE2EA] bg-[#F5F6F8] px-4">
                  <input ref={searchInputRef} value={alumniSearchQuery} onChange={(event) => { setAlumniSearchQuery(event.target.value); setActiveSearchIndex(0); }} onKeyDown={handleSearchInputKeyDown} placeholder="Search alumni by name, batch, company" aria-label="Search alumni by name, batch, company" className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none" />
                  <button type="button" onClick={() => setIsAlumniSearchOpen(false)} aria-label="Close search" className="rounded-full px-2 py-1 text-lg text-[#4A5568] hover:bg-white">×</button>
                </div>
                <div className="mt-2 max-h-[min(60vh,360px)] overflow-y-auto" role="listbox">
                  {alumniSearchResults.map((profile, index) => (
                    <button key={profile.id} type="button" role="option" aria-selected={index === activeSearchIndex} onMouseEnter={() => setActiveSearchIndex(index)} onClick={() => selectSearchProfile(profile)} className={`flex w-full items-center gap-3 rounded-xl p-2 text-left ${index === activeSearchIndex ? "bg-[#F5F6F8]" : "hover:bg-[#F5F6F8]"}`}>
                      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#14213D] text-xs font-bold text-white">{profile.avatarUrl ? <Image src={withBasePath(profile.avatarUrl)} alt="" fill unoptimized sizes="40px" className="object-cover" /> : getProfileInitials(profile)}</span>
                      <span className="min-w-0"><span className="block truncate text-sm font-bold">{profile.name}</span><span className="block truncate text-xs text-[#4A5568]">{profile.batchYear} · {profile.degree}</span><span className="block truncate text-xs text-[#4A5568]">{profile.currentRole}{profile.company ? ` · ${profile.company}` : ""}</span></span>
                    </button>
                  ))}
                  {alumniSearchResults.length === 0 && <p className="px-3 py-4 text-sm text-[#4A5568]">No alumni found.</p>}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mobile Collapsible Nav */}
          <AnimatePresence>
            {isMobileNavOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="md:hidden overflow-hidden border-t border-white/10"
              >
                <div className="px-4 py-3 flex flex-col gap-1">
                  {ALUMNI_NAV_LINKS.map((item) => {
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsMobileNavOpen(false)}
                        className={`px-3 py-2.5 rounded-lg text-sm font-semibold ${
                          active
                            ? "bg-white/10 text-[#FCA311]"
                            : "text-white/90 hover:bg-white/5"
                        }`}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                  <Link
                    href="/directory/create"
                    onClick={() => setIsMobileNavOpen(false)}
                    className="mt-2 py-2.5 text-center rounded-lg bg-[#FCA311] text-[#14213D] text-sm font-bold"
                  >
                    Join directory
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </header>

      {/* User Login Modal */}
      <UserLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onSuccess={() => {
          setIsLoginModalOpen(false);
          setIsLoggedIn(true);
          try {
            const stored = localStorage.getItem("alumnex_active_user");
            if (stored) setActiveUser(JSON.parse(stored));
          } catch {}
        }}
      />

      {/* Attendance Reward Modal */}
      <EventAttendanceSubmissionModal
        isOpen={isAttendanceModalOpen}
        onClose={() => setIsAttendanceModalOpen(false)}
      />
    </>
  );
};
