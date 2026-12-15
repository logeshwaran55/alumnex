"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Award,
  Sparkles,
  MapPin,
  Clock,
  Users,
  ArrowRight,
  Ticket,
  ShieldCheck,
  ChevronRight,
  ChevronLeft
} from "lucide-react";
import { EventItem, DEFAULT_PPGIT_EVENTS } from "@/lib/adminDataStore";
import { withBasePath } from "@/lib/basePath";
import { CategoryContentBar } from "@/components/common/CategoryContentBar";

interface EventsHeroSectionProps {
  events?: EventItem[];
  onOpenAttendanceModal: () => void;
  onClaimPass?: (event: EventItem) => void;
}

export const EventsHeroSection: React.FC<EventsHeroSectionProps> = ({
  events = DEFAULT_PPGIT_EVENTS,
  onOpenAttendanceModal,
  onClaimPass,
}) => {
  const [activeEventIndex, setActiveEventIndex] = useState(0);

  const displayEvents = events && events.length > 0 ? events : DEFAULT_PPGIT_EVENTS;
  const currentEvent = displayEvents[activeEventIndex % displayEvents.length];

  const handleNext = () => {
    setActiveEventIndex((prev) => (prev + 1) % displayEvents.length);
  };

  const handlePrev = () => {
    setActiveEventIndex((prev) => (prev > 0 ? prev - 1 : displayEvents.length - 1));
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#EFF6FF] via-white to-[#F0FDFA] dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 border-b border-slate-200/90 dark:border-slate-800 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20">
      {/* Subtle Background Architectural Grid Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(#14213D_1px,transparent_1px)] [background-size:28px_28px] opacity-[0.03] dark:opacity-[0.06] pointer-events-none" />

      {/* Ambient Lighting Gradient Blooms */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#0F766E]/[0.06] rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -right-32 w-96 h-96 bg-blue-500/[0.04] rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* ============================================================ */}
          {/* LEFT COLUMN: EDITORIAL STORYTELLING & INTERACTIVE ACTIONS    */}
          {/* ============================================================ */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            
            {/* Live Eyebrow Tag */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700 shadow-2xs mb-5 w-fit">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600" />
              </span>
              <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 tracking-wide font-sans">
                Official PPG Campus Gatherings & Global Conclaves
              </span>
            </div>

            {/* Editorial Creative Typography Headline */}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#202938] dark:text-white leading-[1.08] mb-4">
              Where Campus Legacy{" "}
              <span className="font-serif italic font-normal text-[#14213D] dark:text-rose-400">
                Rekindles Lifelong
              </span>{" "}
              Fellowship.
            </h1>

            {/* Narrative Story Description */}
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mb-6">
              Reconnect with batchmates, honor beloved faculty mentors, and engage in high-impact technology symposiums bridging the Saravanampatti corridor with engineering circles worldwide.
            </p>

            {/* ============================================================ */}
            {/* ATTENDANCE REWARD (+0.5★) INTERACTIVE FEATURE CARD          */}
            {/* ============================================================ */}
            <motion.div
              whileHover={{ scale: 1.01 }}
              className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-rose-50/90 via-white to-amber-50/70 dark:from-rose-950/20 dark:via-slate-900 dark:to-amber-950/20 border border-[#CBD5E1] dark:border-rose-900/40 shadow-xs mb-6 relative overflow-hidden group"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#111827] to-[#0F766E] text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5 sm:mt-0">
                    <Award className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs sm:text-sm font-extrabold text-[#202938] dark:text-white leading-tight">
                        Attended a PPG Reunion or Conclave?
                      </h4>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#14213D] text-white shadow-2xs">
                        +0.5★ Reward
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-normal max-w-md">
                      Verify your event presence with registration details to instantly claim +0.5★ on your verified institutional alumni scorecard.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenAttendanceModal}
                  className="px-4 py-2 rounded-xl bg-[#14213D] hover:bg-[#3157A4] text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer shrink-0 active:scale-95 group-hover:shadow-md"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Claim +0.5★ Credit</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </motion.div>

            {/* ============================================================ */}
            {/* ACTION BUTTONS & COMMUNITY SUBMISSION BAR                    */}
            {/* ============================================================ */}
            <div className="flex flex-wrap items-center gap-3">
              <CategoryContentBar
                category="event"
                addLabel="Add an Event or Reunion"
                className="justify-start"
              />
              
              <a
                href="#events"
                className="px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold shadow-2xs flex items-center gap-1.5 transition-colors"
              >
                <span>View All Gatherings</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </a>
            </div>

            {/* Micro-Stats Proof Row */}
            <div className="mt-8 pt-6 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-3 gap-4 text-left">
              <div>
                <div className="text-lg sm:text-2xl font-black text-[#202938] dark:text-white font-mono">
                  3 Conclaves
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  Scheduled for 2026
                </div>
              </div>

              <div>
                <div className="text-lg sm:text-2xl font-black text-[#14213D] dark:text-rose-400 font-mono">
                  1,845+
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  Registered Alumni
                </div>
              </div>

              <div>
                <div className="text-lg sm:text-2xl font-black text-amber-600 dark:text-amber-400 font-mono">
                  100%
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  Verified Accreditation
                </div>
              </div>
            </div>

          </div>

          {/* ============================================================ */}
          {/* RIGHT COLUMN: INTERACTIVE VISUAL EVENT SHOWCASE CARD         */}
          {/* ============================================================ */}
          <div className="lg:col-span-5 flex flex-col justify-center relative">
            
            {/* Top Selector Tabs */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <Ticket className="w-4 h-4 text-[#14213D]" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono">
                  Featured Showcase
                </span>
              </div>

              {/* Prev / Next controls */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-[#14213D] hover:text-white flex items-center justify-center transition-colors cursor-pointer text-slate-600 dark:text-slate-300 shadow-2xs"
                  aria-label="Previous event"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono font-bold text-slate-400 px-1">
                  {activeEventIndex + 1}/{displayEvents.length}
                </span>
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-[#14213D] hover:text-white flex items-center justify-center transition-colors cursor-pointer text-slate-600 dark:text-slate-300 shadow-2xs"
                  aria-label="Next event"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Showcase Main Card with Dynamic Crossfade */}
            <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xl group">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentEvent.id}
                  initial={{ opacity: 0.3, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.3 }}
                  transition={{ duration: 0.3 }}
                  className="relative h-[420px] sm:h-[460px] w-full flex flex-col justify-end"
                >
                  {/* High-Resolution Event Image */}
                  <Image
                    src={withBasePath(currentEvent.imageUrl || "/images/ppg-tech-campus.jpg")}
                    alt={currentEvent.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />

                  {/* Contrast Gradient Overlays */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/20" />

                  {/* Floating Top Badge */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#14213D] text-white shadow-md">
                      <Calendar className="w-3 h-3 text-amber-300" />
                      {currentEvent.type}
                    </span>

                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-black/60 backdrop-blur-md text-amber-300 border border-amber-300/30 shadow-xs">
                      <Sparkles className="w-3 h-3" />
                      ★ +0.5 Scorecard
                    </span>
                  </div>

                  {/* Event Foreground Content */}
                  <div className="relative z-10 p-5 sm:p-6 text-white flex flex-col justify-end">
                    
                    {/* Date and Time Bar */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300 font-bold mb-2">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {currentEvent.date} • {currentEvent.time}
                      </span>
                    </div>

                    {/* Event Title */}
                    <h3 className="text-lg sm:text-xl font-black text-white leading-snug line-clamp-2 mb-2 font-display drop-shadow-xs">
                      {currentEvent.title}
                    </h3>

                    {/* Venue & Keynote Snippet */}
                    <div className="space-y-1.5 text-xs text-slate-300 mb-4">
                      <div className="flex items-center gap-1.5 line-clamp-1">
                        <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        <span className="truncate">{currentEvent.location}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-300/90 line-clamp-1">
                        <Users className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">{currentEvent.featuredGuest}</span>
                      </div>
                    </div>

                    {/* Action Row */}
                    <div className="pt-3 border-t border-white/15 flex items-center justify-between gap-3">
                      <div className="text-[11px] text-slate-300 font-medium">
                        <span className="text-white font-bold">{currentEvent.attendeesCount}+</span> Verified RSVPs
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (onClaimPass) {
                            onClaimPass(currentEvent);
                          } else {
                            const el = document.getElementById("events");
                            el?.scrollIntoView({ behavior: "smooth" });
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#E25822] to-[#14213D] hover:brightness-110 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-md cursor-pointer active:scale-95"
                      >
                        <Ticket className="w-3.5 h-3.5" />
                        <span>Claim Pass</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>

                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom Floating Institution Accreditation Note */}
            <div className="mt-3 flex items-center justify-between px-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Verified PPGIT Conclave</span>
              </span>
              <span>Saravanampatti IT Corridor</span>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};

