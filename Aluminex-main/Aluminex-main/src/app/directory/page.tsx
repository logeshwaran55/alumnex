"use client";

import React, { useState, useMemo, useEffect } from "react";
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
import { isAlumniFromCollege, isAlumniFromCategory } from "@/lib/collegeUtils";
import { AlumniProfile } from "@/types/alumnex";
import { fetchAlumniFromSupabase, subscribeToTableUpdates } from "@/services/supabaseSync";
import {
  Search,
  Users,
  Sparkles,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Briefcase,
  ArrowUpDown,
  SlidersHorizontal,
} from "lucide-react";

const PAGE_SIZE = 12;

function graduationYear(batchYear: string): string {
  return String(batchYear || "").match(/\b(?:19|20)\d{2}\b/)?.[0] || "";
}

export default function DirectoryPage() {
  const [allProfiles, setAllProfiles] = useState<AlumniProfile[]>([]);
  const [availableDomains, setAvailableDomains] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCollege, setSelectedCollege] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [selectedDomain, setSelectedDomain] = useState<string>("All Domains");
  const [sortOrder, setSortOrder] = useState<"newest" | "rank" | "stars" | "batch" | "name">("newest");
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

  const uniqueProfiles = useMemo(() => {
    const seenIds = new Set<string>();
    const seenIdentities = new Set<string>();
    const deduped: AlumniProfile[] = [];

    const sorted = [...allProfiles].sort((a, b) => (b.starRating || 0) - (a.starRating || 0));
    for (const p of sorted) {
      if (!p || seenIds.has(p.id)) continue;
      const year = graduationYear(p.batchYear) || p.batchYear.trim().toLowerCase();
      const name = p.name.trim().toLowerCase();
      const collegeId = p.collegeId.trim().toLowerCase();
      const identity = name && collegeId && year ? `${name}:${collegeId}:${year}` : "";
      if (identity && seenIdentities.has(identity)) continue;

      seenIds.add(p.id);
      if (identity) seenIdentities.add(identity);
      deduped.push(p);
    }
    return deduped;
  }, [allProfiles]);

  const yearOptions = useMemo(
    () => Array.from(new Set(uniqueProfiles.map((alumni) => graduationYear(alumni.batchYear)).filter(Boolean)))
      .sort((a, b) => Number(b) - Number(a)),
    [uniqueProfiles]
  );
  const domainOptions = useMemo(
    () => Array.from(new Set([
      ...availableDomains.filter((domain) => domain && domain !== "All Domains"),
      ...uniqueProfiles.map((alumni) => alumni.domain).filter(Boolean),
    ])).sort((a, b) => a.localeCompare(b)),
    [availableDomains, uniqueProfiles]
  );

  const filteredAlumni = useMemo(() => {
    let list = [...uniqueProfiles];

    if (selectedCollege !== "all") {
      list = list.filter((a) => isAlumniFromCollege(a, selectedCollege));
    }

    if (selectedCategory !== "all") {
      list = list.filter((a) => isAlumniFromCategory(a, selectedCategory));
    }

    if (selectedYear !== "all") {
      list = list.filter((alumni) => graduationYear(alumni.batchYear) === selectedYear);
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
      list.sort((a, b) => (Number(graduationYear(a.batchYear)) || Infinity) - (Number(graduationYear(b.batchYear)) || Infinity));
    } else if (sortOrder === "name") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      list.sort((a, b) => (Number(graduationYear(b.batchYear)) || 0) - (Number(graduationYear(a.batchYear)) || 0));
    }

    return list;
  }, [uniqueProfiles, selectedCollege, selectedCategory, selectedYear, selectedDomain, searchQuery, sortOrder]);

  // Reset to page 1 whenever filters or search query change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCollege, selectedCategory, selectedYear, selectedDomain, searchQuery, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredAlumni.length / PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedAlumni = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * PAGE_SIZE;
    return filteredAlumni.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredAlumni, safeCurrentPage]);

  return (
    <main className="flex min-h-screen flex-col bg-[#F4F7FF] text-[#172846]">
      <Header
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenWriteTribute={() => setIsSubmitTributeOpen(true)}
        onOpenJoinModal={() => setIsJoinModalOpen(true)}
        onFilterCollege={(colId) => setSelectedCollege(colId)}
      />

      <section className="relative isolate overflow-hidden border-b border-blue-100/80 bg-[#F2F5FF]">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-20 bg-[url('/images/ppg-tech-campus.jpg')] bg-cover bg-center opacity-[0.12]"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#F3F6FF]/95 via-white/90 to-[#F1F1FF]/85" />
        <div aria-hidden="true" className="absolute -left-24 top-5 -z-10 h-64 w-64 rounded-full border border-blue-200/40" />
        <div aria-hidden="true" className="absolute -right-24 bottom-[-8rem] -z-10 h-80 w-80 rounded-full border border-indigo-200/50" />

        <div className="mx-auto flex max-w-[1024px] flex-col gap-6 px-4 pb-7 pt-7 sm:px-6 sm:pb-8 sm:pt-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/90 px-3 py-1 text-[10px] font-semibold text-blue-800 shadow-sm">
              <GraduationCap className="h-3.5 w-3.5" />
              PPG Institute of Technology
            </div>
            <h1 className="mt-3 text-[32px] font-extrabold leading-[1.08] tracking-[-0.045em] text-[#14213D] sm:text-[42px] lg:text-[46px]">
              Our Global{" "}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 bg-clip-text text-transparent">
                Alumni Network
              </span>
            </h1>
            <p className="mt-2 max-w-xl text-[13px] leading-5 text-[#40516F] sm:text-sm">
              Connect, share and grow with PPGIT alumni across the world.
            </p>
            <div className="mt-4 h-[2px] w-11 rounded-full bg-gradient-to-r from-blue-500 to-purple-600" />
            <div className="mt-3">
              <CategoryContentBar category="alumni" showAdd={false} className="!justify-start" />
            </div>
          </div>

          <div className="flex w-fit items-center gap-3 self-start rounded-2xl border border-white/80 bg-white/80 px-5 py-3 shadow-[0_12px_30px_-18px_rgba(49,87,164,0.4)] backdrop-blur-md lg:self-center">
            <Users className="h-8 w-8 text-blue-600" />
            <div>
              <div className="text-[22px] font-extrabold leading-none tracking-tight text-[#14213D]">
                {uniqueProfiles.length.toLocaleString()}
              </div>
              <div className="mt-1 text-[10px] font-medium text-[#52627B]">Alumni in Directory</div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1024px] px-4 pt-5 sm:px-6 sm:pt-6">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-[minmax(240px,1.7fr)_minmax(140px,0.9fr)_minmax(150px,1fr)_minmax(150px,1fr)_auto]">
          <label className="relative flex h-10 min-w-0 items-center rounded-full border border-[#DCE5F5] bg-white/90 shadow-[0_5px_18px_-14px_rgba(20,33,61,0.5)] focus-within:border-blue-300 focus-within:ring-2 focus-within:ring-blue-100 sm:col-span-2 lg:col-span-1">
            <Search className="ml-4 h-4 w-4 shrink-0 text-[#40516F]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for alumni..."
              aria-label="Search alumni"
              className="h-full min-w-0 flex-1 bg-transparent px-3 text-xs text-[#14213D] outline-none placeholder:text-slate-400"
            />
          </label>

          <label className="relative flex h-10 min-w-0 items-center rounded-full border border-[#DCE5F5] bg-white/90 px-3 shadow-[0_5px_18px_-14px_rgba(20,33,61,0.5)]">
            <GraduationCap className="h-4 w-4 shrink-0 text-[#40516F]" />
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              aria-label="Filter by graduation year"
              className="h-full min-w-0 flex-1 appearance-none bg-transparent px-2 text-[11px] font-medium text-[#263957] outline-none"
            >
              <option value="all">Graduation Year</option>
              {yearOptions.map((year) => <option key={year} value={year}>{year}</option>)}
            </select>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#40516F]" />
          </label>

          <label className="relative flex h-10 min-w-0 items-center rounded-full border border-[#DCE5F5] bg-white/90 px-3 shadow-[0_5px_18px_-14px_rgba(20,33,61,0.5)]">
            <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#40516F]" />
            <select
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value)}
              aria-label="Filter by professional domain"
              className="h-full min-w-0 flex-1 appearance-none bg-transparent px-2 text-[11px] font-medium text-[#263957] outline-none"
            >
              <option value="All Domains">Domain</option>
              {domainOptions.map((domain) => <option key={domain} value={domain}>{domain}</option>)}
            </select>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#40516F]" />
          </label>

          <label className="relative flex h-10 min-w-0 items-center rounded-full border border-[#DCE5F5] bg-white/90 px-3 shadow-[0_5px_18px_-14px_rgba(20,33,61,0.5)]">
            <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-[#40516F]" />
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as typeof sortOrder)}
              aria-label="Sort alumni"
              className="h-full min-w-0 flex-1 appearance-none bg-transparent px-2 text-[11px] font-medium text-[#263957] outline-none"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="batch">Sort: Oldest First</option>
              <option value="rank">Sort: Rank</option>
              <option value="stars">Sort: Star Rating</option>
              <option value="name">Sort: Name A-Z</option>
            </select>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#40516F]" />
          </label>

          <details className="group relative sm:col-span-2 lg:col-span-1">
            <summary className="flex h-10 cursor-pointer list-none items-center justify-center gap-2 rounded-full border border-[#DCE5F5] bg-white/90 px-4 text-[11px] font-semibold text-[#263957] shadow-[0_5px_18px_-14px_rgba(20,33,61,0.5)] transition-colors hover:bg-blue-50 [&::-webkit-details-marker]:hidden">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              More filters
            </summary>
            <div className="absolute right-0 top-12 z-30 grid w-[min(90vw,280px)] gap-3 rounded-2xl border border-blue-100 bg-white p-4 shadow-xl">
              <label className="grid gap-1.5 text-[11px] font-semibold text-slate-600">
                Institution type
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-blue-400"
                >
                  <option value="all">All Types</option>
                  <option value="Institute">Institutes</option>
                  <option value="College">Colleges</option>
                </select>
              </label>
              <label className="grid gap-1.5 text-[11px] font-semibold text-slate-600">
                Institution
                <select
                  value={selectedCollege}
                  onChange={(e) => setSelectedCollege(e.target.value)}
                  className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-blue-400"
                >
                  <option value="all">All Institutions</option>
                  {COLLEGES_DATA.map((college) => <option key={college.id} value={college.id}>{college.name}</option>)}
                </select>
              </label>
            </div>
          </details>
        </div>

        {selectedCollege !== "all" && (
          <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-[10px] font-semibold text-blue-800">
            {COLLEGES_DATA.find((college) => college.id === selectedCollege)?.name || selectedCollege}
            <button type="button" onClick={() => setSelectedCollege("all")} className="font-bold hover:text-blue-950">
              Clear
            </button>
          </div>
        )}
      </section>

      {/* Grid of Alumni */}
      <section className="mx-auto w-full max-w-[1024px] flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-[11px] font-semibold tracking-wide text-[#52627B]">
            Showing <span className="font-bold text-[#14213D]">{filteredAlumni.length}</span> alumni profiles
          </p>
          <span className="flex items-center gap-1 text-[10px] font-semibold text-[#52627B]">
            <Sparkles className="h-3.5 w-3.5 text-blue-600" />
            Verified alumni network
          </span>
        </div>

        {filteredAlumni.length === 0 ? (
          <div className="rounded-3xl border border-blue-100 bg-white py-20 text-center shadow-sm">
            <Users className="mx-auto mb-3 h-12 w-12 text-slate-300" />
            <h3 className="text-base font-bold text-slate-800">No Alumni Found</h3>
            <p className="mt-1 text-xs text-slate-500">Try resetting your search query or filters.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCollege("all");
                setSelectedCategory("all");
                setSelectedYear("all");
                setSelectedDomain("All Domains");
              }}
              className="mt-4 rounded-xl border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-800 transition-colors hover:bg-blue-100"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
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
                className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-blue-100 pt-6 sm:flex-row"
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
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-all hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                        className={`h-[34px] min-w-[34px] rounded-xl px-2 text-xs font-bold transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          safeCurrentPage === pageNum
                            ? "bg-[#14213D] text-white shadow-sm"
                            : "border border-slate-200 bg-white text-slate-700 hover:bg-blue-50"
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
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-all hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-blue-500"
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

      <AlumniHeroSpotlight
        alumniList={filteredAlumni}
        onSelectAlumni={(alumni) => setSelectedAlumniForModal(alumni)}
        selectedCollegeName={
          selectedCollege !== "all"
            ? COLLEGES_DATA.find((college) => college.id === selectedCollege)?.name
            : undefined
        }
      />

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
