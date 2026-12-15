"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Clock,
  MapPin,
  Ticket,
  ArrowRight
} from "lucide-react";
import { EventItem } from "@/lib/adminDataStore";
import { withBasePath } from "@/lib/basePath";

export const EVENT_DEFAULT_IMAGES: Record<string, string> = {
  "evt-1": "/images/ppg-tech-entrance.jpg",
  "evt-2": "/images/hero-campus-2.jpg",
  "evt-3": "/images/hero-grad-hall.jpg",
};

export function getEventImage(event?: EventItem, index: number = 0): string {
  if (event?.imageUrl) return event.imageUrl;
  if (event?.id && EVENT_DEFAULT_IMAGES[event.id]) return EVENT_DEFAULT_IMAGES[event.id];
  const defaults = [
    "/images/ppg-tech-entrance.jpg",
    "/images/hero-campus-2.jpg",
    "/images/hero-grad-hall.jpg",
    "/images/hero-campus.jpg",
    "/images/ppg-tech-campus.jpg",
  ];
  return defaults[index % defaults.length];
}

export function parseDateBadge(dateStr: string): { day: string; month: string; fullDate: string } {
  try {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      const day = String(d.getDate());
      const month = d.toLocaleDateString("en-US", { month: "short" });
      const fullDate = d.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric"
      });
      return { day, month, fullDate };
    }
  } catch {
    // fallback
  }

  const match = dateStr.match(/([a-zA-Z]+)\s+(\d{1,2}),?\s*(\d{4})?/);
  if (match) {
    return {
      month: match[1].slice(0, 3),
      day: match[2],
      fullDate: dateStr,
    };
  }

  return { day: "24", month: "Oct", fullDate: dateStr };
}

interface SmartEventCardProps {
  event: EventItem;
  index?: number;
  onClaimPass?: (event: EventItem) => void;
  className?: string;
}

export const SmartEventCard: React.FC<SmartEventCardProps> = ({
  event,
  index = 0,
  onClaimPass,
  className = "",
}) => {
  const { day, month, fullDate } = parseDateBadge(event.date);
  const rawImage = getEventImage(event, index);
  const [imgSrc, setImgSrc] = useState(withBasePath(rawImage));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay: index * 0.08 }}
      whileHover={{ y: -6, transition: { duration: 0.25 } }}
      className={`group relative w-full h-[470px] sm:h-[490px] rounded-[32px] overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 border border-slate-200/50 dark:border-white/10 select-none cursor-pointer flex flex-col justify-between bg-slate-900 ${className}`}
      onClick={() => onClaimPass?.(event)}
    >
      {/* 1. Full-Bleed Atmospheric Background Image with withBasePath & unoptimized */}
      <Image
        src={imgSrc}
        alt={event.title}
        fill
        unoptimized
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        className="object-cover object-center group-hover:scale-105 transition-transform duration-700 pointer-events-none"
        priority={index === 0}
        onError={() => setImgSrc(withBasePath("/images/hero-campus.jpg"))}
      />

      {/* 2. Authentic Framer Gradient Overlays (Top Scrim to Deep Bottom Contrast Vignette) */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/30 to-[#0A0A0E]/95 pointer-events-none z-1" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0E] via-[#0A0A0E]/60 to-transparent pointer-events-none z-1" />

      {/* 3. Top Row: Glassmorphism Date Badge (Left) & "Claim Pass" Action Button (Right) */}
      <div className="relative z-10 p-5 sm:p-6 flex items-start justify-between gap-3">
        {/* Top-Left Glassmorphic Date Pill (Framer Clone) */}
        <div className="bg-white/20 dark:bg-white/15 backdrop-blur-xl border border-white/30 rounded-2xl p-3 sm:p-3.5 text-center shadow-lg min-w-[62px] pointer-events-none">
          <div className="text-3xl sm:text-4xl font-extrabold text-white leading-none tracking-tight tabular-nums">
            {day}
          </div>
          <div className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white/95 leading-none mt-1">
            {month}
          </div>
        </div>

        {/* Top-Right Glassmorphic Action Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClaimPass?.(event);
          }}
          className="bg-[rgba(20,20,25,0.75)] hover:bg-[#14213D] text-white border border-white/25 rounded-2xl px-4 py-2 text-xs sm:text-sm font-semibold backdrop-blur-xl shadow-lg flex items-center gap-1.5 transition-all duration-200 active:scale-95 cursor-pointer shrink-0"
          aria-label={`Claim pass for ${event.title}`}
        >
          <Ticket className="w-4 h-4 text-amber-300" />
          <span>Claim Pass</span>
        </button>
      </div>

      {/* 4. Category Tag & Capacity Beacon (Floating Mid-Card) */}
      <div className="relative z-10 px-5 sm:px-6">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-black/55 backdrop-blur-md text-amber-300 border border-white/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>{event.type}</span>
          <span className="text-white/40">•</span>
          <span className="text-white/90">{event.attendeesCount}+ RSVP</span>
        </span>
      </div>

      {/* 5. Bottom Event Details Compartment */}
      <div className="relative z-10 p-5 sm:p-6 flex flex-col gap-2.5 text-white min-w-0">
        {/* Title */}
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug line-clamp-2 drop-shadow-md group-hover:text-amber-200 transition-colors">
          {event.title}
        </h2>

        {/* Date & Time Row */}
        <div className="flex items-center gap-2 text-xs text-slate-200 font-medium">
          <Clock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span className="truncate">{fullDate} • {event.time}</span>
        </div>

        {/* Location Row */}
        <div className="flex items-center gap-2 text-xs text-slate-300 font-normal min-w-0">
          <MapPin className="w-3.5 h-3.5 text-rose-300 shrink-0" />
          <span className="truncate" title={event.location}>
            {event.location}
          </span>
        </div>

        {/* Dignitaries & Arrow Footer Strip */}
        <div className="mt-1 pt-2.5 border-t border-white/15 flex items-center justify-between gap-3 text-[11px] text-slate-300 min-w-0">
          <div className="truncate flex-1 min-w-0">
            {event.featuredGuest ? (
              <span className="truncate block">
                <strong className="text-white/90 font-medium">Guest: </strong>
                {event.featuredGuest}
              </span>
            ) : (
              <span className="truncate block">
                <strong className="text-white/90 font-medium">Host: </strong>
                {event.organizer}
              </span>
            )}
          </div>

          <div className="w-7 h-7 rounded-full bg-white/15 group-hover:bg-[#14213D] text-white flex items-center justify-center transition-colors shrink-0 shadow-xs">
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>
    </motion.div>
  );
};
