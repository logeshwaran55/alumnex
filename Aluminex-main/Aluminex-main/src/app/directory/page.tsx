"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AlumniDetailModal } from "@/components/modals/AlumniDetailModal";
import { GlobalSearchModal } from "@/components/modals/GlobalSearchModal";
import { CategoryContentBar } from "@/components/common/CategoryContentBar";
import { JoinAlumnexModal } from "@/components/modals/JoinAlumnexModal";
import { SubmitTributeModal } from "@/components/modals/SubmitTributeModal";
import { AlumniCard } from "@/components/showcase/AlumniCard";
import { AlumniHeroSpotlight } from "@/components/showcase/AlumniHeroSpotlight";
import { getAllAlumniProfiles, mergeMissingCustomAlumniProfiles } from "@/lib/alumniStorage";
import { getStoredDirectoryDomains } from "@/lib/adminDataStore";
import { COLLEGES_DATA } from "@/data/mockData";
import { isAlumniFromCollege, isAlumniFromCategory, normalizeCollegeId, getCollegeNameById } from "@/lib/collegeUtils";
import { AlumniProfile } from "@/types/alumnex";
import { fetchAlumniFromSupabase, subscribeToTableUpdates } from "@/services/supabaseSync";
import { Search, ShieldCheck, Users, Sparkles, UserPlus, GraduationCap, ChevronLeft, ChevronRight } from "lucide-react";

const DOMAINS = [
  "All Domains",
  "DeepTech / AI",
  "Enterprise SaaS",
  "Core Engineering & Automotive",
  "FinTech",
  "Semiconductors",
  "Aerospace",
];

const PAGE_SIZE = 12;

