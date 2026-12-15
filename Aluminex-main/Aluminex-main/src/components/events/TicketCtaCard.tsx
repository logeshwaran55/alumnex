"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  Calendar,
  Clock,
  MapPin,
  ExternalLink,
  Users,
  Sparkles,
  ArrowRight,
  QrCode,
  ShieldCheck,
  Ticket
} from "lucide-react";
import { EventItem } from "@/lib/adminDataStore";
import { AlumnexLogo } from "@/components/common/AlumnexLogo";
import { withBasePath } from "@/lib/basePath";

interface TicketCtaCardProps {
  event: EventItem;
  onClaimPass: (event: EventItem) => void;
}

export const TicketCtaCard: React.FC<TicketCtaCardProps> = ({ event, onClaimPass }) => {
  // Live reactive countdown timer
  const [timeLeft, setTimeLeft] = useState({
    days: "24",
    hours: "18",
    minutes: "42",
    seconds: "15",
  });

  useEffect(() => {
    // Parse target date or fallback to 30 days from now
    const targetDate = new Date("2026-10-24T17:30:00+05:30").getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance > 0) {
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        setTimeLeft({
          days: String(days).padStart(2, "0"),
          hours: String(hours).padStart(2, "0"),
          minutes: String(minutes).padStart(2, "0"),
          seconds: String(seconds).padStart(2, "0"),
        });
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [event.date]);

  return (
    <div className="w-full relative select-none">
      {/* Outer Ticket Card without overflow-hidden so circular bite notches breathe into the page background */}
      <div className="relative w-full rounded-3xl shadow-2xl flex flex-col lg:flex-row items-stretch">
        
        {/* =========================================================================
            PART 1: MAIN TICKET BODY (Dark background with Details + Atmospheric Visual)
           ========================================================================= */}
        <div className="flex-1 bg-[#0E0E12] rounded-t-3xl lg:rounded-tr-none lg:rounded-l-3xl overflow-hidden flex flex-col md:flex-row items-stretch relative min-w-0">
          
          {/* Subtle Ambient Radial Lighting */}
          <div className="absolute -top-12 -left-12 w-80 h-80 bg-radial from-[#16A6A0]/20 via-[#14213D]/15 to-transparent blur-3xl pointer-events-none z-0" />
          <div className="absolute -bottom-12 right-12 w-80 h-80 bg-radial from-amber-500/10 via-rose-500/10 to-transparent blur-3xl pointer-events-none z-0" />

          {/* 1A. Left Details Column */}
          <div className="w-full md:w-[50%] lg:w-[47%] p-6 sm:p-8 lg:p-9 flex flex-col justify-between relative z-10 text-white min-w-0">
            <div>
              {/* Header Chips: Status Beacon & Category */}
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-sans bg-rose-500/15 text-rose-400 border border-rose-500/30">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                  <span>RSVP Open • Early Access</span>
                </span>

                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-400 px-2.5 py-0.5 rounded-md bg-amber-400/10 border border-amber-400/25">
                  {event.type}
                </span>

                <span className="text-xs text-slate-400 font-semibold ml-auto hidden sm:flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{event.attendeesCount}+ Alumni</span>
                </span>
              </div>

              {/* Bold Dramatic Event Title (Faithful to Framer Design) */}
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[0.95] tracking-tight">
                <span>PPG<br /></span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-rose-300 to-[#16A6A0]">
                  GRAND REUNION<br />
                </span>
                <span className="text-slate-100">'26</span>
              </h1>

              {/* Description Excerpt */}
              <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-2">
                {event.description}
              </p>

              {/* Event Logistics Metadata */}
              <div className="mt-5 space-y-2 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-[#16A6A0] shrink-0" />
                  <span className="font-semibold text-white">{event.date}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="text-slate-200">{event.time}</span>
                </div>

                <div className="flex items-center gap-2 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(event.location)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-200 hover:text-amber-300 underline-offset-2 hover:underline truncate flex items-center gap-1"
                    title={event.location}
                  >
                    <span className="truncate">{event.location}</span>
                    <ExternalLink className="w-3 h-3 shrink-0 inline" />
                  </a>
                </div>
              </div>

              {/* Featured Dignitaries Chip */}
              {event.featuredGuest && (
                <div className="mt-4 p-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs">
                  <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-amber-400/90 block">
                    Featured Dignitaries & Keynotes:
                  </span>
                  <span className="text-slate-200 text-xs font-medium block truncate mt-0.5">
                    {event.featuredGuest}
                  </span>
                </div>
              )}
            </div>

            {/* Bottom Row: Countdown Timer & Claim Pass Button */}
            <div className="mt-6 pt-5 border-t border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              
              {/* Reactive Live Countdown Clock */}
              <div className="space-y-1">
                <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-400 block">
                  Conclave Countdown
                </span>
                <div className="flex items-center gap-1.5">
                  <div className="flex flex-col items-center justify-center w-11 h-12 rounded-xl bg-white/[0.06] border border-white/10">
                    <span className="text-base font-black font-tech text-white leading-none tabular-nums">
                      {timeLeft.days}
                    </span>
                    <span className="text-[8px] font-mono text-slate-400 uppercase mt-0.5">Days</span>
                  </div>
                  <span className="text-slate-600 font-bold text-xs">:</span>

                  <div className="flex flex-col items-center justify-center w-11 h-12 rounded-xl bg-white/[0.06] border border-white/10">
                    <span className="text-base font-black font-tech text-white leading-none tabular-nums">
                      {timeLeft.hours}
                    </span>
                    <span className="text-[8px] font-mono text-slate-400 uppercase mt-0.5">Hrs</span>
                  </div>
                  <span className="text-slate-600 font-bold text-xs">:</span>

                  <div className="flex flex-col items-center justify-center w-11 h-12 rounded-xl bg-white/[0.06] border border-white/10">
                    <span className="text-base font-black font-tech text-white leading-none tabular-nums">
                      {timeLeft.minutes}
                    </span>
                    <span className="text-[8px] font-mono text-slate-400 uppercase mt-0.5">Min</span>
                  </div>
                  <span className="text-slate-600 font-bold text-xs">:</span>

                  <div className="flex flex-col items-center justify-center w-11 h-12 rounded-xl bg-white/[0.06] border border-white/10">
                    <span className="text-base font-black font-tech text-amber-400 leading-none tabular-nums">
                      {timeLeft.seconds}
                    </span>
                    <span className="text-[8px] font-mono text-slate-400 uppercase mt-0.5">Sec</span>
                  </div>
                </div>
              </div>

              {/* Main Ticket CTA Button (Faithful to Framer Template) */}
              <button
                type="button"
                onClick={() => onClaimPass(event)}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#14213D] via-[#BA382C] to-[#16A6A0] hover:from-[#3157A4] hover:to-[#D4471B] text-white font-bold text-xs sm:text-sm shadow-xl shadow-orange-500/25 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <Ticket className="w-4 h-4 text-amber-200" />
                <div className="text-left">
                  <div className="leading-tight">Claim Alumni Pass</div>
                  <div className="text-[9px] text-amber-200/90 font-mono font-normal">
                    Free for Verified PPG Alumni
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 ml-0.5" />
              </button>

            </div>

          </div>

          {/* 1B. Center/Right Atmospheric Visual Sub-column */}
          <div className="w-full md:w-[50%] lg:w-[53%] min-h-[280px] md:min-h-[460px] relative overflow-hidden flex flex-col justify-between p-6 sm:p-8 min-w-0">
            {/* Campus Background Image */}
            <Image
              src={withBasePath("/images/hero-campus.jpg")}
              unoptimized
              alt="PPG Saravanampatti Campus"
              fill
              className="object-cover object-center pointer-events-none"
              priority
            />

            {/* Gradient Mask (Smooth fade into the dark text column) */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#0E0E12] via-[#0E0E12]/50 to-transparent pointer-events-none z-10" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E0E12]/90 via-transparent to-[#0E0E12]/30 pointer-events-none z-10" />

            {/* Top Badge: Verified Conclave */}
            <div className="relative z-20 self-end">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-[11px] font-semibold text-white/90">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Annual Grand Conclave</span>
              </span>
            </div>

            {/* Bottom Campus Grounds Caption */}
            <div className="relative z-20 text-xs text-white/80">
              <span className="font-bold text-white block text-sm">PPG Saravanampatti Campus Grounds</span>
              <span className="text-[11px] text-slate-300 block mt-0.5">
                Main Conclave Auditorium & AI Innovation Hub • NH-209 Sathy Road
              </span>
            </div>
          </div>

        </div>

        {/* =========================================================================
            PART 2: PERFORATION SEPARATOR WITH CLEAN CIRCULAR NOTCHES
           ========================================================================= */}
        {/* Desktop Vertical Separator */}
        <div className="hidden lg:flex w-0 relative items-center justify-center z-30 shrink-0">
          {/* Dashed Line */}
          <div className="absolute top-0 bottom-0 left-[-1px] w-[2px] border-l-2 border-dashed border-white/25" />
          
          {/* Top Notch Circle (punches into page background #F7F9FC) */}
          <div className="absolute left-[-14px] -top-3.5 w-7 h-7 rounded-full bg-[#F7F9FC] border border-slate-300/60 shadow-inner z-40" />
          
          {/* Bottom Notch Circle (punches into page background #F7F9FC) */}
          <div className="absolute left-[-14px] -bottom-3.5 w-7 h-7 rounded-full bg-[#F7F9FC] border border-slate-300/60 shadow-inner z-40" />
        </div>

        {/* Mobile Horizontal Separator */}
        <div className="flex lg:hidden h-0 w-full relative items-center justify-center z-30 shrink-0 my-0">
          {/* Dashed Line */}
          <div className="absolute left-0 right-0 top-[-1px] h-[2px] border-t-2 border-dashed border-white/25" />
          
          {/* Left Notch Circle */}
          <div className="absolute -left-3.5 top-[-14px] w-7 h-7 rounded-full bg-[#F7F9FC] border border-slate-300/60 shadow-inner z-40" />
          
          {/* Right Notch Circle */}
          <div className="absolute -right-3.5 top-[-14px] w-7 h-7 rounded-full bg-[#F7F9FC] border border-slate-300/60 shadow-inner z-40" />
        </div>

        {/* =========================================================================
            PART 3: SLENDER PERFORATED TICKET STUB (Presented by, Logo, Barcode, Gate Scan)
           ========================================================================= */}
        <div className="w-full lg:w-[155px] lg:min-w-[155px] bg-[#FAF8F5] text-slate-900 rounded-b-3xl lg:rounded-bl-none lg:rounded-r-3xl p-5 sm:p-6 flex flex-col items-center justify-between relative overflow-hidden border-t lg:border-t-0 lg:border-l border-stone-200/50">
          
          {/* Presented By */}
          <div className="w-full text-center">
            <span className="text-[9px] font-mono font-bold tracking-widest uppercase text-slate-500 block">
              PRESENTED BY
            </span>
            <span className="text-[11px] font-black tracking-tight text-[#14213D] uppercase block mt-0.5 leading-tight font-sans">
              PPG ALUMNI COUNCIL
            </span>
          </div>

          {/* Official Alumnex Emblem */}
          <div className="my-4 flex flex-col items-center">
            <div className="p-2.5 rounded-2xl bg-white shadow-xs border border-stone-200/80 mb-2">
              <AlumnexLogo size="sm" showTagline={false} />
            </div>
            <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-800 bg-emerald-100/90 px-2 py-0.5 rounded-full border border-emerald-300 uppercase tracking-wider">
              <ShieldCheck className="w-3 h-3 text-emerald-700" />
              <span>Verified Pass</span>
            </span>
          </div>

          {/* Vector SVG Barcode */}
          <div className="w-full flex flex-col items-center">
            <div className="w-full py-1 flex items-center justify-center">
              <svg
                className="w-full h-14 text-slate-900 max-w-[125px]"
                viewBox="0 0 100 45"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <rect x="0" y="0" width="2" height="34" fill="currentColor" />
                <rect x="4" y="0" width="1" height="34" fill="currentColor" />
                <rect x="7" y="0" width="3" height="34" fill="currentColor" />
                <rect x="12" y="0" width="1" height="34" fill="currentColor" />
                <rect x="15" y="0" width="2" height="34" fill="currentColor" />
                <rect x="19" y="0" width="4" height="34" fill="currentColor" />
                <rect x="25" y="0" width="2" height="34" fill="currentColor" />
                <rect x="29" y="0" width="1" height="34" fill="currentColor" />
                <rect x="32" y="0" width="3" height="34" fill="currentColor" />
                <rect x="37" y="0" width="1" height="34" fill="currentColor" />
                <rect x="40" y="0" width="4" height="34" fill="currentColor" />
                <rect x="46" y="0" width="2" height="34" fill="currentColor" />
                <rect x="50" y="0" width="1" height="34" fill="currentColor" />
                <rect x="53" y="0" width="3" height="34" fill="currentColor" />
                <rect x="58" y="0" width="2" height="34" fill="currentColor" />
                <rect x="62" y="0" width="4" height="34" fill="currentColor" />
                <rect x="68" y="0" width="1" height="34" fill="currentColor" />
                <rect x="71" y="0" width="3" height="34" fill="currentColor" />
                <rect x="76" y="0" width="2" height="34" fill="currentColor" />
                <rect x="80" y="0" width="4" height="34" fill="currentColor" />
                <rect x="86" y="0" width="2" height="34" fill="currentColor" />
                <rect x="90" y="0" width="3" height="34" fill="currentColor" />
                <rect x="95" y="0" width="2" height="34" fill="currentColor" />
                <text x="50" y="44" fontSize="8" fill="#475569" fontFamily="monospace" textAnchor="middle">
                  PPG-PASS-2026
                </text>
              </svg>
            </div>

            {/* Bottom Gate Scan Prompt */}
            <div className="mt-2 text-[9px] text-slate-500 font-mono flex items-center gap-1 justify-center">
              <QrCode className="w-3 h-3 text-slate-600" />
              <span>Auditorium Gate</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
