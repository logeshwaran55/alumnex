"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { SectionHeader } from "@/components/common/SectionHeader";
import { motion } from "framer-motion";
import {
  Sparkles,
  ArrowRight
} from "lucide-react";
import { StaffTributePost } from "@/types/alumnex";
import { STAFF_TRIBUTES } from "@/data/mockData";
import { getStoredTributes, saveStoredTributes, DATA_SYNC_EVENT } from "@/lib/adminDataStore";
import { fetchTributesFromSupabase } from "@/services/supabaseSync";
import { CardFolderTribute } from "@/components/tributes/CardFolderTribute";
import { TributeDetailModal } from "@/components/modals/TributeDetailModal";
import { TributesHeroSection } from "@/components/tributes/TributesHeroSection";
import { FacultySpotlightCard } from "@/types/alumnex";

interface HomeTributesSectionProps {
  showHero?: boolean;
}

export const HomeTributesSection: React.FC<HomeTributesSectionProps> = ({ showHero = false }) => {
  const [tributes, setTributes] = useState<StaffTributePost[]>(() =>
    STAFF_TRIBUTES.filter((t) => !t.approvalStatus || t.approvalStatus === "approved").slice(0, 3)
  );
  const [selectedTribute, setSelectedTribute] = useState<StaffTributePost | null>(null);

  useEffect(() => {
    // 1. Initial cached tributes
    const cached = getStoredTributes().filter(
      (t) => !t.approvalStatus || t.approvalStatus === "approved"
    );
    if (cached.length > 0) {
      setTributes(cached.slice(0, 3));
    }

    // 2. Fetch live tributes from database
    const loadTributes = async () => {
      try {
        const live = await fetchTributesFromSupabase(undefined, "approved");
        if (live && live.length > 0) {
          setTributes(live.slice(0, 3));
        }
      } catch (err) {
        console.warn("HomeTributesSection fetch error:", err);
      }
    };

    loadTributes();

    const handleSync = () => {
      const list = getStoredTributes().filter(
        (t) => !t.approvalStatus || t.approvalStatus === "approved"
      );
      if (list.length > 0) {
        setTributes(list.slice(0, 3));
      }
    };

    window.addEventListener(DATA_SYNC_EVENT, handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener(DATA_SYNC_EVENT, handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  const handleTributeUpdated = (updated: StaffTributePost) => {
    setSelectedTribute(updated);
    setTributes((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    const all = getStoredTributes();
    const next = all.map((t) => (t.id === updated.id ? updated : t));
    saveStoredTributes(next);
  };

  return (
    <>
      {/* Dynamic Faculty Spotlight Hero (Optional — shown on /tributes, hidden on streamlined Home) */}
      {showHero && (
        <TributesHeroSection
          onSelectTribute={(item) => {
            const match = tributes.find((x) => x.id === item.id);
            if (match) {
              setSelectedTribute(match);
            } else {
              setSelectedTribute({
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
                celebrationCount: item.celebrationCount,
                throwbackPhotoUrl: "photoUrl" in item ? item.photoUrl : (item as any).throwbackPhotoUrl,
                date: "Featured Spotlight",
              });
            }
          }}
        />
      )}

      <section className="py-14 sm:py-20 bg-[#F7F9FC] border-t border-slate-200 transition-colors relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header */}
        <SectionHeader
          label="Campus Chronicles"
          title="Faculty Tributes"
          summary="Memories, gratitude letters, and enduring lessons written by PPG graduates honoring the dedicated professors who shaped their technical careers."
          linkLabel="All Tributes"
          linkHref="/tributes"
        />

        {/* 3 Featured Card Folder Tributes (Zero Overlap, Authentic Framer Folder Interaction) */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {tributes.map((trib, idx) => (
            <CardFolderTribute
              key={trib.id || idx}
              tribute={trib}
              index={idx}
              onSelect={(t) => setSelectedTribute(t)}
              onTributeUpdated={handleTributeUpdated}
            />
          ))}
        </div>

        {/* Bottom Banner with "For More Details" CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="mt-8 w-full min-w-0 max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 hover:shadow-sm transition-shadow shadow-xs"
        >
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 min-w-0">
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-[#3157A4]/10 border border-[#3157A4]/20 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-[#3157A4]" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <h4 className="text-sm sm:text-base font-bold text-[#14213D] leading-tight truncate">
                    Honor a Professor Who Inspired Your Journey
                  </h4>
                  <span className="shrink-0 rounded-full bg-[#16A6A0]/10 px-2 py-0.5 text-[10px] font-bold text-[#16A6A0] border border-[#16A6A0]/20">
                    Verified
                  </span>
                </div>
                <p className="text-xs text-[#718096] truncate">
                  Pen your heartfelt gratitude letter or submit an archival campus memory for institutional publication.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto">
              <Link
                href="/tributes"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#14213D] hover:bg-[#3157A4] active:scale-95 text-white text-xs font-bold transition-all shadow-xs"
              >
                <span>Write a Tribute</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Complete Tribute Story Reader Modal */}
        <TributeDetailModal
          tribute={selectedTribute}
          isOpen={Boolean(selectedTribute)}
          onClose={() => setSelectedTribute(null)}
          onTributeUpdated={handleTributeUpdated}
        />
      </div>
    </section>
    </>
  );
};
