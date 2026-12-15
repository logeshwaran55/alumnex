"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Star,
  Briefcase,
  GraduationCap,
  MapPin,
  Sparkles,
  ExternalLink,
  Building2,
  Globe,
  Landmark,
  FileText,
  Search,
  ChevronDown,
  LayoutGrid,
  CalendarDays,
  Cpu,
  Laptop,
  TrendingUp,
  Cloud,
} from "lucide-react";
import { AlumniProfile } from "@/types/alumnex";
import { getAllAlumniProfiles } from "@/lib/alumniStorage";
import { INSTITUTION_ALUMNI_PROFILES } from "@/data/institutionAlumni";
import { fetchAlumniFromSupabase } from "@/services/supabaseSync";
import { withBasePath } from "@/lib/basePath";
import { CardSkeletonGrid } from "@/components/common/CardSkeleton";

interface HomeDirectorySectionProps {
  onSelectAlumni?: (alumni: AlumniProfile) => void;
}

const MAX_PROFILES = 24;
const GAP_PX = 20;

/** Card header themes, cycled by position so a row reads maroon / sand / navy / sand like the design. */
const CARD_THEMES = [
  {
    bg: "from-[#14213D] via-[#1E335E] to-[#3157A4]",
    text: "text-white",
    icon: Cpu,
    iconColor: "text-[#4ECDC4]",
    caption: ["AI", "Innovation"],
  },
  {
    bg: "from-[#E6EFFA] via-[#F7F9FC] to-[#E0F5F4]",
    text: "text-[#14213D]",
    icon: Laptop,
    iconColor: "text-[#3157A4]",
    caption: ["Build", "Develop", "Scale"],
  },
  {
    bg: "from-[#0F3D4C] via-[#126E72] to-[#16A6A0]",
    text: "text-white",
    icon: TrendingUp,
    iconColor: "text-sky-200",
    caption: ["Ideas", "People", "Impact"],
  },
  {
    bg: "from-[#E6EFFA] via-[#F7F9FC] to-[#E0F5F4]",
    text: "text-[#14213D]",
    icon: Cloud,
    iconColor: "text-[#16A6A0]",
    caption: ["Cloud", "Infrastructure", "Solutions"],
  },
];

const STATS = [
  { icon: GraduationCap, value: "12,500+", label: "Verified Alumni" },
  { icon: Globe, value: "38+", label: "Countries" },
  { icon: Landmark, value: "500+", label: "Companies" },
  { icon: FileText, value: "100+", label: "Research Scholars" },
];

/** City is the first comma-separated part of the stored location (no country field exists in the data). */
const cityOf = (location?: string) => (location || "").split(",")[0].trim();