export default function DirectoryPage() {
  const [allProfiles, setAllProfiles] = useState<AlumniProfile[]>([]);
  const [availableDomains, setAvailableDomains] = useState<string[]>(DOMAINS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCollege, setSelectedCollege] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedDomain, setSelectedDomain] = useState<string>("All Domains");
  const [sortOrder, setSortOrder] = useState<"rank" | "stars" | "batch">("rank");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedAlumniForModal, setSelectedAlumniForModal] = useState<AlumniProfile | null>(null);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isSubmitTributeOpen, setIsSubmitTributeOpen] = useState(false);

  // Sync selected college from URL search params if present
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const col = params.get("college");
      if (col) {
        setSelectedCollege(col);
      }
      const cat = params.get("category");
      if (cat) {
        setSelectedCategory(cat.toLowerCase());
      }
    }
  }, []);

  // Load verified profiles from local storage and sync live from Supabase database
  useEffect(() => {
    // 1. Initial hydration from local cache
    const cached = getAllAlumniProfiles();
    if (cached.length > 0) {
      setAllProfiles(mergeMissingCustomAlumniProfiles(cached));
    }
    setAvailableDomains(getStoredDirectoryDomains());

    // 2. Fetch live records from Supabase database
    const loadFromDatabase = async () => {
      try {
        const live = await fetchAlumniFromSupabase();
        if (live && live.length > 0) {
          const merged = mergeMissingCustomAlumniProfiles(live);
          setAllProfiles(merged);
          try {
            localStorage.setItem("alumnex_ppgit_alumni_data", JSON.stringify(merged));
          } catch {}
        }
      } catch (err) {
        console.warn("Directory Supabase live fetch error:", err);
      }
    };

    loadFromDatabase();

    // 3. Real-time subscription to alumni_profiles table
    const unsubscribeRealtime = subscribeToTableUpdates("alumni_profiles", () => {
      loadFromDatabase();
    });

    const handleUpdate = () => {
      const refreshed = getAllAlumniProfiles();
      if (refreshed.length > 0) {
        setAllProfiles(refreshed);
      }
      setAvailableDomains(getStoredDirectoryDomains());
    };

    window.addEventListener("alumnex_directory_updated", handleUpdate);
    window.addEventListener("alumnex_data_sync", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      unsubscribeRealtime();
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

    if (selectedCategory !== "all") {
      list = list.filter((a) => isAlumniFromCategory(a, selectedCategory));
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

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (a) =>
          (a.name && a.name.toLowerCase().includes(q)) ||
          (a.company && a.company.toLowerCase().includes(q)) ||
          (a.currentRole && a.currentRole.toLowerCase().includes(q)) ||
          (a.degree && a.degree.toLowerCase().includes(q)) ||
          (a.batchYear && String(a.batchYear).toLowerCase().includes(q)) ||
          (a.domain && a.domain.toLowerCase().includes(q)) ||
          (a.location && a.location.toLowerCase().includes(q))
      );
    }

    if (sortOrder === "rank") {
      list.sort((a, b) => a.rank - b.rank);
    } else if (sortOrder === "stars") {
      list.sort((a, b) => (b.starRating || 0) - (a.starRating || 0));
    } else if (sortOrder === "batch") {
      list.sort((a, b) => a.batchYear.localeCompare(b.batchYear));
    }

    return list;
  }, [allProfiles, selectedCollege, selectedCategory, selectedDomain, searchQuery, sortOrder]);

  // Reset to page 1 whenever filters or search query change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCollege, selectedCategory, selectedDomain, searchQuery, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredAlumni.length / PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedAlumni = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * PAGE_SIZE;
    return filteredAlumni.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredAlumni, safeCurrentPage]);

  return (
    <main className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#202938]">
      <Header
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenWriteTribute={() => setIsSubmitTributeOpen(true)}
        onOpenJoinModal={() => setIsJoinModalOpen(true)}
        onFilterCollege={(colId) => setSelectedCollege(colId)}
      />

      {/* Featured Alumni Hero Spotlight (Modeled on Reference Design) */}
      <AlumniHeroSpotlight
        alumniList={filteredAlumni}
        onSelectAlumni={(alumni) => setSelectedAlumniForModal(alumni)}
        selectedCollegeName={
          selectedCollege !== "all"
            ? COLLEGES_DATA.find((c) => c.id === selectedCollege)?.name
            : undefined
        }
      />

      {/* Directory Search & Filter Section */}
      <section className="pt-8 pb-6 bg-[#F7F9FC] border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <CategoryContentBar category="alumni" showAdd={false} className="mb-4" />

          {/* Search & Filter Bar */}
          <div className="mt-6 max-w-3xl mx-auto flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search alumni by name, company (NVIDIA, Google, Zoho), or role..."
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white border border-slate-200 focus:outline-none focus:border-[#14213D] focus:ring-2 focus:ring-[#14213D]/20 text-sm shadow-xs"
              />
            </div>

            <div className="flex flex-wrap sm:flex-nowrap gap-2">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="min-w-0 flex-1 sm:flex-none px-4 py-3 rounded-2xl bg-white border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#14213D] shadow-xs cursor-pointer"
                title="Filter by Institution Category"
              >
                <option value="all">All Types</option>
                <option value="Institute">Institutes</option>
                <option value="College">Colleges</option>
              </select>

              <select
                value={selectedDomain}
                onChange={(e) => setSelectedDomain(e.target.value)}
                className="min-w-0 flex-1 sm:flex-none px-4 py-3 rounded-2xl bg-white border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#14213D] shadow-xs cursor-pointer"
              >
                {availableDomains.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as any)}
                className="min-w-0 flex-1 sm:flex-none px-4 py-3 rounded-2xl bg-white border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#14213D] shadow-xs cursor-pointer"
              >
                <option value="rank">Sort: Rank</option>
                <option value="stars">Sort: Star Rating</option>
                <option value="batch">Sort: Batch</option>
              </select>
            </div>
          </div>

          {/* Institutional Badge */}
          <div className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white border border-[#CBD5E1] shadow-2xs">
            <GraduationCap className="w-4 h-4 text-[#14213D]" />
            <span className="text-xs font-bold text-[#202938]">
              {selectedCollege !== "all"
                ? `${COLLEGES_DATA.find((c) => c.id === selectedCollege)?.name || selectedCollege} • Official Alumni Roster`
                : "PPG Group of Institutions • Official Alumni Roster"}
            </span>
            {selectedCollege !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedCollege("all")}
                className="ml-2 text-[11px] font-bold text-[#14213D] hover:underline cursor-pointer"
              >
                (View All)
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Grid of Alumni */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-1 w-full">
        <div className="flex items-center justify-between mb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 font-tech">
            Showing {filteredAlumni.length} Verified Alumni Profiles
          </p>
          <span className="text-xs text-[#14213D] font-semibold flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#14213D]" /> All Profiles Evaluated by PPG Council
          </span>
        </div>

        {filteredAlumni.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No Alumni Found</h3>
            <p className="text-xs text-slate-500 mt-1">Try resetting your search query or college filters.</p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCollege("all");
                setSelectedCategory("all");
                setSelectedDomain("All Domains");
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-emerald-50 text-[#14213D] text-xs font-bold border border-[#CBD5E1]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {paginatedAlumni.map((alumnus, index) => (
                <AlumniCard
                  key={alumnus.id}
                  alumni={alumnus}
                  priority={index < 4}
                  onSelect={(alumni) => setSelectedAlumniForModal(alumni)}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <nav
                aria-label="Alumni directory pagination"
                className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-200"
              >
                <p className="text-xs font-medium text-slate-500 order-2 sm:order-1">
                  Showing{" "}
                  <span className="font-bold text-slate-700">
                    {(safeCurrentPage - 1) * PAGE_SIZE + 1}
                  </span>{" "}
                  to{" "}
                  <span className="font-bold text-slate-700">
                    {Math.min(safeCurrentPage * PAGE_SIZE, filteredAlumni.length)}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-slate-700">
                    {filteredAlumni.length}
                  </span>{" "}
                  alumni
                </p>

                <div className="flex items-center gap-1.5 order-1 sm:order-2">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={safeCurrentPage === 1}
                    aria-label="Previous page"
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>

                  <div className="flex items-center gap-1 px-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setCurrentPage(pageNum)}
                        aria-current={safeCurrentPage === pageNum ? "page" : undefined}
                        aria-label={`Page ${pageNum}`}
                        className={`min-w-[34px] h-[34px] px-2 rounded-xl text-xs font-bold transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                          safeCurrentPage === pageNum
                            ? "bg-[#202938] text-white shadow-xs"
                            : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={safeCurrentPage === totalPages}
                    aria-label="Next page"
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </nav>
            )}
          </>
        )}
      </section>

      <Footer />

      {/* Modals */}
      <AlumniDetailModal
        alumni={selectedAlumniForModal}
        onClose={() => setSelectedAlumniForModal(null)}
      />

      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectAlumni={(alumni) => setSelectedAlumniForModal(alumni)}
        onSelectCollege={(colId) => setSelectedCollege(colId)}
      />

      <JoinAlumnexModal
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
      />

      <SubmitTributeModal
        isOpen={isSubmitTributeOpen}
        onClose={() => setIsSubmitTributeOpen(false)}
        onTributeAdded={() => { }}
      />
    </main>
  );
}
