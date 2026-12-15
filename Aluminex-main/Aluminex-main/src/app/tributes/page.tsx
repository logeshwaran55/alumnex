"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { TributesHeroSection } from "@/components/tributes/TributesHeroSection";
import { StaffTributeFeed } from "@/components/tributes/StaffTributeFeed";
import { TributeDetailModal } from "@/components/modals/TributeDetailModal";
import { SubmitTributeModal } from "@/components/modals/SubmitTributeModal";
import { GlobalSearchModal } from "@/components/modals/GlobalSearchModal";
import { JoinAlumnexModal } from "@/components/modals/JoinAlumnexModal";
import { StaffTributePost } from "@/types/alumnex";
import { STAFF_TRIBUTES } from "@/data/mockData";
import { getStoredTributes, saveStoredTributes, DATA_SYNC_EVENT } from "@/lib/adminDataStore";
import { fetchTributesFromSupabase, subscribeToTableUpdates } from "@/services/supabaseSync";

export default function TributesPage() {
  const [selectedCollege, setSelectedCollege] = useState<string>("all");
  const [tributes, setTributes] = useState<StaffTributePost[]>(() =>
    STAFF_TRIBUTES.filter((t) => !t.approvalStatus || t.approvalStatus === "approved")
  );
  const [isSubmitTributeOpen, setIsSubmitTributeOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [heroSelectedTribute, setHeroSelectedTribute] = useState<StaffTributePost | null>(null);

  useEffect(() => {
    const cached = getStoredTributes().filter(
      (t) => !t.approvalStatus || t.approvalStatus === "approved"
    );
    if (cached.length > 0) setTributes(cached);

    const loadLive = async () => {
      const live = await fetchTributesFromSupabase(selectedCollege, "approved");
      if (live && live.length > 0) {
        setTributes(live);
        saveStoredTributes(live);
      }
    };

    loadLive();

    const unsub = subscribeToTableUpdates("staff_tributes", () => loadLive());

    const handleSync = () => {
      const list = getStoredTributes().filter(
        (t) => !t.approvalStatus || t.approvalStatus === "approved"
      );
      setTributes(list);
    };

    window.addEventListener(DATA_SYNC_EVENT, handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      unsub();
      window.removeEventListener(DATA_SYNC_EVENT, handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, [selectedCollege]);

  const handleTributeAdded = () => {
    // Tribute is saved with pending status for admin review.
  };

  const handleTributeUpdated = (updated: StaffTributePost) => {
    const all = getStoredTributes();
    const next = all.map((t) => (t.id === updated.id ? updated : t));
    saveStoredTributes(next);
    setTributes((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    if (heroSelectedTribute && heroSelectedTribute.id === updated.id) {
      setHeroSelectedTribute(updated);
    }
  };

  return (
    <main className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#202938]">
      <Header
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenWriteTribute={() => setIsSubmitTributeOpen(true)}
        onOpenJoinModal={() => setIsJoinModalOpen(true)}
        onFilterCollege={(colId) => setSelectedCollege(colId)}
      />

      {/* Fresh Premium Editorial Split Layout Hero */}
      <TributesHeroSection
        tributes={tributes}
        onOpenSubmitModal={() => setIsSubmitTributeOpen(true)}
        onSelectTribute={(item) => {
          const match = tributes.find((x) => x.id === item.id);
          if (match) {
            setHeroSelectedTribute(match);
          } else {
            setHeroSelectedTribute({
              id: item.id,
              professorName: item.professorName,
              professorTitle: item.professorTitle,
              department: item.department,
              collegeId: "ppgit",
              collegeName: item.collegeName || "PPG Institute of Technology",
              authorName: item.authorName,
              authorBatch: item.authorBatch,
              authorDegree: "Alumnus",
              authorCompany: "PPG Alumni Network",
              authorInitials: ("authorInitials" in item && item.authorInitials) ? item.authorInitials : "AL",
              tags: ["FacultySpotlight", "PPGITMentor"],
              tributeStory: "quoteText" in item ? item.quoteText : (item as any).tributeStory,
              throwbackPhotoUrl: "photoUrl" in item ? item.photoUrl : (item as any).throwbackPhotoUrl,
              celebrationCount: item.celebrationCount,
              date: "Featured Spotlight",
            });
          }
        }}
        onTributeUpdated={handleTributeUpdated}
      />

      {/* Tributes Feed */}
      <div className="flex-1">
        <StaffTributeFeed
          tributes={tributes}
          selectedCollege={selectedCollege}
          onSelectCollege={(colId) => setSelectedCollege(colId)}
          onOpenSubmitModal={() => setIsSubmitTributeOpen(true)}
          onTributeUpdated={handleTributeUpdated}
        />
      </div>

      <Footer />

      {/* Hero Tribute Story Reader Modal */}
      <TributeDetailModal
        tribute={heroSelectedTribute}
        isOpen={Boolean(heroSelectedTribute)}
        onClose={() => setHeroSelectedTribute(null)}
        onTributeUpdated={handleTributeUpdated}
        onOpenWriteTribute={() => setIsSubmitTributeOpen(true)}
      />

      <SubmitTributeModal
        isOpen={isSubmitTributeOpen}
        onClose={() => setIsSubmitTributeOpen(false)}
        onTributeAdded={handleTributeAdded}
      />

      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectAlumni={() => {}}
        onSelectCollege={() => {}}
      />

      <JoinAlumnexModal
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
      />
    </main>
  );
}
