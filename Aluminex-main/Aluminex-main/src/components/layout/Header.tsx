"use client";

import React, { useState, useEffect } from "react";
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
} from "lucide-react";
import { NotificationDropdown } from "@/components/layout/NotificationDropdown";
import { UserLoginModal, ActiveUser } from "@/components/modals/UserLoginModal";
import { clearUserToken, OPEN_LOGIN_EVENT } from "@/lib/userContent";
import { EventAttendanceSubmissionModal } from "@/components/modals/EventAttendanceSubmissionModal";
import { TOGGLE_SIDEBAR_EVENT } from "@/components/layout/LeftSidebar";

interface HeaderProps {
  onOpenSearch: () => void;
  onOpenWriteTribute?: () => void;
  onOpenJoinModal?: () => void;
  onFilterCollege?: (collegeId: string) => void;
  onNavigateSection?: (sectionId: string) => void;
}

function getPageTitle(pathname: string): { title: string; subtitle: string } {
  if (pathname.startsWith("/directory/create")) {
    return { title: "Join Directory", subtitle: "Submit & verify your alumni profile" };
  }
  if (pathname.startsWith("/directory/")) {
    return { title: "Alumni Profile", subtitle: "Verified graduate credentials & scorecard" };
  }
  if (pathname.startsWith("/directory")) {
    return { title: "Alumni Directory", subtitle: "Verified graduates, mentors & leaders" };
  }
  if (pathname.startsWith("/events")) {
    return { title: "Events & Reunions", subtitle: "Conclaves, campus meets & webinars" };
  }
  if (pathname.startsWith("/tributes")) {
    return { title: "Faculty Tributes", subtitle: "Honoring professors & mentors" };
  }
  if (pathname.startsWith("/articles")) {
    return { title: "Alumni Articles", subtitle: "Whitepapers & technical insights" };
  }
  if (pathname.startsWith("/news")) {
    return { title: "Campus News", subtitle: "Official PPG Campus Gazette" };
  }
  return { title: "Alumni Portal", subtitle: "PPG Institute of Technology" };
}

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

  const pageMeta = getPageTitle(pathname);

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
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onOpenSearch]);

  return (
    <>
      <header className="sticky top-0 w-full z-30 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_1px_3px_rgba(20,33,61,0.04)] font-sans">
        <div className="w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* LEFT: Mobile Sidebar Toggle + Current Page Context */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(TOGGLE_SIDEBAR_EVENT))}
              aria-label="Open Navigation Menu"
              className="lg:hidden p-2 rounded-xl bg-[#F7F9FC] hover:bg-slate-200/70 text-[#14213D] border border-slate-200 transition-colors cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-[#14213D] tracking-tight truncate">
                  {pageMeta.title}
                </h2>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#16A6A0]/10 text-[#16A6A0] border border-[#16A6A0]/20 shrink-0">
                  PPGIT Verified
                </span>
              </div>
              <p className="hidden sm:block text-[11px] text-[#718096] truncate">
                {pageMeta.subtitle}
              </p>
            </div>
          </div>

          {/* RIGHT: Essential Actions Only (Search, Notifications, Login/Profile) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Global Search */}
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search Alumni Directory"
              className="flex items-center gap-2 px-3.5 py-2 sm:min-w-[12rem] rounded-xl bg-[#F7F9FC] hover:bg-slate-100 text-[#202938] text-xs font-medium transition-colors cursor-pointer border border-slate-200/90"
            >
              <Search className="w-3.5 h-3.5 text-[#3157A4] shrink-0" />
              <span className="hidden sm:inline text-[#718096]">Search portal...</span>
              <kbd className="hidden md:inline ml-auto text-[10px] font-mono px-1.5 py-0.5 bg-white rounded border border-slate-200 text-[#718096]">
                Ctrl K
              </kbd>
            </button>

            {/* Notification Bell Dropdown */}
            <div className="shrink-0">
              <NotificationDropdown
                onSelectTribute={() => router.push("/tributes")}
                onSelectReferral={() => router.push("/directory")}
              />
            </div>

            {/* Auth Login / User Profile */}
            {!isAuthChecked ? (
              <div className="invisible px-3 py-1.5 text-xs font-bold shrink-0" aria-hidden="true">
                Log In
              </div>
            ) : isLoggedIn ? (
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="flex items-center gap-2 p-1 pr-2.5 rounded-xl border border-slate-200 hover:border-[#3157A4]/40 bg-white transition-all cursor-pointer shadow-2xs select-none"
                  aria-label="User Profile"
                >
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#14213D] to-[#3157A4] flex items-center justify-center text-white font-bold text-xs shadow-xs shrink-0">
                    {userInitials}
                  </div>
                  <div className="hidden md:flex flex-col text-left">
                    <span className="text-xs font-bold text-[#202938] leading-none">
                      {userDisplayName}
                    </span>
                    <span className="text-[10px] text-[#3157A4] font-semibold leading-tight mt-0.5">
                      {userDisplayBatch}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-[#718096] shrink-0" />
                </button>

                <AnimatePresence>
                  {isProfileMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsProfileMenuOpen(false)}
                      />
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 450, damping: 28 }}
                        className="absolute right-0 mt-2 w-56 rounded-2xl bg-white shadow-xl border border-slate-200 py-1.5 z-50 origin-top-right text-[#202938]"
                      >
                        <div className="px-4 py-2.5 border-b border-slate-100">
                          <p className="text-xs font-bold text-[#14213D]">{userDisplayName}</p>
                          <p className="text-[11px] text-[#718096]">{userDisplayEmail}</p>
                          <span className="inline-block mt-1.5 px-2 py-0.5 rounded text-[10px] font-bold bg-[#16A6A0]/10 text-[#16A6A0] border border-[#16A6A0]/20">
                            PPG Verified Alumni
                          </span>
                        </div>

                        <div className="py-1">
                          <button
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              alert(`Logged in as ${userDisplayName}`);
                            }}
                            className="w-full px-4 py-2 text-left text-xs text-[#202938] hover:bg-[#F7F9FC] flex items-center gap-2.5 cursor-pointer"
                          >
                            <User className="w-3.5 h-3.5 text-[#3157A4]" />
                            My Profile
                          </button>
                          <button
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              setIsAttendanceModalOpen(true);
                            }}
                            className="w-full px-4 py-2 text-left text-xs text-[#202938] hover:bg-[#F7F9FC] flex items-center justify-between cursor-pointer"
                          >
                            <span className="flex items-center gap-2.5">
                              <Award className="w-3.5 h-3.5 text-[#16A6A0]" />
                              Attendance Requests
                            </span>
                            <span className="text-[10px] font-mono font-bold text-[#16A6A0] bg-[#16A6A0]/10 px-1.5 py-0.5 rounded">
                              +0.5★
                            </span>
                          </button>
                          <button
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              onOpenWriteTribute?.();
                            }}
                            className="w-full px-4 py-2 text-left text-xs text-[#202938] hover:bg-[#F7F9FC] flex items-center gap-2.5 cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5 text-[#3157A4]" />
                            My Drafts &amp; Tributes
                          </button>
                          <button
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              router.push("/directory");
                            }}
                            className="w-full px-4 py-2 text-left text-xs text-[#202938] hover:bg-[#F7F9FC] flex items-center gap-2.5 cursor-pointer"
                          >
                            <Bookmark className="w-3.5 h-3.5 text-[#3157A4]" />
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
                className="px-4 py-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#14213D] to-[#3157A4] hover:brightness-110 rounded-xl transition-all duration-200 shadow-xs cursor-pointer flex items-center justify-center shrink-0 whitespace-nowrap"
              >
                Log In
              </button>
            )}
          </div>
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
