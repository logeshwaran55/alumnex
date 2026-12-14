"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  GraduationCap,
  Calendar,
  User,
  Bookmark,
  FileText,
  LogOut,
  Link2,
  BookOpen,
  Newspaper,
  UserPlus,
  Search,
  Award,
  Menu,
  X,
  Home,
} from "lucide-react";
import { AlumnexLogo } from "@/components/common/AlumnexLogo";
import { NotificationDropdown } from "@/components/layout/NotificationDropdown";
import { UserLoginModal, ActiveUser } from "@/components/modals/UserLoginModal";
import { clearUserToken, OPEN_LOGIN_EVENT } from "@/lib/userContent";
import { EventAttendanceSubmissionModal } from "@/components/modals/EventAttendanceSubmissionModal";
import { INSTITUTIONS_LIST } from "@/data/mockData";

interface HeaderProps {
  onOpenSearch: () => void;
  onOpenWriteTribute?: () => void;
  onOpenJoinModal?: () => void;
  onFilterCollege?: (collegeId: string) => void;
  onNavigateSection?: (sectionId: string) => void;
}

export const ALUMNI_NAV_LINKS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Directory", href: "/directory", icon: Link2 },
  { label: "Events", fullLabel: "Events & Reunions", href: "/events", icon: Calendar },
  { label: "Tributes", fullLabel: "Faculty Tributes", href: "/tributes", icon: GraduationCap },
  { label: "Articles", href: "/articles", icon: BookOpen },
  { label: "Campus News", fullLabel: "Campus News", href: "/news", icon: Newspaper },
];