export const HomeDirectorySection: React.FC<HomeDirectorySectionProps> = ({ onSelectAlumni }) => {
  const prefersReducedMotion = useReducedMotion();
  const [profiles, setProfiles] = useState<AlumniProfile[]>(INSTITUTION_ALUMNI_PROFILES.slice(0, MAX_PROFILES));
  const [isLoaded, setIsLoaded] = useState(true);

  const [query, setQuery] = useState("");
  const [domain, setDomain] = useState("all");
  const [batch, setBatch] = useState("all");
  const [place, setPlace] = useState("all");

  const trackRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [pageCount, setPageCount] = useState(1);

  useEffect(() => {
    // 1. Initial cached profiles
    const cached = getAllAlumniProfiles();
    if (cached.length > 0) {
      setProfiles((prev) => {
        if (prev.length === Math.min(cached.length, MAX_PROFILES) && prev[0]?.id === cached[0]?.id) return prev;
        return cached.slice(0, MAX_PROFILES);
      });
      setIsLoaded(true);
    }

    // 2. Fetch live profiles from database
    const loadProfiles = async () => {
      try {
        const live = await fetchAlumniFromSupabase();
        if (live && live.length > 0) {
          const sliced = live.slice(0, MAX_PROFILES);
          setProfiles((prev) => {
            if (prev.length === sliced.length && prev[0]?.id === sliced[0]?.id) return prev;
            return sliced;
          });
        }
      } catch (err) {
        console.warn("HomeDirectorySection fetch error:", err);
      } finally {
        setIsLoaded(true);
      }
    };

    loadProfiles();
  }, []);

  const domains = useMemo(() => Array.from(new Set(profiles.map((p) => p.domain).filter(Boolean))), [profiles]);
  const batches = useMemo(() => Array.from(new Set(profiles.map((p) => p.batchYear).filter(Boolean))).sort().reverse(), [profiles]);
  const places = useMemo(() => Array.from(new Set(profiles.map((p) => cityOf(p.location)).filter(Boolean))), [profiles]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return profiles
      .map((alum, index) => ({ alum, index }))
      .filter(({ alum }) => {
        if (domain !== "all" && alum.domain !== domain) return false;
        if (batch !== "all" && alum.batchYear !== batch) return false;
        if (place !== "all" && cityOf(alum.location) !== place) return false;
        if (!q) return true;
        return [alum.name, alum.company, alum.currentRole, alum.location, alum.domain, ...(alum.mentorshipAreas || [])]
          .join(" ")
          .toLowerCase()
          .includes(q);
      });
  }, [profiles, query, domain, batch, place]);

  /** Recompute page count / active page from the scroll position of the carousel. */
  const syncPager = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const step = el.clientWidth + GAP_PX;
    setPageCount(Math.max(1, Math.ceil((el.scrollWidth + GAP_PX - 4) / step)));
    setPage(Math.min(Math.round(el.scrollLeft / step), Math.max(0, Math.ceil((el.scrollWidth + GAP_PX - 4) / step) - 1)));
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(syncPager);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    syncPager();
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [syncPager, visible.length]);

  // A new filter result always starts from the first card.
  useEffect(() => {
    trackRef.current?.scrollTo({ left: 0 });
  }, [query, domain, batch, place]);

  const goToPage = (target: number) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({
      left: target * (el.clientWidth + GAP_PX),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const selectClass =
    "appearance-none w-full h-12 pl-10 pr-9 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 shadow-sm hover:border-[#14213D]/50 focus:outline-none focus:ring-2 focus:ring-[#14213D]/30 transition-colors cursor-pointer";

  return (
    <section id="directory" className="scroll-mt-20 sm:scroll-mt-24 pt-12 sm:pt-16 pb-14 sm:pb-20 bg-[#F7F9FC] border-t border-slate-200 transition-colors relative overflow-hidden">
      {/* Decorative subtle navy/teal backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 right-[-6rem] w-[34rem] h-[34rem] rounded-full bg-gradient-to-br from-[#3157A4]/10 to-transparent blur-sm hidden md:block" />
      <Landmark aria-hidden="true" className="pointer-events-none absolute top-10 right-10 lg:right-24 w-52 h-52 lg:w-64 lg:h-64 text-[#3157A4]/10 hidden md:block" strokeWidth={0.8} />
      <motion.p
        aria-hidden="true"
        initial={prefersReducedMotion ? false : { opacity: 0, x: 12 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.2 }}
        className="pointer-events-none absolute top-12 right-6 xl:right-16 hidden xl:block max-w-[11rem] text-2xl leading-tight text-[#3157A4]/80 -rotate-6 [font-family:'Segoe_Script','Brush_Script_MT','Snell_Roundhand',cursive]"
      >
        A Stronger Alumni Network for a Brighter Tomorrow
      </motion.p>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Header */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-[#3157A4]">
            <Building2 className="w-4 h-4 text-[#16A6A0]" />
            <span>Alumni Directory</span>
          </div>
          <h2 className="mt-2 text-4xl sm:text-5xl font-extrabold tracking-tight text-[#14213D] font-serif">
            Alumni <span className="text-[#3157A4]">Directory</span>
          </h2>
          <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-[#718096]">
            Explore 12,500+ verified engineering, AI, and management graduates across 38+ countries. Connect with senior engineering leaders, founders, and research scholars.
          </p>
          <Link
            href="/directory"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#3157A4] hover:text-[#16A6A0] hover:gap-2.5 transition-all"
          >
            View Directory <ArrowRight className="w-4 h-4" />
          </Link>

          {/* Stat chips */}
          <div className="mt-6 grid grid-cols-2 lg:flex lg:flex-wrap gap-3">
            {STATS.map(({ icon: Icon, value, label }, i) => (
              <motion.div
                key={label}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.08 * i }}
                className="flex items-center gap-3 rounded-2xl bg-white border border-slate-200/80 shadow-2xs px-4 py-3 lg:min-w-[10.5rem]"
              >
                <div className="w-10 h-10 rounded-xl bg-[#3157A4]/10 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#3157A4]" strokeWidth={1.8} />
                </div>
                <div className="leading-tight">
                  <p className="text-lg font-extrabold text-[#14213D]">{value}</p>
                  <p className="text-xs text-[#718096]">{label}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Search + filters */}
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            trackRef.current?.scrollTo({ left: 0 });
          }}
          className="mt-8 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-[1fr_11rem_11rem_11rem_auto] gap-3"
        >
          <label className="relative sm:col-span-3 lg:col-span-1">
            <span className="sr-only">Search alumni</span>
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#14213D] pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, company, role, skills, or location..."
              className="w-full h-12 pl-11 pr-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#14213D]/30"
            />
          </label>

          <label className="relative">
            <span className="sr-only">Domain</span>
            <LayoutGrid className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#14213D] pointer-events-none" />
            <select value={domain} onChange={(e) => setDomain(e.target.value)} className={selectClass}>
              <option value="all">All Domains</option>
              {domains.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
          </label>

          <label className="relative">
            <span className="sr-only">Batch</span>
            <CalendarDays className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#14213D] pointer-events-none" />
            <select value={batch} onChange={(e) => setBatch(e.target.value)} className={selectClass}>
              <option value="all">All Batches</option>
              {batches.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
          </label>

          <label className="relative">
            <span className="sr-only">Location</span>
            <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#14213D] pointer-events-none" />
            <select value={place} onChange={(e) => setPlace(e.target.value)} className={selectClass}>
              <option value="all">All Locations</option>
              {places.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
          </label>

          <button
            type="submit"
            className="sm:col-span-3 lg:col-span-1 h-12 px-7 rounded-2xl bg-gradient-to-r from-[#14213D] to-[#3157A4] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-md hover:shadow-lg hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
          >
            Search <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Cards carousel */}
        {!isLoaded && profiles.length === 0 && (
          <div className="mt-8"><CardSkeletonGrid tall={false} /></div>
        )}

        {isLoaded && visible.length === 0 && (
          <div className="mt-8 py-14 text-center rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/60">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">No alumni match these filters</p>
            <button
              type="button"
              onClick={() => { setQuery(""); setDomain("all"); setBatch("all"); setPlace("all"); }}
              className="mt-3 text-xs font-bold text-[#14213D] dark:text-rose-300 underline underline-offset-4 cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        )}

        {visible.length > 0 && (
          <div className="mt-8">
            <div
              ref={trackRef}
              tabIndex={0}
              aria-label="Alumni cards"
              className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pt-3 pb-6 -mt-3 px-1 -mx-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus:outline-none"
            >
              {visible.map(({ alum, index }, i) => {
                const theme = CARD_THEMES[index % CARD_THEMES.length];
                const ThemeIcon = theme.icon;
                const starValue = typeof alum.starRating === "number" ? alum.starRating.toFixed(1) : "9.8";
                return (
                  <motion.article
                    key={alum.id || index}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "0px 0px -40px 0px" }}
                    transition={{ duration: 0.45, delay: Math.min(i, 3) * 0.08, ease: "easeOut" }}
                    whileHover={prefersReducedMotion ? undefined : { y: -6, transition: { duration: 0.2 } }}
                    onClick={() => onSelectAlumni && onSelectAlumni(alum)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectAlumni && onSelectAlumni(alum);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`View profile of ${alum.name}`}
                    className="group relative flex-none snap-start w-[85%] sm:w-[calc(50%-10px)] lg:w-[calc(25%-15px)] rounded-3xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 shadow-[0_8px_30px_-14px_rgba(15,23,42,0.25)] hover:shadow-[0_22px_44px_-16px_rgba(110,30,34,0.35)] transition-shadow duration-300 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#14213D]/50 focus:outline-none"
                  >
                    {/* Themed curved header */}
                    <div className={`relative h-36 sm:h-40 bg-gradient-to-br ${theme.bg} overflow-hidden`}>
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(255,255,255,0.28),transparent_55%)]" />
                      <span className="absolute top-3 left-3 z-10 max-w-[65%] truncate rounded-lg bg-white/95 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-slate-800 shadow-sm">
                        {alum.domain || "DeepTech / AI"}
                      </span>
                      <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-black text-gray-900 border border-gray-200 shadow-sm">
                        <Star className="w-3 h-3 fill-gray-800 text-gray-800" />
                        {starValue}
                      </span>

                      <div className={`absolute inset-x-4 bottom-8 flex items-center justify-center gap-3 ${theme.text}`}>
                        <motion.div
                          animate={prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
                          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut", delay: (i % 4) * 0.4 }}
                          className="transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3"
                        >
                          <ThemeIcon className={`w-14 h-14 sm:w-16 sm:h-16 ${theme.iconColor}`} strokeWidth={1.2} />
                        </motion.div>
                        <p className="text-[10px] sm:text-[11px] font-bold uppercase leading-snug tracking-[0.18em]">
                          {theme.caption.map((w) => (
                            <span key={w} className="block">{w}</span>
                          ))}
                        </p>
                      </div>

                      <svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true" className="absolute -bottom-px inset-x-0 w-full h-9 fill-white dark:fill-slate-900">
                        <path d="M0 26 C80 0 150 40 260 24 C320 15 360 6 400 12 L400 40 L0 40 Z" />
                      </svg>
                    </div>

                    {/* Body: clearly below curved banner with strong dark contrast and sufficient spacing */}
                    <div className="px-5 pb-5 pt-3 sm:pt-3.5">
                      <div className="flex items-center gap-2 min-w-0 min-h-[2.5rem]">
                        {alum.avatarUrl && (
                          <span className="relative w-8 h-8 rounded-full overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700 bg-slate-100">
                            <Image
                              src={withBasePath(alum.avatarUrl)}
                              alt=""
                              fill
                              sizes="32px"
                              unoptimized
                              className="object-cover"
                            />
                          </span>
                        )}
                        <h3
                          className={`font-extrabold text-slate-950 dark:text-white group-hover:text-[#14213D] dark:group-hover:text-rose-300 transition-colors leading-snug break-normal [overflow-wrap:break-word] flex-1 min-w-0 ${
                            (alum.name?.trim().length || 0) > 22
                              ? "text-sm sm:text-base"
                              : (alum.name?.trim().length || 0) > 16
                              ? "text-base sm:text-lg"
                              : "text-lg sm:text-xl"
                          }`}
                          title={alum.name}
                        >
                          {alum.name}
                        </h3>
                        <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      </div>

                      <p className="mt-2 flex items-center gap-2 text-[11px] text-[#718096] font-mono truncate">
                        <GraduationCap className="w-3.5 h-3.5 text-[#3157A4] shrink-0" />
                        <span className="truncate">Class of {alum.batchYear} • {alum.collegeShort || "PPGIT"}</span>
                      </p>

                      <div className="mt-3 space-y-2 text-sm">
                        <div className="flex items-center gap-2.5 text-[#202938] font-medium">
                          <Briefcase className="w-4 h-4 text-[#3157A4] shrink-0" />
                          <span className="truncate">{alum.currentRole} at {alum.company}</span>
                        </div>
                        <div className="flex items-center gap-2.5 text-[#718096]">
                          <MapPin className="w-4 h-4 text-[#16A6A0] shrink-0" />
                          <span className="truncate">{alum.location}</span>
                        </div>
                      </div>

                      <div className="mt-5 flex items-center gap-2">
                        <span className="flex-1 h-11 rounded-xl bg-[#F7F9FC] text-[#14213D] text-sm font-bold flex items-center justify-center gap-1.5 group-hover:bg-[#14213D] group-hover:text-white transition-colors duration-300">
                          Verified Profile
                          <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                        </span>
                        <span className="w-11 h-11 rounded-xl bg-[#F7F9FC] flex items-center justify-center text-[#3157A4] group-hover:bg-[#16A6A0] group-hover:text-white transition-colors duration-300">
                          <ExternalLink className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {/* Pager: dots + arrows */}
            {pageCount > 1 && (
              <div className="mt-1 flex items-center justify-center sm:justify-between gap-4">
                <span className="hidden sm:block w-24" />
                <div className="flex items-center gap-2" role="tablist" aria-label="Card pages">
                  {Array.from({ length: pageCount }).map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      role="tab"
                      aria-selected={i === page}
                      aria-label={`Go to page ${i + 1}`}
                      onClick={() => goToPage(i)}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${i === page ? "w-6 bg-[#16A6A0]" : "w-2 bg-slate-300 hover:bg-slate-400"}`}
                    />
                  ))}
                </div>
                <div className="hidden sm:flex items-center gap-2 w-24 justify-end">
                  <button
                    type="button"
                    aria-label="Previous cards"
                    disabled={page === 0}
                    onClick={() => goToPage(page - 1)}
                    className="w-11 h-11 rounded-full border border-slate-300 bg-white text-[#14213D] flex items-center justify-center hover:border-[#3157A4] hover:text-[#3157A4] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next cards"
                    disabled={page >= pageCount - 1}
                    onClick={() => goToPage(page + 1)}
                    className="w-11 h-11 rounded-full bg-[#14213D] text-white flex items-center justify-center shadow-md hover:bg-[#3157A4] hover:scale-105 active:scale-95 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bottom Banner with "For More Details" CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="mt-8 w-full min-w-0 max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 hover:shadow-sm transition-shadow"
        >
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 min-w-0">
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-[#16A6A0]/10 border border-[#16A6A0]/20 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-[#16A6A0]" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <h4 className="text-sm sm:text-base font-bold text-[#14213D] leading-tight truncate">
                    Looking for Alumni in Your City or Specialized Field?
                  </h4>
                  <span className="shrink-0 rounded-full bg-[#3157A4]/10 px-2 py-0.5 text-[10px] font-bold text-[#3157A4] border border-[#3157A4]/20">
                    Verified
                  </span>
                </div>
                <p className="text-xs text-[#718096] line-clamp-1 leading-normal">
                  Filter by department, graduation batch, domain specialty, and mentor availability.
                </p>
              </div>
            </div>

            <div className="shrink-0 w-full sm:w-auto self-center">
              <Link
                href="/directory"
                className="flex sm:inline-flex w-full sm:w-auto items-center justify-center rounded-xl bg-[#14213D] hover:bg-[#3157A4] px-6 py-2.5 text-xs font-bold text-white active:scale-95 transition-all text-center"
              >
                <span>For More Details</span>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
