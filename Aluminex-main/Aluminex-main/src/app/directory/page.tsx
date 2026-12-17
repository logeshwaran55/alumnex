"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AlumniDetailModal } from "@/components/modals/AlumniDetailModal";
import { GlobalSearchModal } from "@/components/modals/GlobalSearchModal";
import { JoinAlumnexModal } from "@/components/modals/JoinAlumnexModal";
import { SubmitTributeModal } from "@/components/modals/SubmitTributeModal";
import { AlumniCard } from "@/components/showcase/AlumniCard";
import { AlumniHeroSpotlight } from "@/components/showcase/AlumniHeroSpotlight";
import { HallOfFame } from "@/components/showcase/HallOfFame";
import { getAllAlumniProfiles, mergeMissingCustomAlumniProfiles } from "@/lib/alumniStorage";
import { getStoredDirectoryDomains } from "@/lib/adminDataStore";
import { COLLEGES_DATA } from "@/data/mockData";
import { isAlumniFromCollege, isAlumniFromCategory } from "@/lib/collegeUtils";
import { AlumniProfile } from "@/types/alumnex";
import { compareAlumniPriority, computeAlumniRanks } from "@/lib/algorithms/rankingAlgorithm";
import { getAlumniRatingSummary } from "@/lib/algorithms/scorecardAlgorithm";
import { fetchAlumniFromSupabase, subscribeToTableUpdates } from "@/services/supabaseSync";
import { Search, Users, ChevronLeft, ChevronRight } from "lucide-react";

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
  const [batchQuery, setBatchQuery] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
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

    let list = computeAlumniRanks(deduped);

    if (selectedCollege !== "all") {
      list = list.filter((a) => isAlumniFromCollege(a, selectedCollege));
    }

    if (selectedCategory !== "all") {
      list = list.filter((a) => isAlumniFromCategory(a, selectedCategory));
    }

    if (selectedDomain !== "All Domains") {
      const domainQuery = selectedDomain.trim().toLowerCase();
      list = list.filter((a) => {
        if (!a.domain) return false;
        return a.domain.toLowerCase().includes(domainQuery);
      });
    }

    if (batchQuery.trim()) {
      const batch = batchQuery.trim().toLowerCase();
      list = list.filter((a) => String(a.batchYear || "").toLowerCase().includes(batch));
    }

    if (locationQuery.trim()) {
      const location = locationQuery.trim().toLowerCase();
      list = list.filter((a) => String(a.location || "").toLowerCase().includes(location));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (a) =>
          (a.name && a.name.toLowerCase().includes(q)) ||
          (a.company && a.company.toLowerCase().includes(q))
      );
    }

    if (sortOrder === "rank") {
      list.sort((a, b) => {
        const aHomepageStar = getAlumniRatingSummary(a.starRating, a.participatedEvents).effectiveRating >= 10;
        const bHomepageStar = getAlumniRatingSummary(b.starRating, b.participatedEvents).effectiveRating >= 10;
        if (aHomepageStar !== bHomepageStar) return aHomepageStar ? -1 : 1;
        return a.rank - b.rank;
      });
    } else if (sortOrder === "stars") {
      list.sort(compareAlumniPriority);
    } else if (sortOrder === "batch") {
      list.sort((a, b) => a.batchYear.localeCompare(b.batchYear));
    }

    return list;
  }, [allProfiles, selectedCollege, selectedCategory, selectedDomain, searchQuery, batchQuery, locationQuery, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredAlumni.length / PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedAlumni = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * PAGE_SIZE;
    return filteredAlumni.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredAlumni, safeCurrentPage]);
  const hallOfFameHonourees = useMemo(
    () => computeAlumniRanks(allProfiles)
      .filter((alumni) => getAlumniRatingSummary(alumni.starRating, alumni.participatedEvents).effectiveRating >= 10),
    [allProfiles]
  );
  const homepageStarCount = filteredAlumni.filter(
    (alumni) => getAlumniRatingSummary(alumni.starRating, alumni.participatedEvents).effectiveRating >= 10
  ).length;

  return (
    <main className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#202938]">
      <Header
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenWriteTribute={() => setIsSubmitTributeOpen(true)}
        onOpenJoinModal={() => setIsJoinModalOpen(true)}
        onFilterCollege={(colId) => {
          setSelectedCollege(colId);
          setCurrentPage(1);
        }}
      />

      <AlumniHeroSpotlight
        alumniList={allProfiles}
        onSelectAlumni={setSelectedAlumniForModal}
        selectedCollegeName={
          selectedCollege === "all"
            ? undefined
            : COLLEGES_DATA.find((college) => college.id === selectedCollege)?.name
        }
      />

      <section className="border-b border-[#DDE2EA] bg-[#F5F6F8]">
        <div className="mx-auto max-w-[1152px] px-4 py-9 sm:px-6 sm:py-12">
          <div className="mb-6">
            <h1 className="text-3xl font-bold tracking-tight text-[#14213D] sm:text-4xl">
              Alumni Directory
            </h1>
            <p className="mt-2 text-sm text-[#4A5568] sm:text-base">
              Find graduates by domain, batch and city.
            </p>
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              setCurrentPage(1);
            }}
            className="rounded-xl border border-[#DDE2EA] bg-white p-4 shadow-sm sm:p-5"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1.25fr_1.1fr_0.8fr_1fr_auto] lg:items-end">
              <label className="block text-sm font-medium text-[#14213D]">
                Name or company
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Name or company"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#14213D] outline-none transition focus:border-[#14213D] focus:ring-2 focus:ring-[#14213D]/15"
                />
              </label>

              <label className="block text-sm font-medium text-[#14213D]">
                Domain
                <input
                  type="search"
                  list="alumni-directory-domains"
                  value={selectedDomain === "All Domains" ? "" : selectedDomain}
                  onChange={(event) => {
                    setSelectedDomain(event.target.value || "All Domains");
                    setCurrentPage(1);
                  }}
                  placeholder="Any domain"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#14213D] outline-none transition focus:border-[#14213D] focus:ring-2 focus:ring-[#14213D]/15"
                />
                <datalist id="alumni-directory-domains">
                  {availableDomains.filter((domain) => domain !== "All Domains").map((domain) => (
                    <option key={domain} value={domain} />
                  ))}
                </datalist>
              </label>

              <label className="block text-sm font-medium text-[#14213D]">
                Batch
                <input
                  type="search"
                  value={batchQuery}
                  onChange={(event) => {
                    setBatchQuery(event.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="e.g. 2014"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#14213D] outline-none transition focus:border-[#14213D] focus:ring-2 focus:ring-[#14213D]/15"
                />
              </label>

              <label className="block text-sm font-medium text-[#14213D]">
                Location
                <input
                  type="search"
                  value={locationQuery}
                  onChange={(event) => {
                    setLocationQuery(event.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="City or country"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#14213D] outline-none transition focus:border-[#14213D] focus:ring-2 focus:ring-[#14213D]/15"
                />
              </label>

              <button
                type="submit"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#FCA311] px-5 text-sm font-bold text-[#14213D] transition-colors hover:bg-[#e5920e]"
              >
                <Search className="h-4 w-4" />
                Search
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#E8EBF0] pt-4">
              <label className="text-xs font-semibold text-[#4A5568]">
                Institution type
                <select
                  value={selectedCategory}
                  onChange={(event) => {
                    setSelectedCategory(event.target.value);
                    setCurrentPage(1);
                  }}
                  className="ml-2 h-9 rounded-lg border border-[#DDE2EA] bg-white px-2.5 text-xs text-[#14213D]"
                >
                  <option value="all">All types</option>
                  <option value="Institute">Institutes</option>
                  <option value="College">Colleges</option>
                </select>
              </label>

              <label className="text-xs font-semibold text-[#4A5568]">
                Sort
                <select
                  value={sortOrder}
                  onChange={(event) => {
                    setSortOrder(event.target.value as "rank" | "stars" | "batch");
                    setCurrentPage(1);
                  }}
                  className="ml-2 h-9 rounded-lg border border-[#DDE2EA] bg-white px-2.5 text-xs text-[#14213D]"
                >
                  <option value="rank">Management Rank (#1 - #10)</option>
                  <option value="stars">Highest Star Rating (0 - 10 ★)</option>
                  <option value="batch">Graduation Batch Year</option>
                </select>
              </label>

              <span className="ml-auto text-xs text-[#4A5568]">
                {selectedCollege !== "all"
                  ? `${COLLEGES_DATA.find((college) => college.id === selectedCollege)?.name || selectedCollege} roster`
                  : "PPG Group of Institutions"}
              </span>
            </div>
          </form>
        </div>
      </section>

      <div className="pt-8">
        <HallOfFame honourees={hallOfFameHonourees} />
      </div>

      {/* Grid of Alumni */}
      <section className="mx-auto w-full max-w-[1152px] flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-5 flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-[#4A5568]">
            {filteredAlumni.length} ranked alumni {filteredAlumni.length === 1 ? "profile" : "profiles"}
          </p>
          <p className="text-xs font-medium text-amber-800">
            {homepageStarCount} Homepage {homepageStarCount === 1 ? "Star" : "Stars"}
          </p>
          {selectedCollege !== "all" && (
            <button
              type="button"
              onClick={() => {
                setSelectedCollege("all");
                setCurrentPage(1);
              }}
              className="text-sm font-semibold text-[#14213D] underline-offset-2 hover:underline"
            >
              View all institutions
            </button>
          )}
        </div>

        {filteredAlumni.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No Alumni Found</h3>
            <p className="text-xs text-slate-500 mt-1">Try resetting your search query or college filters.</p>
            <button
              onClick={() => {
                setSearchQuery("");
                setBatchQuery("");
                setLocationQuery("");
                setSelectedCollege("all");
                setSelectedCategory("all");
                setSelectedDomain("All Domains");
                setCurrentPage(1);
              }}
              className="mt-4 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-semibold text-[#14213D] hover:bg-[#F5F6F8]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {paginatedAlumni.map((alumnus, index) => (
                <AlumniCard
                  key={alumnus.id}
                  alumni={alumnus}
                  priority={index < 4}
                  variant="directory"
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
