"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Ticket,
  ArrowRight
} from "lucide-react";
import { EventItem } from "@/lib/adminDataStore";

interface TicketEventGridCardProps {
  event: EventItem;
  onClaimPass?: (event: EventItem) => void;
  index?: number;
}

export const TicketEventGridCard: React.FC<TicketEventGridCardProps> = ({
  event,
  onClaimPass,
  index = 0,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="group relative w-full flex flex-col justify-between select-none"
    >
      {/* 1. Main Top Event Compartment */}
      <div className="w-full rounded-t-2xl bg-white dark:bg-slate-900 border-t border-x border-slate-200/90 dark:border-slate-800 p-5 shadow-xs">
        {/* Header: Category Badge & Time */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold font-mono uppercase tracking-wider bg-[#F7F9FC] text-[#14213D] border border-[#CBD5E1] dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900">
            {event.type}
          </span>
          <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 flex items-center gap-1 font-mono">
            <Clock className="w-3 h-3 text-amber-500 shrink-0" />
            <span>{event.time}</span>
          </span>
        </div>

        {/* Title */}
        <h3 className="text-base sm:text-lg font-bold font-sans text-slate-900 dark:text-white group-hover:text-[#14213D] transition-colors leading-snug line-clamp-2 min-h-[48px]">
          {event.title}
        </h3>

        {/* Event Date, Venue & Attendees */}
        <div className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-[#14213D] shrink-0" />
            <span className="font-semibold text-slate-800 dark:text-slate-200 font-sans">
              {event.date}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span className="truncate" title={event.location}>
              {event.location}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Users className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="font-mono text-[11px]">
              {event.attendeesCount}+ Registered Alumni
            </span>
          </div>
        </div>

        {/* Description Excerpt */}
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {event.description}
        </p>

        {/* Dignitaries Chip */}
        {event.featuredGuest && (
          <div className="mt-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 text-[11px]">
            <span className="font-bold text-slate-800 dark:text-slate-200 block text-[10px] uppercase font-mono tracking-wider">
              Featured Dignitaries:
            </span>
            <span className="text-slate-600 dark:text-slate-300 truncate block mt-0.5">
              {event.featuredGuest}
            </span>
          </div>
        )}
      </div>

      {/* 2. Perforation Tear Separator with True Semicircular Punch Notches */}
      <div className="relative w-full h-0 border-t-2 border-dashed border-slate-300 dark:border-slate-700 z-10">
        {/* Left Notch Circle */}
        <div className="absolute -left-3 -top-3 w-6 h-6 rounded-full bg-[#F7F9FC] dark:bg-slate-950 border border-slate-300/80 dark:border-slate-700 shadow-inner z-20" />
        {/* Right Notch Circle */}
        <div className="absolute -right-3 -top-3 w-6 h-6 rounded-full bg-[#F7F9FC] dark:bg-slate-950 border border-slate-300/80 dark:border-slate-700 shadow-inner z-20" />
      </div>

      {/* 3. Bottom Perforated Ticket Stub Compartment */}
      <div className="w-full rounded-b-2xl bg-[#FAF9F6] dark:bg-slate-800/40 border-b border-x border-slate-200/90 dark:border-slate-800 p-3.5 sm:p-4 flex items-center justify-between gap-3 shadow-xs">
        {/* Mini SVG Barcode Graphic */}
        <div className="flex items-center gap-2 min-w-0">
          <svg
            className="w-20 h-7 text-slate-700 dark:text-slate-300 shrink-0"
            viewBox="0 0 100 30"
            fill="currentColor"
            aria-hidden="true"
          >
            <rect x="0" y="0" width="2" height="24" />
            <rect x="4" y="0" width="1" height="24" />
            <rect x="7" y="0" width="3" height="24" />
            <rect x="12" y="0" width="1" height="24" />
            <rect x="15" y="0" width="2" height="24" />
            <rect x="19" y="0" width="4" height="24" />
            <rect x="25" y="0" width="2" height="24" />
            <rect x="29" y="0" width="1" height="24" />
            <rect x="32" y="0" width="3" height="24" />
            <rect x="37" y="0" width="1" height="24" />
            <rect x="40" y="0" width="4" height="24" />
            <rect x="46" y="0" width="2" height="24" />
            <rect x="50" y="0" width="1" height="24" />
            <rect x="53" y="0" width="3" height="24" />
            <rect x="58" y="0" width="2" height="24" />
            <rect x="62" y="0" width="4" height="24" />
            <rect x="68" y="0" width="1" height="24" />
            <rect x="71" y="0" width="3" height="24" />
            <rect x="76" y="0" width="2" height="24" />
            <rect x="80" y="0" width="4" height="24" />
            <rect x="86" y="0" width="2" height="24" />
            <rect x="90" y="0" width="3" height="24" />
            <rect x="95" y="0" width="2" height="24" />
          </svg>
          <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500 hidden sm:inline truncate">
            PPG-{event.id.slice(-4).toUpperCase()}
          </span>
        </div>

        {/* Claim Pass Button */}
        <button
          type="button"
          onClick={() => onClaimPass?.(event)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#14213D] hover:bg-[#3157A4] text-white text-xs font-bold shadow-xs active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <Ticket className="w-3.5 h-3.5 text-amber-200" />
          <span>Claim Pass</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </motion.div>
  );
};
