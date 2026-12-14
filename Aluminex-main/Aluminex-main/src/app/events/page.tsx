"use client";

import React, { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { EventsHeroSection } from "@/components/events/EventsHeroSection";
import { EventsSection } from "@/components/events/EventsSection";
import { GlobalSearchModal } from "@/components/modals/GlobalSearchModal";
import { JoinAlumnexModal } from "@/components/modals/JoinAlumnexModal";
import { SubmitTributeModal } from "@/components/modals/SubmitTributeModal";
import { EventAttendanceSubmissionModal } from "@/components/modals/EventAttendanceSubmissionModal";
import { EventRsvpModal } from "@/components/modals/EventRsvpModal";
import { EventItem } from "@/lib/adminDataStore";

export default function EventsPage() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isSubmitTributeOpen, setIsSubmitTributeOpen] = useState(false);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [rsvpEvent, setRsvpEvent] = useState<EventItem | null>(null);

  return (
    <main className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenWriteTribute={() => setIsSubmitTributeOpen(true)}
        onOpenJoinModal={() => setIsJoinModalOpen(true)}
      />

      {/* Fresh Premium Editorial Split Layout Hero */}
      <EventsHeroSection
        onOpenAttendanceModal={() => setIsAttendanceModalOpen(true)}
        onClaimPass={(event) => setRsvpEvent(event)}
      />

      {/* Full Events Section */}
      <div className="flex-1">
        <EventsSection />
      </div>

      <Footer />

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

      <SubmitTributeModal
        isOpen={isSubmitTributeOpen}
        onClose={() => setIsSubmitTributeOpen(false)}
        onTributeAdded={() => {}}
      />

      {/* Event Attendance Submission Modal (+0.5★ Reward) */}
      <EventAttendanceSubmissionModal
        isOpen={isAttendanceModalOpen}
        onClose={() => setIsAttendanceModalOpen(false)}
      />

      {/* Event RSVP Pass Generator Modal */}
      <EventRsvpModal
        event={rsvpEvent}
        isOpen={!!rsvpEvent}
        onClose={() => setRsvpEvent(null)}
      />
    </main>
  );
}
