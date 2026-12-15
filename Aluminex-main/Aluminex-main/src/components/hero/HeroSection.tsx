"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { AnimatedStatCounter } from "@/components/common/AnimatedStatCounter";
import {
  GraduationCap,
  Users,
  Building2,
  Briefcase,
  Award,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Star,
  ShieldCheck,
  Compass,
  Zap,
  Search,
} from "lucide-react";
import { AlumniProfile, HeroData, HeroImageSlide, HeroMetricCard } from "@/types/alumnex";
import { fetchAlumniFromSupabase, fetchHeroMetrics, fetchHeroFromSupabase, subscribeToTableUpdates } from "@/services/supabaseSync";
import { getAllAlumniProfiles } from "@/lib/alumniStorage";
import { INSTITUTION_ALUMNI_PROFILES } from "@/data/institutionAlumni";
import { DEFAULT_HERO_DATA, getStoredHero, saveStoredHero, getStoredMetrics } from "@/lib/adminDataStore";
import { withBasePath } from "@/lib/basePath";

interface HeroSectionProps {
  selectedCollege: string;
  onSelectCollege?: (collegeId: string) => void;
  onOpenSearch: () => void;
  onOpenWriteTribute: () => void;
  onSelectAlumni?: (alumni: AlumniProfile) => void;
  onOpenAttendance?: () => void;
}

// Default fallback easing and spring configurations
const defaultEase = [0.16, 1, 0.3, 1] as const; // --ease-out

