"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Award, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import { COLLEGES_DATA } from "@/data/mockData";
import { INSTITUTION_ALUMNI_PROFILES } from "@/data/institutionAlumni";
import { isAlumniFromCollege, normalizeCollegeId, getCollegeNameById } from "@/lib/collegeUtils";
import { getAllAlumniProfiles } from "@/lib/alumniStorage";
import { AlumniProfile } from "@/types/alumnex";
import { AlumniCard } from "@/components/showcase/AlumniCard";
import { CardSkeletonGrid } from "@/components/common/CardSkeleton";
import { fetchAlumniFromSupabase, subscribeToTableUpdates } from "@/services/supabaseSync";

interface TopAlumniShowcaseProps {
  selectedCollege: string;
  onSelectCollege: (collegeId: string) => void;
  onSelectAlumni: (alumni: AlumniProfile) => void;
}

const DOMAINS = [
  "All Domains",
  "DeepTech / AI",
  "Enterprise SaaS",
  "Core Engineering & Automotive",
  "FinTech",
  "Semiconductors",
  "Aerospace",
];

export const TopAlumniShowcase: React.FC<TopAlumniShowcaseProps> = ({
  selectedCollege,
  onSelectCollege,
  onSelectAlumni,
}) => {
  const [allProfiles, setAllProfiles] = useState<AlumniProfile[]>(INSTITUTION_ALUMNI_PROFILES);
  const [isLoaded, setIsLoaded] = useState(true);
  const [selectedDomain, setSelectedDomain] = useState<string>("All Domains");
  const [sortOrder, setSortOrder] = useState<"rank" | "stars" | "batch">("rank");
  const domainScrollRef = useRef<HTMLDivElement>(null);

  const handleScrollDomains = (direction: "left" | "right") => {
    if (!domainScrollRef.current) return;
    const scrollAmount = 200;
    domainScrollRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    // 1. Immediate hydration from cached store to avoid skeleton flash
    const cachedProfiles = getAllAlumniProfiles();
    if (cachedProfiles.length > 0) {
      setAllProfiles(cachedProfiles);
      setIsLoaded(true);
    }

    // 2. Fetch live data from Supabase deduplicated
    let isMounted = true;
    const loadLive = async () => {
      try {
        const liveProfiles = await fetchAlumniFromSupabase();
        if (!isMounted) return;
        setIsLoaded(true);
        if (liveProfiles && liveProfiles.length > 0) {
          setAllProfiles((prev) => {
            if (prev.length === liveProfiles.length && prev[0]?.id === liveProfiles[0]?.id) {
              return prev;
            }
            return liveProfiles;
          });
          try {
            localStorage.setItem("alumnex_ppgit_alumni_data", JSON.stringify(liveProfiles));
          } catch {}
        }
      } catch (e) {
        if (isMounted) setIsLoaded(true);
      }
    };

    loadLive();

    const handleUpdate = () => {
      if (!isMounted) return;
      setAllProfiles(getAllAlumniProfiles());
    };

    window.addEventListener("alumnex_directory_updated", handleUpdate);
    window.addEventListener("alumnex_data_sync", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      isMounted = false;
      window.removeEventListener("alumnex_directory_updated", handleUpdate);
      window.removeEventListener("alumnex_data_sync", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  const filteredAlumni = useMemo(() => {
    // Deduplicate profiles to guarantee zero duplicate alumni cards
    const seenIds = new Set<string>();
    const seenPersons = new Set<string>();
    const deduped: AlumniProfile[] = [];

    const sorted = [...allProfiles].sort((a, b) => (b.starRating || 0) - (a.starRating || 0));
    for (const p of sorted) {
      if (!p || seenIds.has(p.id)) continue;
      const key = p.company && p.currentRole
        ? `${p.company.trim().toLowerCase()}:${p.currentRole.trim().toLowerCase()}`
        : "";
      if (key && seenPersons.has(key)) continue;

      seenIds.add(p.id);
      if (key) seenPersons.add(key);
      deduped.push(p);
    }

    let list = deduped;

    if (selectedCollege !== "all") {
      list = list.filter((a) => isAlumniFromCollege(a, selectedCollege));
    }

    if (selectedDomain !== "All Domains") {
      list = list.filter((a) => {
        if (!a.domain) return false;
        return (
          a.domain === selectedDomain ||
          a.domain.toLowerCase().trim() === selectedDomain.toLowerCase().trim()
        );
      });
    }

    if (sortOrder === "rank") {
      list.sort((a, b) => {
        const aStar10 = (a.starRating || 0) >= 10.0;
        const bStar10 = (b.starRating || 0) >= 10.0;
        if (aStar10 !== bStar10) return aStar10 ? -1 : 1;
        return a.rank - b.rank;
      });
    } else if (sortOrder === "stars") {
      list.sort((a, b) => {
        const aStar10 = (a.starRating || 0) >= 10.0;
        const bStar10 = (b.starRating || 0) >= 10.0;
        if (aStar10 !== bStar10) return aStar10 ? -1 : 1;
        return (b.starRating || 0) - (a.starRating || 0);
      });
    } else if (sortOrder === "batch") {
      list.sort((a, b) => a.batchYear.localeCompare(b.batchYear));
    }

    return list;
  }, [allProfiles, selectedCollege, selectedDomain, sortOrder]);

// Preload top critical alumni images immediately to prevent delay on refresh
  useEffect(() => {
    if (typeof window === "undefined") return;
    const topProfiles = filteredAlumni.slice(0, 4);
    topProfiles.forEach((p) => {
      if (p?.avatarUrl && !p.avatarUrl.startsWith("data:")) {
        const img = new window.Image();
        img.src = p.avatarUrl;
      }
    });
  }, [filteredAlumni]);

  const activeCollegeObj = COLLEGES_DATA.find((c) => normalizeCollegeId(c.id) === normalizeCollegeId(selectedCollege));

  return (
    <section id="showcase" className="scroll-mt-20 sm:scroll-mt-24 py-14 sm:py-20 bg-slate-50/50 dark:bg-slate-950 text-slate-900 dark:text-gray-100 border-t border-slate-200 dark:border-slate-800 transition-colors relative overflow-x-clip">
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800"
        >
          <div>
            
            
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#111111] dark:text-gray-100 tracking-tight">
              Top Ranked PPG Alumni Showcase
            </h2>

            <p className="mt-1 text-xs sm:text-sm text-stone-600 dark:text-stone-400 max-w-2xl leading-relaxed">
              Evaluating global graduates across leadership, research innovation, and alma mater contribution on a verified 100-point college management council scorecard.
            </p>
          </div>

          {/* Quick Summary Pill */}
          <div className="flex items-center gap-4 bg-white p-3.5 rounded-2xl border border-slate-200">
            <div className="flex -space-x-2">
              {filteredAlumni.slice(0, 4).map((a: AlumniProfile) => (
                <div
                  key={a.id}
                  className="w-9 h-9 rounded-full bg-[#892C30] text-white font-bold font-sans text-xs flex items-center justify-center border-2 border-white"
                >
                  {a.fallbackInitials || a.name.slice(0, 2).toUpperCase()}
                </div>
              ))}
            </div>
            <div>
              <p className="text-xs font-bold font-sans text-slate-900">
                Showing {filteredAlumni.length} of {allProfiles.length} Ranked Alumni
              </p>
              <p className="text-[11px] text-[#6E1E22] font-medium font-sans">
                {activeCollegeObj ? activeCollegeObj.name : "All Institutions"}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Filter Controls Bar */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-30px" }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          
          {/* Domain Category Filter Pills with shared layoutId */}
          <div
            ref={domainScrollRef}
            className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none touch-scroll scroll-smooth"
          >
            {DOMAINS.map((domain) => {
              const isSelected = selectedDomain === domain;
              return (
                <button
                  key={domain}
                  onClick={() => setSelectedDomain(domain)}
                  className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold font-sans whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                    isSelected ? "text-white font-bold" : "text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200"
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="activeDomainTab"
                      className="absolute inset-0 bg-[#892C30] rounded-xl z-0"
                      transition={{ type: "spring", stiffness: 450, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">{domain}</span>
                </button>
              );
            })}
          </div>

          {/* Left/Right Navigation Arrow Buttons below the horizontally scrollable domain section (Mobile Only: hidden on md+) */}
          <div className="flex md:hidden items-center justify-between -mt-1 pt-0.5 pb-1">
            <span className="text-[11px] font-medium text-slate-500 font-sans flex items-center gap-1">
              <span>Scroll domains</span>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleScrollDomains("left")}
                className="flex items-center justify-center w-8 h-8 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-[#0F172A] hover:border-emerald-400 active:scale-90 transition-all cursor-pointer"
                aria-label="Scroll domain categories left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleScrollDomains("right")}
                className="flex items-center justify-center w-8 h-8 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-[#0F172A] hover:border-emerald-400 active:scale-90 transition-all cursor-pointer"
                aria-label="Scroll domain categories right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Sorting Dropdown */}
          <div className="hidden sm:flex items-center gap-2 shrink-0 self-end md:self-auto">
            <span className="text-xs text-slate-500 font-medium font-sans">Sort by:</span>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as any)}
              className="text-base sm:text-xs font-semibold font-sans text-slate-800 bg-white border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
            >
              <option value="rank">Management Rank (#1 - #10)</option>
              <option value="stars">Highest Star Rating (0 - 10 ★)</option>
              <option value="batch">Graduation Batch Year</option>
            </select>
          </div>
        </motion.div>

        {/* Stable Alumni Showcase Grid */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {!isLoaded && filteredAlumni.length === 0 ? (
            <div key="skeleton" className="col-span-full">
              <CardSkeletonGrid />
            </div>
          ) : filteredAlumni.length > 0 ? (
            filteredAlumni.map((alum, index) => (
              <AlumniCard
                key={alum.id}
                alumni={alum}
                priority={index < 4}
                onSelect={onSelectAlumni}
              />
            ))
          ) : (
            <div className="col-span-full py-16 text-center bg-white rounded-3xl border border-dashed border-slate-300">
              <Award className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">No alumni match current filter criteria</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Try switching the institution or domain pill to view other evaluated Coimbatore graduates.
              </p>
              <button
                onClick={() => {
                  onSelectCollege("all");
                  setSelectedDomain("All Domains");
                }}
                className="mt-4 px-4 py-2 rounded-xl text-xs font-bold bg-[#892C30] hover:bg-[#892C30] text-white cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>

        {/* Verified Council Evaluation Criteria Card */}
        <motion.div
          whileInView={{ opacity: 1, y: 0 }}
          initial={{ opacity: 0, y: 20 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-14 p-8 rounded-3xl bg-gradient-to-r from-[#0F172A] via-[#0F172A] to-[#0F172A] text-white shadow-emerald-950/20 border border-emerald-700/30"
        >
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-900/60 border border-emerald-500/40 text-emerald-200 text-xs font-bold font-sans mb-2">
                <Sparkles className="w-3.5 h-3.5 text-[#FBBF24]" />
                100-Point Institutional Evaluation Standard
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                How PPG Group Institutions Evaluate Alumnex Rankings
              </h3>
              <p className="text-xs sm:text-sm text-emerald-100/90 mt-2 leading-relaxed">
                Rankings are validated by autonomous joint committees comprising College Principals, Heads of Departments, and Industry Advisory Boards across PPG Group of Institutions.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full lg:w-auto">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-black/20 backdrop-blur-md rounded-2xl p-4 border border-white/15 text-center"
              >
                <div className="text-xl font-bold font-sans text-[#FBBF24]">30 Pts</div>
                <div className="text-[10px] text-emerald-200/90 font-medium mt-0.5">Leadership & Tech Innovation</div>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-black/20 backdrop-blur-md rounded-2xl p-4 border border-white/15 text-center"
              >
                <div className="text-xl font-bold font-sans text-[#FBBF24]">25 Pts</div>
                <div className="text-[10px] text-emerald-200/90 font-medium mt-0.5">Alumni Mentorship & Hiring</div>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-black/20 backdrop-blur-md rounded-2xl p-4 border border-white/15 text-center"
              >
                <div className="text-xl font-bold font-sans text-[#FBBF24]">25 Pts</div>
                <div className="text-[10px] text-emerald-200/90 font-medium mt-0.5">Global Industry Impact</div>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-black/20 backdrop-blur-md rounded-2xl p-4 border border-white/15 text-center"
              >
                <div className="text-xl font-bold font-sans text-[#FBBF24]">20 Pts</div>
                <div className="text-[10px] text-emerald-200/90 font-medium mt-0.5">Alma Mater Endowments</div>
              </motion.div>
            </div>
          </div>
        </motion.div>

      </div>
    </section>
  );
};
