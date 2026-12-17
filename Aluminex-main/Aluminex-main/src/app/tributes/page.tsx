"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { TributesPageHero } from "@/components/tributes/TributesPageHero";
import { StaffTributeFeed } from "@/components/tributes/StaffTributeFeed";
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
  };

  return (
    <main className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#202938]">
      <Header
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenWriteTribute={() => setIsSubmitTributeOpen(true)}
        onOpenJoinModal={() => setIsJoinModalOpen(true)}
        onFilterCollege={(colId) => setSelectedCollege(colId)}
      />

      <TributesPageHero
        tributes={tributes}
        onOpenSubmitModal={() => setIsSubmitTributeOpen(true)}
      />

      {/* Tributes Feed */}
      <div className="flex-1">
        <StaffTributeFeed
          tributes={tributes}
          selectedCollege={selectedCollege}
          onOpenSubmitModal={() => setIsSubmitTributeOpen(true)}
          onTributeUpdated={handleTributeUpdated}
        />
      </div>

      <Footer />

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
