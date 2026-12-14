"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Users,
  Calendar,
  GraduationCap,
  BookOpen,
  Newspaper,
  UserPlus,
  Award,
  Search,
  Building2,
  ShieldCheck,
  ArrowUpRight,
  X,
  Compass,
  ChevronRight,
} from "lucide-react";
import { INSTITUTIONS_LIST } from "@/data/mockData";

export interface PortalPageItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
}

export const PORTAL_PAGES: PortalPageItem[] = [
  {
    id: "home",
    title: "Home",
    subtitle: "Institutional overview, leadership & campus pulse",
    href: "/",
    icon: Home,
    accentClass: "bg-gray-100 text-gray-800 border-gray-200",
  },
  {
    id: "directory",
    title: "Alumni Directory",
    subtitle: "Search 12,500+ verified graduates & mentors",
    href: "/directory",
    badge: "12.5k+",
    icon: Users,
    accentClass: "bg-gray-100 text-gray-800 border-gray-200",
  },
  {
    id: "events",
    title: "Events & Reunions",
    subtitle: "Conclaves, batch meets, webinars & passes",
    href: "/events",
    badge: "2026",
    icon: Calendar,
    accentClass: "bg-gray-100 text-gray-800 border-gray-200",
  },
  {
    id: "tributes",
    title: "Faculty Tributes",
    subtitle: "Honor professors & share campus memories",
    href: "/tributes",
    icon: GraduationCap,
    accentClass: "bg-gray-100 text-gray-800 border-gray-200",
  },
  {
    id: "articles",
    title: "Alumni Articles",
    subtitle: "Technical whitepapers & career blueprints",
    href: "/articles",
    icon: BookOpen,
    accentClass: "bg-gray-100 text-gray-800 border-gray-200",
  },
  {
    id: "news",
    title: "Campus News",
    subtitle: "Official PPG Gazette & press dispatches",
    href: "/news",
    badge: "Gazette",
    icon: Newspaper,
    accentClass: "bg-gray-100 text-gray-800 border-gray-200",
  },
];

interface PortalPagesMenuProps {
  isOpen: boolean;
  onClose: () => void;
  variant?: "modal" | "popover";
  onOpenSearch?: () => void;
  onOpenAttendance?: () => void;
  onSelectInstitution?: (collegeId: string) => void;
}

export const PortalPagesMenu: React.FC<PortalPagesMenuProps> = ({
  isOpen,
  onClose,
  variant = "modal",
  onOpenSearch,
  onOpenAttendance,
  onSelectInstitution,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const [showCampuses, setShowCampuses] = useState(false);

  const handleClose = React.useCallback(() => {
    setShowCampuses(false);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleClose]);

  const handleCampusPick = (collegeId: string) => {
    handleClose();
    if (onSelectInstitution) {
      onSelectInstitution(collegeId);
    } else {
      router.push(`/directory?college=${collegeId}`);
    }
  };

  const isActiveRoute = (href: string) => {
    if (href === "/") return pathname === "/" || pathname === "/alumnex";
    return pathname.startsWith(href);
  };

  const panelContent = (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.28)] overflow-hidden text-left">
      {/* Top Bar */}
      <div className="px-5 py-4 bg-gray-900 text-white flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
            <Compass className="w-4 h-4 text-gray-200" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold tracking-tight truncate">
              Alumnex Portal Pages
            </h3>
            <p className="text-[11px] text-gray-300 truncate">
              Jump directly to any section of the PPG Alumni Network
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close pages menu"
          className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main Pages Grid */}
      <div className="p-4 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {PORTAL_PAGES.map((page) => {
            const Icon = page.icon;
            const active = isActiveRoute(page.href);
            return (
              <Link
                key={page.id}
                href={page.href}
                onClick={handleClose}
                className={`group flex items-start gap-3 p-3 rounded-2xl border transition-all duration-150 ${
                  active
                    ? "bg-gray-100 border-gray-400 shadow-2xs"
                    : "bg-gray-50/70 border-gray-200/80 hover:bg-white hover:border-gray-400 hover:shadow-sm"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${page.accentClass}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs sm:text-[13px] font-bold truncate ${
                        active
                          ? "text-gray-900"
                          : "text-gray-800 group-hover:text-gray-900"
                      }`}
                    >
                      {page.title}
                    </span>
                    {page.badge ? (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-white border border-gray-200 text-gray-600 shrink-0">
                        {page.badge}
                      </span>
                    ) : (
                      <ArrowUpRight className="w-3.5 h-3.5 text-gray-400 opacity-0 group-hover:opacity-100 group-hover:text-gray-900 transition-opacity shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                    {page.subtitle}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Quick Actions Row */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              Quick Actions &amp; Portals
            </span>
            <button
              type="button"
              onClick={() => setShowCampuses((prev) => !prev)}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-800 hover:text-gray-900 cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>{showCampuses ? "Hide PPG Campuses" : `PPG Campuses (${INSTITUTIONS_LIST.length})`}</span>
              <ChevronRight
                className={`w-3 h-3 transition-transform duration-150 ${
                  showCampuses ? "rotate-90" : ""
                }`}
              />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <Link
              href="/directory/create"
              onClick={handleClose}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold transition-colors shadow-2xs"
            >
              <UserPlus className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Join Directory</span>
            </Link>

            {onOpenAttendance && (
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onOpenAttendance();
                }}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-900 border border-gray-200 text-xs font-bold transition-colors cursor-pointer"
              >
                <Award className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Attend +0.5★</span>
              </button>
            )}

            {onOpenSearch && (
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onOpenSearch();
                }}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Search All</span>
              </button>
            )}

            <Link
              href="/admin"
              onClick={handleClose}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 text-xs font-bold transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-gray-700 shrink-0" />
              <span className="truncate">Admin Portal</span>
            </Link>
          </div>

          {/* Expandable PPG Institutions Quick Switcher */}
          <AnimatePresence>
            {showCampuses && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="overflow-hidden"
              >
                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-44 overflow-y-auto pr-1">
                  {INSTITUTIONS_LIST.map((inst) => (
                    <button
                      key={inst.id}
                      type="button"
                      onClick={() => handleCampusPick(inst.id)}
                      className="text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-[#FDF4F4] hover:text-[#892C30] dark:hover:bg-slate-800 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="truncate">{inst.name}</span>
                      {inst.category && (
                        <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 shrink-0">
                          {inst.category}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );

  if (variant === "popover") {
    return (
      <AnimatePresence>
        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={handleClose}
              aria-hidden="true"
            />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              role="dialog"
              aria-label="Portal Pages Menu"
              className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-[min(92vw,620px)] z-50"
            >
              {panelContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          onClick={handleClose}
          role="dialog"
          aria-modal="true"
          aria-label="Alumnex Portal Pages Menu"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl"
          >
            {panelContent}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
