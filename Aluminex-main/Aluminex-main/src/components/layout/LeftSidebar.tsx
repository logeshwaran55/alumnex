"use client";

import React, { useState, useEffect } from "react";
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
  Building2,
  ChevronDown,
  ShieldCheck,
  X,
} from "lucide-react";
import { AlumnexLogo } from "@/components/common/AlumnexLogo";
import { INSTITUTIONS_LIST } from "@/data/mockData";

export const TOGGLE_SIDEBAR_EVENT = "alumnex_toggle_sidebar";
export const OPEN_ATTENDANCE_EVENT = "alumnex_open_attendance";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MAIN_NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/", icon: Home },
  { label: "Alumni Directory", href: "/directory", icon: Users },
  { label: "Events & Reunions", href: "/events", icon: Calendar },
  { label: "Faculty Tributes", href: "/tributes", icon: GraduationCap },
  { label: "Alumni Articles", href: "/articles", icon: BookOpen },
  { label: "Campus News", href: "/news", icon: Newspaper },
];

export const LeftSidebar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCampusesOpen, setIsCampusesOpen] = useState(false);

  useEffect(() => {
    const handleToggle = () => setIsMobileOpen((prev) => !prev);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileOpen(false);
    };
    window.addEventListener(TOGGLE_SIDEBAR_EVENT, handleToggle);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener(TOGGLE_SIDEBAR_EVENT, handleToggle);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" || pathname === "/alumnex";
    return pathname.startsWith(href);
  };

  const handleSelectCampus = (collegeId: string) => {
    setIsMobileOpen(false);
    router.push(`/directory?college=${collegeId}`);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#14213D] via-[#17284B] to-[#111D35] text-white select-none">
      {/* Brand Header */}
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between gap-2">
        <Link
          href="/"
          onClick={() => setIsMobileOpen(false)}
          className="flex flex-col gap-1.5 focus:outline-none group"
        >
          <AlumnexLogo size="sm" isLightOnDark={true} />
          <span className="text-[10px] font-semibold tracking-wider uppercase text-slate-300/80 pl-0.5">
            PPG Institute of Technology
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setIsMobileOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Nav Body */}
      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6 scrollbar-thin">
        {/* Main Navigation */}
        <div>
          <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
            Navigation
          </p>
          <nav aria-label="Main Navigation" className="space-y-1">
            {MAIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileOpen(false)}
                  className={`group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-150 ${
                    active
                      ? "bg-white/12 text-white shadow-xs"
                      : "text-slate-300 hover:bg-white/8 hover:text-white"
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#16A6A0]"
                    />
                  )}
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      active
                        ? "text-[#16A6A0]"
                        : "text-slate-400 group-hover:text-[#4ECDC4]"
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* PPG Campuses Collapsible */}
        <div>
          <button
            type="button"
            onClick={() => setIsCampusesOpen((prev) => !prev)}
            className="w-full px-3 py-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#16A6A0]" />
              <span>PPG Campuses ({INSTITUTIONS_LIST.length})</span>
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                isCampusesOpen ? "rotate-180 text-white" : ""
              }`}
            />
          </button>

          <AnimatePresence>
            {isCampusesOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="overflow-hidden mt-1.5 space-y-0.5 pl-2"
              >
                {INSTITUTIONS_LIST.map((inst) => (
                  <button
                    key={inst.id}
                    type="button"
                    onClick={() => handleSelectCampus(inst.id)}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/8 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="truncate">{inst.shortName || inst.name}</span>
                    {inst.category && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-slate-300 shrink-0">
                        {inst.category}
                      </span>
                    )}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Actions */}
        <div>
          <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
            Actions
          </p>
          <div className="space-y-2 px-1">
            <Link
              href="/directory/create"
              onClick={() => setIsMobileOpen(false)}
              className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 rounded-xl bg-[#16A6A0] hover:bg-[#13918C] text-white text-xs font-bold shadow-sm transition-all"
            >
              <UserPlus className="w-4 h-4 shrink-0" />
              <span>Join Directory</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setIsMobileOpen(false);
                window.dispatchEvent(new Event(OPEN_ATTENDANCE_EVENT));
              }}
              className="flex items-center justify-between gap-2 w-full px-3.5 py-2.5 rounded-xl bg-white/8 hover:bg-white/14 border border-white/10 text-slate-100 text-xs font-semibold transition-all cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <Award className="w-4 h-4 text-[#4ECDC4] shrink-0" />
                <span className="truncate">Attend Request</span>
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#16A6A0]/20 text-[#4ECDC4] shrink-0">
                +0.5★
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Institutional Footer */}
      <div className="p-4 border-t border-white/10 space-y-2.5">
        <Link
          href="/admin"
          onClick={() => setIsMobileOpen(false)}
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/8 transition-colors"
        >
          <ShieldCheck className="w-4 h-4 text-[#16A6A0] shrink-0" />
          <span>Admin Portal</span>
        </Link>
        <div className="px-3 text-[10px] text-slate-400 leading-relaxed">
          AICTE Approved · Anna University Affiliated
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Left Sidebar */}
      <aside
        aria-label="Primary Sidebar Navigation"
        className="hidden lg:flex fixed inset-y-0 left-0 w-64 z-40 flex-col border-r border-[#1E335E]/40 shadow-[4px_0_24px_-12px_rgba(20,33,61,0.35)]"
      >
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Slide-Over Left Drawer */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-[#0D1629]/60 backdrop-blur-xs"
              onClick={() => setIsMobileOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 36 }}
              aria-label="Mobile Navigation Drawer"
              className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