function renderHeroIcon(name?: string, className: string = "w-5 h-5") {
  const n = (name || "").toLowerCase();
  switch (n) {
    case "users":
      return <Users className={className} />;
    case "building":
    case "building2":
      return <Building2 className={className} />;
    case "briefcase":
      return <Briefcase className={className} />;
    case "sparkles":
      return <Sparkles className={className} />;
    case "award":
      return <Award className={className} />;
    case "star":
      return <Star className={className} />;
    case "shield":
    case "shieldcheck":
      return <ShieldCheck className={className} />;
    case "compass":
      return <Compass className={className} />;
    case "zap":
      return <Zap className={className} />;
    case "trendingup":
      return <TrendingUp className={className} />;
    case "graduationcap":
      return <GraduationCap className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

const SLIDE_MS = 4500;

const COLLEGE_HERO_SLIDES: HeroImageSlide[] = [
  { file: "campus-1.png", title: "PPG Institute of Technology", badge: "PPGIT" },
  { file: "campus-4.png", title: "PPG Campus, Coimbatore", badge: "Campus" },
  { file: "campus-2.png", title: "PPG Institute of Technology", badge: "PPGIT" },
].map((c, i) => ({
  id: `campus-bg-${i + 1}`,
  url: `/images/hero-bg/${c.file}`,
  title: c.title,
  subtitle: "PPG Group of Institutions, Coimbatore",
  collegeTag: c.badge,
  accentBadge: c.badge,
  alt: `${c.title} campus`,
}));

export const HeroSection: React.FC<HeroSectionProps> = ({
  selectedCollege: _selectedCollege,
  onOpenSearch,
  onOpenWriteTribute: _onOpenWriteTribute,
  onSelectAlumni,
}) => {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  // Cinematic Staggered Entrance Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.1,
        delayChildren: prefersReducedMotion ? 0 : 0.06,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: prefersReducedMotion ? 0 : 28 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: prefersReducedMotion ? 0.01 : 0.7,
        ease: defaultEase,
      },
    },
  };

  // Initial state uses DEFAULT_HERO_DATA to guarantee 100% identical SSR and initial client hydration
  const [heroData, setHeroData] = useState<HeroData>(DEFAULT_HERO_DATA);
  const [hasHydrated, setHasHydrated] = useState(false);
  const [alumniCount, setAlumniCount] = useState<number>(12521);
  const [referralCount, setReferralCount] = useState<number>(4);
  const [spotlightAlumni, setSpotlightAlumni] = useState<AlumniProfile[]>(INSTITUTION_ALUMNI_PROFILES);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});

  // Before hydration completes on client, strictly use the server snapshot DEFAULT_HERO_DATA
  const activeHeroData = hasHydrated ? heroData : DEFAULT_HERO_DATA;
  const slides: HeroImageSlide[] = activeHeroData.slides && activeHeroData.slides.length > 0
    ? activeHeroData.slides
    : COLLEGE_HERO_SLIDES;

  // Preload slides for zero flicker on cycle
  useEffect(() => {
    slides.forEach((slide) => {
      const img = new window.Image();
      img.src = withBasePath(slide.url);
    });
  }, [slides]);

  // 5-second automatic crossfade slider (runs safely only after client hydration)
  useEffect(() => {
    if (!hasHydrated || slides.length <= 1) return;
    const slideTimer = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
    }, SLIDE_MS);
    return () => clearInterval(slideTimer);
  }, [hasHydrated, slides.length]);

  // Fetch live hero content, alumni and dynamic metrics safely after hydration
  useEffect(() => {
    setHasHydrated(true);

    // 1. Initial cached state from local storage (safe post-hydration)
    const cachedHero = getStoredHero();
    if (cachedHero && cachedHero.id) {
      setHeroData(cachedHero);
    }
    const cachedProfiles = getAllAlumniProfiles();
    if (cachedProfiles.length > 0) {
      setSpotlightAlumni(cachedProfiles);
    }
    const cachedMetrics = getStoredMetrics();
    if (cachedMetrics) {
      if (cachedMetrics.alumniCount) setAlumniCount(12500 + cachedMetrics.alumniCount);
      if (cachedMetrics.referralsCount) setReferralCount(cachedMetrics.referralsCount);
    }

    // 2. Fetch live hero data from database / API
    const loadHero = async () => {
      try {
        const liveHero = await fetchHeroFromSupabase();
        if (liveHero && liveHero.id) {
          setHeroData(liveHero);
          saveStoredHero(liveHero);
        }
      } catch (err) {
        console.warn("Hero fetch error:", err);
      }
    };

    loadHero();

    // 3. Fetch live alumni and dynamic metrics
    const loadLiveData = async () => {
      const live = await fetchAlumniFromSupabase();
      if (live && live.length > 0) {
        setSpotlightAlumni(live);
      } else {
        setSpotlightAlumni(getAllAlumniProfiles());
      }

      const metrics = await fetchHeroMetrics();
      if (metrics) {
        if (metrics.alumniCount > 0) {
          setAlumniCount(12500 + metrics.alumniCount);
        }
        if (metrics.referralsCount > 0) {
          setReferralCount(metrics.referralsCount);
        }
      }
    };

    loadLiveData();

    // 4. Real-time table updates
    const unsubHero = subscribeToTableUpdates("hero", () => loadHero());
    const unsubAlumni = subscribeToTableUpdates("alumni_profiles", () => loadLiveData());

    // 5. Cross-tab and admin sync event listeners
    const handleHeroSync = () => {
      setHeroData(getStoredHero());
    };
    const handleSync = () => loadLiveData();

    window.addEventListener("alumnex_hero_sync", handleHeroSync);
    window.addEventListener("alumnex_directory_updated", handleSync);
    window.addEventListener("alumnex_data_sync", handleSync);
    window.addEventListener("storage", handleHeroSync);

    return () => {
      unsubHero();
      unsubAlumni();
      window.removeEventListener("alumnex_hero_sync", handleHeroSync);
      window.removeEventListener("alumnex_directory_updated", handleSync);
      window.removeEventListener("alumnex_data_sync", handleSync);
      window.removeEventListener("storage", handleHeroSync);
    };
  }, []);

  const safeSlideIndex = slides.length > 0 ? (currentSlideIndex % slides.length) : 0;
  const activeSlide = slides[safeSlideIndex] || slides[0] || DEFAULT_HERO_DATA.slides[0];
  const metricCards = activeHeroData.metricCards && activeHeroData.metricCards.length > 0
    ? activeHeroData.metricCards
    : DEFAULT_HERO_DATA.metricCards;

  // Smooth anchor navigation and route handler for Hero CTA buttons
  const handleCtaClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetHref: string,
    fallbackRoute?: string
  ) => {
    // 1. Anchor navigation (#id or /#id)
    if (targetHref.startsWith("#") || targetHref.startsWith("/#")) {
      const targetId = targetHref.replace(/^(\/)?#/, "");
      const targetEl = document.getElementById(targetId);

      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
        if (typeof window !== "undefined") {
          window.history.pushState(null, "", `#${targetId}`);
        }
        return;
      }

      // If anchor does not exist on current page (e.g. legacy #careers), use fallback
      if (fallbackRoute) {
        e.preventDefault();
        if (fallbackRoute.startsWith("#")) {
          const fallbackEl = document.getElementById(fallbackRoute.replace(/^#/, ""));
          if (fallbackEl) {
            fallbackEl.scrollIntoView({ behavior: "smooth", block: "start" });
            return;
          }
        }
        router.push(fallbackRoute);
        return;
      }
    }

    // 2. Client-side page navigation
    if (targetHref.startsWith("/")) {
      e.preventDefault();
      router.push(targetHref);
      return;
    }
  };

  return (
    <>
      <section
        id="hero"
        suppressHydrationWarning
        className="relative overflow-hidden py-12 sm:py-16 lg:py-20 bg-gradient-to-br from-[#14213D] via-[#1B2F59] to-[#26437D] text-white min-h-[560px] lg:min-h-[600px] flex flex-col justify-center"
      >
        {/* Subtle Campus Photography Crossfade */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none">
          <AnimatePresence initial={false}>
            <motion.div
              key={activeSlide.id || safeSlideIndex}
              initial={{ opacity: 0, scale: safeSlideIndex % 2 === 0 ? 1 : 1.08 }}
              animate={{
                opacity: 0.22,
                scale: prefersReducedMotion ? 1 : safeSlideIndex % 2 === 0 ? 1.08 : 1,
                transition: {
                  opacity: { duration: 0.9, ease: "easeInOut" },
                  scale: { duration: (SLIDE_MS + 900) / 1000, ease: "linear" },
                },
              }}
              exit={{ opacity: 0, transition: { duration: 0.9, ease: "easeInOut" } }}
              className="absolute inset-0 w-full h-full"
            >
              <Image
                src={withBasePath(activeSlide.url)}
                alt={activeSlide.alt || activeSlide.title}
                fill
                priority
                quality={100}
                unoptimized
                sizes="100vw"
                className="object-cover object-center"
              />
            </motion.div>
          </AnimatePresence>

          {/* Midnight Navy & Royal Blue Directional Scrim */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#14213D]/95 via-[#14213D]/85 to-[#3157A4]/65 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D1629]/80 via-transparent to-[#14213D]/40 pointer-events-none" />
        </div>

        {/* Subtle Architectural Dot Grid & Teal Glow */}
        <div
          className="absolute inset-0 z-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(rgba(22, 166, 160, 0.35) 1px, transparent 1px)`,
            backgroundSize: "30px 30px",
          }}
        />
        <div className="absolute -top-24 right-10 w-96 h-96 rounded-full bg-[#16A6A0]/15 blur-3xl pointer-events-none" />

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* LEFT COLUMN: Institutional Story and Headlines */}
            <div className="lg:col-span-7 text-left">
              {/* Institutional Badge */}
              <motion.div
                variants={itemVariants}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-slate-100 mb-5"
              >
                <span className="w-2 h-2 rounded-full bg-[#16A6A0] shrink-0" />
                <span>Official Verified Alumni Portal · Est. 2008</span>
              </motion.div>

              {/* Headline */}
              <motion.h1
                variants={itemVariants}
                className="font-sans text-3xl sm:text-5xl xl:text-[52px] font-extrabold tracking-tight text-white leading-[1.08]"
              >
                PPG Institute of Technology
                <span className="block font-semibold bg-gradient-to-r from-[#4ECDC4] via-sky-200 to-white bg-clip-text text-transparent text-xl sm:text-3xl xl:text-[30px] mt-2.5 leading-snug">
                  Global Alumni Network &amp; Leadership
                </span>
              </motion.h1>

              {/* Subheadline */}
              <motion.p
                variants={itemVariants}
                className="mt-5 text-sm sm:text-base text-slate-200/90 leading-relaxed max-w-xl font-normal"
              >
                {activeHeroData.description || DEFAULT_HERO_DATA.description}
              </motion.p>

              {/* Primary Actions */}
              <motion.div
                variants={itemVariants}
                className="mt-7 flex flex-wrap items-center gap-3 relative z-20 pointer-events-auto"
              >
                {/* Primary CTA: Explore Directory */}
                <motion.a
                  href="#directory"
                  onClick={(e) => handleCtaClick(e, "#directory", "/directory")}
                  whileHover={prefersReducedMotion ? {} : { y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-6 py-3 rounded-xl font-bold text-xs sm:text-sm text-white bg-[#16A6A0] hover:bg-[#13918C] shadow-lg shadow-[#16A6A0]/25 transition-all flex items-center gap-2 cursor-pointer select-none group"
                >
                  <Compass className="w-4 h-4 text-white group-hover:rotate-12 transition-transform duration-300" />
                  <span>Explore Directory</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </motion.a>

                {/* Secondary CTA: Join Network */}
                <motion.a
                  href="/directory/create"
                  onClick={(e) => handleCtaClick(e, "/directory/create", "/directory/create")}
                  whileHover={prefersReducedMotion ? {} : { y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-5 py-3 rounded-xl font-bold text-xs sm:text-sm text-white bg-white/10 hover:bg-white/18 backdrop-blur-md border border-white/25 transition-all flex items-center gap-2 cursor-pointer select-none"
                >
                  <span>Join the Network</span>
                </motion.a>

                {/* Quick Search Trigger */}
                <button
                  type="button"
                  onClick={onOpenSearch}
                  className="px-4 py-3 rounded-xl font-semibold text-xs sm:text-sm text-slate-200 hover:text-white bg-transparent hover:bg-white/10 border border-white/15 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Search className="w-4 h-4 text-[#4ECDC4]" />
                  <span>Search</span>
                </button>
              </motion.div>

              {/* Accreditation & Campus Trust Bar */}
              <motion.div
                variants={itemVariants}
                className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] sm:text-xs text-slate-300"
              >
                <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                  <GraduationCap className="w-4 h-4 text-[#16A6A0]" />
                  <span>{activeHeroData.institutionName || "PPG Institute of Technology (PPGIT)"}</span>
                </span>
                <span className="hidden sm:inline text-white/30">•</span>
                <span>Approved by AICTE New Delhi</span>
                <span className="hidden sm:inline text-white/30">•</span>
                <span>Affiliated to Anna University, Chennai</span>
              </motion.div>
            </div>

            {/* RIGHT COLUMN: Executive Live Network & Statistics Card */}
            <motion.div
              variants={itemVariants}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl bg-white border border-slate-200/80 shadow-[0_24px_60px_-15px_rgba(13,22,41,0.45)] p-5 sm:p-6 text-[#202938]">
                {/* Active Campus Slide Header */}
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-[#16A6A0] animate-pulse shrink-0" />
                    <span className="text-xs font-bold text-[#14213D] truncate">
                      {activeSlide.title}
                    </span>
                    {activeSlide.accentBadge && (
                      <span className="hidden sm:inline-flex text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#3157A4]/10 text-[#3157A4] border border-[#3157A4]/20 shrink-0">
                        {activeSlide.accentBadge}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {slides.map((img, idx) => (
                      <button
                        key={img.id || idx}
                        type="button"
                        onClick={() => setCurrentSlideIndex(idx)}
                        className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                          idx === safeSlideIndex
                            ? "w-5 bg-[#16A6A0]"
                            : "w-2 bg-slate-300 hover:bg-slate-400"
                        }`}
                        aria-label={`Slide ${idx + 1}`}
                      />
                    ))}
                  </div>
                </div>

                {/* 2x2 Refined Statistics Grid */}
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {metricCards.slice(0, 4).map((card: HeroMetricCard, idx: number) => {
                    const isTeal = idx === 0 || idx === 3;
                    let displayValue = card.value;
                    if (idx === 0 && alumniCount > 12500) {
                      displayValue = `${alumniCount.toLocaleString()}+`;
                    } else if (idx === 2 && referralCount > 45) {
                      displayValue = `${referralCount.toLocaleString()}+`;
                    }

                    return (
                      <div
                        key={card.id || idx}
                        className="p-3.5 rounded-2xl bg-gradient-to-br from-[#F7F9FC] to-white border border-slate-200/80 hover:border-[#3157A4]/35 hover:shadow-sm transition-all"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center border shrink-0 ${
                              isTeal
                                ? "bg-[#16A6A0]/10 text-[#16A6A0] border-[#16A6A0]/20"
                                : "bg-[#3157A4]/10 text-[#3157A4] border-[#3157A4]/20"
                            }`}
                          >
                            {renderHeroIcon(card.icon, "w-4 h-4")}
                          </div>
                          <span
                            className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border truncate ${
                              isTeal
                                ? "text-[#16A6A0] bg-[#16A6A0]/10 border-[#16A6A0]/20"
                                : "text-[#3157A4] bg-[#3157A4]/10 border-[#3157A4]/20"
                            }`}
                          >
                            {card.badge}
                          </span>
                        </div>
                        <div className="mt-2.5">
                          <p className="text-lg sm:text-xl font-black text-[#14213D] tracking-tight leading-none">
                            <AnimatedStatCounter value={displayValue} />
                          </p>
                          <p className="text-[10.5px] font-semibold text-[#718096] mt-1 line-clamp-1">
                            {card.label}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Verified Alumni Leadership Strip */}
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex items-center -space-x-2.5 shrink-0">
                      {spotlightAlumni.slice(0, 5).map((alumnus: AlumniProfile) => {
                        const showImage = alumnus.avatarUrl && !failedAvatars[alumnus.id];
                        return (
                          <button
                            key={alumnus.id}
                            type="button"
                            onClick={() => onSelectAlumni?.(alumnus)}
                            title={`${alumnus.name} (${alumnus.collegeShort || "PPGIT"}) • View Scorecard`}
                            className="relative w-9 h-9 rounded-full border-2 border-white shadow-xs overflow-hidden cursor-pointer hover:scale-110 hover:z-20 hover:border-[#16A6A0] bg-[#F7F9FC] text-[#14213D] flex items-center justify-center font-bold text-[10px] transition-all shrink-0"
                          >
                            {showImage ? (
                              <Image
                                src={withBasePath(alumnus.avatarUrl!)}
                                alt={alumnus.name}
                                fill
                                sizes="36px"
                                unoptimized
                                className="object-cover"
                                onError={() =>
                                  setFailedAvatars((prev) => ({ ...prev, [alumnus.id]: true }))
                                }
                              />
                            ) : (
                              <span>{alumnus.fallbackInitials || alumnus.name.slice(0, 2).toUpperCase()}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#14213D] truncate">
                        {activeHeroData.leadershipTitle || "Verified Alumni Leadership"}
                      </p>
                      <p className="text-[10.5px] text-[#718096] truncate">
                        Tap a portrait to view scorecard
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onOpenSearch}
                    className="shrink-0 w-9 h-9 rounded-xl bg-[#F7F9FC] hover:bg-[#14213D] text-[#3157A4] hover:text-white border border-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Explore all alumni"
                    title="Explore All PPG Alumni"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

    </>
  );
};
