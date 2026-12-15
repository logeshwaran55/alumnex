"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { HeroSection } from "@/components/hero/HeroSection";
import { HomeDirectorySection } from "@/components/home/HomeDirectorySection";
import { HomeArticlesSection } from "@/components/home/HomeArticlesSection";
import { HomeNewsSection } from "@/components/home/HomeNewsSection";
import { HomeEventsSection } from "@/components/home/HomeEventsSection";
import { HomeTributesSection } from "@/components/home/HomeTributesSection";
import { HomeLegacyTimeline } from "@/components/home/HomeLegacyTimeline";
import { Footer } from "@/components/layout/Footer";
import { AlumniDetailModal } from "@/components/modals/AlumniDetailModal";
import { GlobalSearchModal } from "@/components/modals/GlobalSearchModal";
import { JoinAlumnexModal } from "@/components/modals/JoinAlumnexModal";
import { EventAttendanceSubmissionModal } from "@/components/modals/EventAttendanceSubmissionModal";
import { AlumniProfile } from "@/types/alumnex";

export default function Home() {
  // Global state for college filtering
  const [selectedCollege, setSelectedCollege] = useState<string>("all");

  // Modals & popup menu state
  const [selectedAlumniForModal, setSelectedAlumniForModal] = useState<AlumniProfile | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);

  // Deep-link check for CampusNova Admin launcher (?admin=true, ?view=admin, etc.)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const urlParams = new URLSearchParams(window.location.search);
    const isAdminRequested =
      urlParams.get("view") === "admin" ||
      urlParams.get("portal") === "admin" ||
      urlParams.get("admin") === "true" ||
      urlParams.get("tab") === "admin" ||
      window.location.hash === "#admin";

    if (isAdminRequested) {
      const isUnderAlumnex = window.location.pathname.startsWith("/alumnex");
      const search = window.location.search;
      window.location.replace(isUnderAlumnex ? `/alumnex/admin${search}` : `/admin${search}`);
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#202938] font-sans selection:bg-[#3157A4] selection:text-white transition-colors duration-200">
      
      {/* Collegiate Alumni Header Navigation */}
      <Header
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenWriteTribute={() => {}}
        onOpenJoinModal={() => setIsJoinModalOpen(true)}
        onFilterCollege={(colId) => setSelectedCollege(colId)}
      />

      {/* Main College Alumni Portal Flow */}
      <main className="flex-1 w-full space-y-0">
        
        {/* 1. Executive Hero Section with First-Page Popup Menu & Live Network Snapshot */}
        <HeroSection
          selectedCollege={selectedCollege}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenWriteTribute={() => {}}
          onSelectAlumni={(alumni) => setSelectedAlumniForModal(alumni)}
        />

        {/* 2. PPG Alumni Directory Preview */}
        <HomeDirectorySection
          onSelectAlumni={(alumni) => setSelectedAlumniForModal(alumni)}
        />

        {/* 3. Upcoming Alumni Meets & Reunions */}
        <HomeEventsSection
          onOpenEventAttendance={() => setIsAttendanceModalOpen(true)}
        />

        {/* 4. Faculty Tributes (Honoring Professors) */}
        <div id="tributes" className="scroll-mt-24">
          <HomeTributesSection />
        </div>

        {/* 5. Alumni Articles & Thought Leadership */}
        <div id="articles" className="scroll-mt-24">
          <HomeArticlesSection />
        </div>

        {/* 6. Campus News & Department Dispatches */}
        <div id="news" className="scroll-mt-24">
          <HomeNewsSection />
        </div>

        {/* 7. Our Legacy & Landmarks Timeline */}
        <HomeLegacyTimeline />

      </main>

      {/* Collegiate Footer */}
      <Footer />

      {/* Interactive Modals */}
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

      <EventAttendanceSubmissionModal
        isOpen={isAttendanceModalOpen}
        onClose={() => setIsAttendanceModalOpen(false)}
      />

    </div>
  );
}
