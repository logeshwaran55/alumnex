"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Clock,
  MapPin,
  Ticket,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { EventItem } from "@/lib/adminDataStore";
import { getEventImage, parseDateBadge } from "./SmartEventCard";
import { withBasePath } from "@/lib/basePath";

interface SmartEventDeckProps {
  events: EventItem[];
  onClaimPass?: (event: EventItem) => void;
}

export const SmartEventDeck: React.FC<SmartEventDeckProps> = ({
  events,
  onClaimPass,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!events || events.length === 0) return null;

  const total = events.length;

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  return (
    <div className="w-full flex flex-col items-center justify-center py-4 select-none">
      {/* 3D Stacked Container (Reverse-Engineered from smart-event-card-preview.framer.website) */}
      <div className="relative w-full max-w-[460px] h-[520px] flex items-center justify-center">
        {events.map((event, idx) => {
          // Calculate relative position from activeIndex
          const offset = (idx - activeIndex + total) % total;
          const isVisible = offset < 3; // show up to 3 cards in stack

          if (!isVisible) return null;

          const zIndex = 30 - offset * 10;
          const translateY = offset * 14;
          const scale = 1 - offset * 0.05;
          const opacity = offset === 0 ? 1 : offset === 1 ? 0.85 : 0.65;

          const { day, month, fullDate } = parseDateBadge(event.date);
          const rawImage = getEventImage(event, idx);
          const imageUrl = withBasePath(rawImage);

          return (
            <motion.div
              key={event.id}
              className="absolute inset-0 w-full h-full rounded-[35px] overflow-hidden shadow-2xl border border-white/20 dark:border-white/10 bg-slate-900"
              style={{
                zIndex,
                transformOrigin: "bottom center",
              }}
              animate={{
                y: translateY,
                scale,
                opacity,
              }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 25,
              }}
              onClick={() => {
                if (offset === 0) {
                  onClaimPass?.(event);
                } else {
                  setActiveIndex(idx);
                }
              }}
            >
              {/* Card Image */}
              <Image
                src={imageUrl}
                alt={event.title}
                fill
                unoptimized
                sizes="(max-width: 768px) 100vw, 460px"
                className="object-cover object-center pointer-events-none"
                priority={offset === 0}
              />

              {/* Gradient Overlays */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/25 to-[#0A0A0E]/95 pointer-events-none z-1" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0E] via-[#0A0A0E]/50 to-transparent pointer-events-none z-1" />

              {/* Top Glassmorphic Date & Claim Button */}
              <div className="relative z-10 p-6 flex items-start justify-between gap-3">
                {/* Date Pill */}
                <div className="bg-white/20 backdrop-blur-xl border border-white/30 rounded-2xl p-3.5 text-center shadow-lg min-w-[64px]">
                  <div className="text-3xl font-extrabold text-white leading-none tracking-tight tabular-nums">
                    {day}
                  </div>
                  <div className="text-xs font-bold uppercase tracking-wider text-white/95 leading-none mt-1">
                    {month}
                  </div>
                </div>

                {/* Claim Pass Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClaimPass?.(event);
                  }}
                  className="bg-[rgba(20,20,25,0.75)] hover:bg-[#892C30] text-white border border-white/25 rounded-2xl px-4 py-2 text-xs sm:text-sm font-semibold backdrop-blur-xl shadow-lg flex items-center gap-1.5 transition-all duration-200 active:scale-95 cursor-pointer"
                >
                  <Ticket className="w-4 h-4 text-amber-300" />
                  <span>Claim Pass</span>
                </button>
              </div>

              {/* Category Pill */}
              <div className="relative z-10 px-6">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-black/55 backdrop-blur-md text-amber-300 border border-white/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{event.type}</span>
                  <span className="text-white/40">•</span>
                  <span className="text-white/90">{event.attendeesCount}+ RSVP</span>
                </span>
              </div>

              {/* Bottom Content */}
              <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-col gap-2.5 text-white z-10 min-w-0">
                <h2 className="font-display text-2xl font-bold text-white tracking-tight leading-snug line-clamp-2">
                  {event.title}
                </h2>

                <div className="flex items-center gap-2 text-xs text-slate-200 font-medium">
                  <Clock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="truncate">{fullDate} • {event.time}</span>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-300 font-normal min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                  <span className="truncate">{event.location}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Navigation Controls: Prev / Next Buttons & Framer Indicator Dots */}
      <div className="mt-8 flex items-center gap-5">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous event"
          className="w-9 h-9 rounded-full bg-white dark:bg-slate-800 shadow-md border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Dots (Exact Framer Bar + Circles) */}
        <div className="flex items-center gap-2">
          {events.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActiveIndex(i)}
              aria-label={`Go to event ${i + 1}`}
              className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                activeIndex === i
                  ? "w-8 bg-[#892C30] dark:bg-rose-500"
                  : "w-2.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next event"
          className="w-9 h-9 rounded-full bg-white dark:bg-slate-800 shadow-md border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
