"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  User,
  Bookmark,
  FileText,
  LogOut,
  Search,
  Award,
  Menu,
  X,
  House,
  UsersRound,
  CalendarDays,
  Quote,
  BookOpen,
  Newspaper,
  UserPlus,
} from "lucide-react";
import { NotificationDropdown } from "@/components/layout/NotificationDropdown";
import { UserLoginModal, ActiveUser } from "@/components/modals/UserLoginModal";
import { clearUserToken, OPEN_LOGIN_EVENT } from "@/lib/userContent";
import { EventAttendanceSubmissionModal } from "@/components/modals/EventAttendanceSubmissionModal";

interface HeaderProps {
  onOpenSearch: () => void;
  onOpenWriteTribute?: () => void;
  onOpenJoinModal?: () => void;
  onFilterCollege?: (collegeId: string) => void;
  onNavigateSection?: (sectionId: string) => void;
}

export const ALUMNI_NAV_LINKS = [
  { label: "Home", href: "/", icon: House },
  { label: "Alumni Directory", href: "/directory", icon: UsersRound },
  { label: "Events & Reunions", href: "/events", icon: CalendarDays },
  { label: "Faculty Tributes", href: "/tributes", icon: Quote },
  { label: "Alumni Articles", href: "/articles", icon: BookOpen },
  { label: "Campus News", href: "/news", icon: Newspaper },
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
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onOpenSearch]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" || pathname === "/alumnex";
    return pathname.startsWith(href);
  };

  return (
    <>
      <header className="relative z-40 w-full bg-gradient-to-b from-[#EDF2FF] to-transparent">
        <div className="max-w-[1152px] mx-auto px-3 sm:px-6 pt-3">
          <div className="relative flex min-h-12 items-center justify-between gap-2 rounded-full border border-white/80 bg-white/85 px-3 shadow-[0_8px_28px_-18px_rgba(20,33,61,0.35)] backdrop-blur-xl sm:px-5">
            <Link href="/" className="flex shrink-0 items-center gap-2 focus:outline-none">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-700 text-sm font-black text-white shadow-sm">
                A
              </span>
              <span className="text-[18px] font-extrabold tracking-tight text-[#14213D] sm:text-[20px]">
                AlumNex
              </span>
            </Link>

            <nav aria-label="Primary Navigation" className="hidden min-w-0 flex-1 items-center justify-center gap-1 lg:flex xl:gap-2">
              {ALUMNI_NAV_LINKS.map((item) => {
                const active = isActive(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative inline-flex h-12 items-center gap-1.5 whitespace-nowrap border-b-2 px-2 text-[10px] font-semibold transition-colors xl:px-2.5 xl:text-[11px] ${
                      active
                        ? "border-blue-600 text-[#14213D]"
                        : "border-transparent text-slate-600 hover:text-blue-700"
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${active ? "text-blue-600" : "text-slate-500"}`} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Quick Search Icon Button */}
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search Alumni Directory"
              title="Search (Ctrl+K)"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#14213D] transition-colors hover:bg-blue-50"
            >
              <Search className="h-4 w-4" />
            </button>

            {/* Notifications */}
            <NotificationDropdown
              onSelectTribute={() => router.push("/tributes")}
              onSelectReferral={() => router.push("/directory")}
            />

            {/* Log in / User Profile */}
            {!isAuthChecked ? (
              <div className="h-9 px-4 invisible" aria-hidden="true">
                Log in
              </div>
            ) : isLoggedIn ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="flex h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2 text-[11px] font-bold text-[#14213D] cursor-pointer sm:px-3"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#14213D] text-[10px] font-bold text-white">
                    {userInitials}
                  </span>
                  <span className="hidden sm:inline">{userDisplayName}</span>
                  <ChevronDown className="h-3 w-3" />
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
                className="h-9 whitespace-nowrap rounded-full bg-[#14213D] px-4 text-[11px] font-semibold text-white transition-colors hover:bg-blue-800 cursor-pointer sm:px-5"
              >
                Log in
              </button>
            )}

            <Link
              href="/directory/create"
              aria-label="Join directory"
              title="Join directory"
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-blue-100 bg-blue-50 text-blue-700 transition-colors hover:bg-blue-100 sm:inline-flex"
            >
              <UserPlus className="h-4 w-4" />
            </Link>

            {/* Mobile Nav Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileNavOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#14213D] cursor-pointer lg:hidden"
            >
              {isMobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
          </div>

          {/* Mobile Collapsible Nav */}
          <AnimatePresence>
            {isMobileNavOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden lg:hidden"
              >
                <nav aria-label="Primary Navigation" className="mx-3 mt-2 rounded-2xl border border-white/80 bg-white/95 p-3 shadow-lg backdrop-blur-xl sm:mx-6">
                  <div className="flex flex-col gap-1">
                  {ALUMNI_NAV_LINKS.map((item) => {
                    const active = isActive(item.href);
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsMobileNavOpen(false)}
                        className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                          active
                            ? "bg-blue-50 text-blue-700"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </Link>
                    );
                  })}
                  <Link
                    href="/directory/create"
                    onClick={() => setIsMobileNavOpen(false)}
                    className="mt-2 rounded-xl bg-[#14213D] py-2.5 text-center text-sm font-bold text-white"
                  >
                    Join directory
                  </Link>
                </div>
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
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