export const Header: React.FC<HeaderProps> = ({
  onOpenSearch,
  onOpenWriteTribute,
  onFilterCollege,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAuthChecked, setIsAuthChecked] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [activeUser, setActiveUser] = useState<ActiveUser | null>(null);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [headerInstCategory, setHeaderInstCategory] = useState<"All" | "Institute" | "College">("All");

  // Framer neon glow spotlight tracking on center capsule
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isHoveredPill, setIsHoveredPill] = useState(false);
  const [hoveredTab, setHoveredTab] = useState<string | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleSelectInstitution = (collegeId: string) => {
    setIsMobileMenuOpen(false);
    if (onFilterCollege) {
      onFilterCollege(collegeId);
    }
    router.push(`/directory?college=${collegeId}`);
  };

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
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onOpenSearch]);

  return (
    <>
      <aside className="alumnex-sidebar" aria-label="Primary navigation">
        <Link href="/" aria-label="Alumnex home" className="alumnex-sidebar-brand">
          <AlumnexLogo size="md" showTagline={true} isLightOnDark={false} />
        </Link>

        <p className="alumnex-sidebar-label">Alumni network</p>
        <nav className="alumnex-sidebar-nav">
          {ALUMNI_NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/"
              ? pathname === "/" || pathname === "/alumnex"
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`alumnex-sidebar-link${active ? " active" : ""}`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.fullLabel || item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="alumnex-sidebar-tools">
          <button type="button" onClick={onOpenSearch} className="alumnex-sidebar-tool">
            <Search className="h-4 w-4" />
            Search alumni
          </button>
          <button
            type="button"
            onClick={() => setIsAttendanceModalOpen(true)}
            className="alumnex-sidebar-tool"
          >
            <Award className="h-4 w-4" />
            Submit attendance
          </button>
          <details className="alumnex-campus-picker">
            <summary><GraduationCap className="h-4 w-4" /> Browse campuses</summary>
            <div className="alumnex-campus-list">
              {INSTITUTIONS_LIST.map((institution) => (
                <button
                  type="button"
                  key={institution.id}
                  onClick={() => handleSelectInstitution(institution.id)}
                >
                  {institution.name}
                </button>
              ))}
            </div>
          </details>
          <Link href="/directory/create" className="alumnex-sidebar-join">
            <UserPlus className="h-4 w-4" />
            Join the directory
          </Link>
        </div>

        <Link href="/admin" className="alumnex-sidebar-admin">Admin portal</Link>
      </aside>

      <header className="alumnex-public-header sticky top-0 w-full z-50 bg-white/95 backdrop-blur-2xl border-b border-gray-200 transition-colors font-sans">
        
        {/* Top Institutional Academic Notice Bar */}
        <div className="w-full bg-gray-900 text-gray-100 text-[11px] sm:text-xs py-1.5 px-4 sm:px-6 lg:px-8 xl:px-10 border-b border-gray-800 select-none">
          <div className="w-full flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 truncate">
              <span className="w-2 h-2 rounded-full bg-gray-400 shrink-0" />
              <span className="font-semibold text-white truncate">
                PPG Group of Institutions · Official Verified Alumni Network
              </span>
              <span className="hidden md:inline text-gray-500">•</span>
              <span className="hidden md:inline text-gray-300 text-[11px]">
                Autonomous &amp; Anna University Affiliated, Coimbatore
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-4 text-[11px] font-medium shrink-0">
              <Link
                href="/events"
                className="hover:text-white transition-colors flex items-center gap-1.5 text-gray-200"
              >
                <span>Annual Alumni Meet &apos;26</span>
                <span className="text-gray-900 bg-white px-2 py-0.5 rounded-full font-bold text-[10px]">
                  Register →
                </span>
              </Link>
              <span className="text-gray-600">•</span>
              <a
                href="mailto:alumni@ppg.edu.in"
                className="hover:text-white transition-colors text-gray-200"
              >
                alumni@ppg.edu.in
              </a>
            </div>
          </div>
        </div>

        {/* Main Collegiate Navbar (Logo Left, Clean Space Center, Actions + 3-Line Menu Tab Right) */}
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10">
          <div className="flex items-center justify-between h-16 sm:h-[72px] w-full">
            
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center shrink-0 z-20 lg:hidden">
                <Link
                  href="/"
                  aria-label="PPG Alumnex Home"
                  className="flex items-center gap-2 focus:outline-none grayscale contrast-125"
                >
                  <AlumnexLogo size="md" showTagline={true} isLightOnDark={false} />
                </Link>
              </div>

              <button
                type="button"
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                aria-label={isMobileMenuOpen ? "Close navigation" : "Open navigation"}
                aria-expanded={isMobileMenuOpen}
                className="alumnex-mobile-menu-button lg:hidden"
              >
                {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>

            {/* Header actions */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 z-20">
              
              {/* Quick Search Button */}
              <button
                type="button"
                onClick={onOpenSearch}
                aria-label="Search Alumni Directory"
                className="flex items-center gap-2 px-3.5 py-2 xl:min-w-[11rem] rounded-full bg-gray-100 hover:bg-gray-200/80 text-gray-700 text-xs font-medium transition-colors cursor-pointer border border-gray-200"
              >
                <Search className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                <span className="hidden sm:inline">Search</span>
                <kbd className="hidden 2xl:inline ml-auto text-[10px] font-mono px-1.5 py-0.5 bg-white rounded border border-gray-200 text-gray-400">
                  Ctrl K
                </kbd>
              </button>

              {/* + Join Directory Button */}
              <Link
                href="/directory/create"
                className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold transition-all shadow-sm active:scale-98 cursor-pointer shrink-0"
              >
                <UserPlus className="w-3.5 h-3.5 text-white shrink-0" />
                <span>+ Join Directory</span>
              </Link>

              {/* Notification Bell Dropdown */}
              <div className="shrink-0">
                <NotificationDropdown
                  onSelectTribute={() => {
                    const el = document.getElementById("tributes");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }}
                  onSelectReferral={() => {
                    const el = document.getElementById("directory");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }}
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
                    className="flex items-center gap-1.5 sm:gap-2 p-1 pr-2 rounded-xl border border-gray-200 hover:border-gray-400 bg-white transition-all cursor-pointer shadow-2xs select-none"
                    aria-label="User Profile"
                  >
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gray-900 flex items-center justify-center text-white font-bold text-xs shadow-xs shrink-0">
                      {userInitials}
                    </div>
                    <div className="hidden 2xl:flex flex-col text-left">
                      <span className="text-xs font-bold text-gray-900 leading-none">
                        {userDisplayName}
                      </span>
                      <span className="text-[10px] text-gray-500 font-semibold leading-tight mt-0.5">
                        {userDisplayBatch}
                      </span>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-gray-400 shrink-0" />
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
                          className="absolute right-0 mt-2 w-56 rounded-2xl bg-white shadow-xl border border-gray-200 py-1.5 z-50 origin-top-right text-gray-800"
                        >
                          <div className="px-4 py-2 border-b border-gray-100">
                            <p className="text-xs font-bold text-gray-900">{userDisplayName}</p>
                            <p className="text-[11px] text-gray-500">{userDisplayEmail}</p>
                            <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-800 border border-gray-200">
                              PPG Verified Alumni
                            </span>
                          </div>

                          <div className="py-1">
                            <button
                              onClick={() => {
                                setIsProfileMenuOpen(false);
                                alert(`Logged in as ${userDisplayName}`);
                              }}
                              className="w-full px-4 py-2 text-left text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 cursor-pointer"
                            >
                              <User className="w-3.5 h-3.5 text-gray-700" />
                              My Profile
                            </button>
                            <button
                              onClick={() => {
                                setIsProfileMenuOpen(false);
                                setIsAttendanceModalOpen(true);
                              }}
                              className="w-full px-4 py-2 text-left text-xs text-gray-700 hover:bg-gray-50 flex items-center justify-between cursor-pointer"
                            >
                              <span className="flex items-center gap-2.5">
                                <Award className="w-3.5 h-3.5 text-gray-700" />
                                Event Attendance Requests
                              </span>
                              <span className="text-[10px] font-mono font-bold text-gray-700 bg-gray-100 px-1.5 py-0.5 rounded">
                                +0.5★
                              </span>
                            </button>
                            <button
                              onClick={() => {
                                setIsProfileMenuOpen(false);
                                onOpenWriteTribute?.();
                              }}
                              className="w-full px-4 py-2 text-left text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5 text-gray-700" />
                              My Drafts &amp; Tributes
                            </button>
                            <button
                              onClick={() => {
                                setIsProfileMenuOpen(false);
                                router.push("/directory");
                              }}
                              className="w-full px-4 py-2 text-left text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 cursor-pointer"
                            >
                              <Bookmark className="w-3.5 h-3.5 text-gray-700" />
                              Saved Referrals
                            </button>
                          </div>

                          <div className="pt-1 border-t border-gray-100">
                            <button
                              onClick={handleLogout}
                              className="w-full px-4 py-2 text-left text-xs font-semibold text-gray-900 hover:bg-gray-100 flex items-center gap-2.5 cursor-pointer"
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
                  className="px-4 xl:px-5 py-2 text-xs sm:text-sm font-bold text-white bg-gray-900 hover:bg-gray-800 rounded-full transition-all duration-200 shadow-2xs cursor-pointer flex items-center justify-center shrink-0 whitespace-nowrap"
                >
                  Log In
                </button>
              )}

            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer (< xl viewports: clean layout, zero overlap) */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <>
            <div
              className="alumnex-mobile-nav-backdrop lg:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              initial={{ x: -360, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -360, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="alumnex-mobile-nav-drawer lg:hidden"
            >
              <div className="p-4 space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-semibold">
                  <Link
                    href="/"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-[#FDF4F4] text-slate-800 dark:text-gray-200 transition-colors"
                  >
                    <Home className="w-4 h-4 text-[#892C30]" />
                    <span>Home</span>
                  </Link>

                  <Link
                    href="/directory"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-[#FDF4F4] text-slate-800 dark:text-gray-200 transition-colors"
                  >
                    <Link2 className="w-4 h-4 text-[#892C30]" />
                    <span>Directory</span>
                  </Link>

                  <Link
                    href="/events"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-[#FDF4F4] text-slate-800 dark:text-gray-200 transition-colors"
                  >
                    <Calendar className="w-4 h-4 text-[#892C30]" />
                    <span>Events</span>
                  </Link>

                  <Link
                    href="/tributes"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-[#FDF4F4] text-slate-800 dark:text-gray-200 transition-colors"
                  >
                    <GraduationCap className="w-4 h-4 text-[#892C30]" />
                    <span>Tributes</span>
                  </Link>

                  <Link
                    href="/articles"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-[#FDF4F4] text-slate-800 dark:text-gray-200 transition-colors"
                  >
                    <BookOpen className="w-4 h-4 text-[#892C30]" />
                    <span>Articles</span>
                  </Link>

                  <Link
                    href="/news"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-[#FDF4F4] text-slate-800 dark:text-gray-200 transition-colors"
                  >
                    <Newspaper className="w-4 h-4 text-[#892C30]" />
                    <span>Campus News</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setIsAttendanceModalOpen(true);
                    }}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FDF4F4] dark:bg-rose-950/40 border border-[#F2D5D6] dark:border-rose-900/40 text-[#892C30] dark:text-rose-300 transition-colors text-left cursor-pointer"
                  >
                    <Award className="w-4 h-4 text-[#892C30] shrink-0" />
                    <div className="min-w-0">
                      <span className="block font-bold">Attend Request</span>
                      <span className="block text-[9px] font-mono text-amber-700 dark:text-amber-400 font-extrabold">+0.5★ Reward</span>
                    </div>
                  </button>
                </div>

                {/* Mobile Institutions List */}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                      Filter by Institution ({INSTITUTIONS_LIST.length} Campuses)
                    </p>
                  </div>
                  <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
                    {(["All", "Institute", "College"] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setHeaderInstCategory(cat)}
                        className={`flex-1 py-1 text-[11px] font-bold rounded-lg transition-all text-center cursor-pointer ${
                          headerInstCategory === cat
                            ? "bg-white dark:bg-slate-900 text-[#892C30] dark:text-rose-400 shadow-xs"
                            : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 max-h-48 overflow-y-auto pr-1">
                    {INSTITUTIONS_LIST.filter(
                      (col) => headerInstCategory === "All" || col.category === headerInstCategory
                    ).map((col) => (
                      <button
                        key={col.id}
                        onClick={() => handleSelectInstitution(col.id)}
                        className="w-full text-left text-xs p-2 rounded-lg hover:bg-[#FDF4F4] hover:text-[#892C30] text-slate-700 dark:text-slate-300 transition-colors flex items-center justify-between"
                      >
                        <span className="truncate">{col.name}</span>
                        {col.category && (
                          <span
                            className={`ml-2 text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                              col.category === "Institute"
                                ? "bg-[#892C30]/10 text-[#892C30]"
                                : "bg-[#F15E2F]/10 text-[#F15E2F]"
                            }`}
                          >
                            {col.category}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobile Action Buttons */}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex gap-2">
                  <Link
                    href="/directory/create"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex-1 py-2.5 text-center text-xs font-bold bg-[#892C30] text-white rounded-xl shadow-xs"
                  >
                    + Join Directory
                  </Link>
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setIsAttendanceModalOpen(true);
                    }}
                    className="flex-1 py-2.5 text-center text-xs font-bold bg-[#FDF4F4] text-[#892C30] border border-[#F2D5D6] rounded-xl"
                  >
                    +0.5★ Attendance
                  </button>
                </div>
              </div>
            </motion.div>
            </>
          )}
        </AnimatePresence>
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
