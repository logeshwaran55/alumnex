"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Award,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  ExternalLink,
  Quote,
  Briefcase,
  Sparkles,
  Star,
  Calendar,
  Mail
} from "lucide-react";
import { AlumniProfile } from "@/types/alumnex";
import { StarRatingBar } from "@/components/showcase/StarRatingBar";
import {
  deduplicateParticipations,
  calculateAlumniStarRating,
  shouldQualifyForHomepage,
} from "@/lib/alumniStorage";
import { withBasePath } from "@/lib/basePath";

interface AlumniDetailModalProps {
  alumni: AlumniProfile | null;
  onClose: () => void;
}

export const AlumniDetailModal: React.FC<AlumniDetailModalProps> = ({
  alumni,
  onClose,
}) => {
  const [imgError, setImgError] = useState(false);

  // Star Rating sourced directly from alumni profile or event algorithm
  const uniqueEvents = deduplicateParticipations(alumni?.participatedEvents);
  const effectiveRating = typeof alumni?.starRating === "number" && !isNaN(alumni.starRating)
    ? alumni.starRating
    : calculateAlumniStarRating(uniqueEvents);
  const participationCount = uniqueEvents.length > 0 ? uniqueEvents.length : Math.round(effectiveRating / 0.5);

  return (
    <AnimatePresence>
      {alumni && (
        <div className="fixed inset-0 z-50 overflow-y-auto">

          {/* Animated Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
          />

          {/* Responsive Viewport Wrapper: Bottom sheet on mobile, centered on desktop */}
          <div className="min-h-full flex items-end sm:items-center justify-center p-0 sm:p-6 text-center">
            {/* Spring-Animated Modal Card */}
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 24 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl my-0 sm:my-auto mx-auto max-h-[92dvh] sm:max-h-[90vh] flex flex-col bg-white text-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10 text-left"
            >
              {/* Modal Header (Compact on mobile so full content fits) */}
              <div className="relative px-3.5 sm:px-6 pt-2 sm:pt-6 pb-2.5 sm:pb-6 bg-gradient-to-r from-[#202938] via-[#202938] to-[#202938] text-white shrink-0">
                {/* Mobile Drag Indicator Pill (PRD Section 5.7) */}
                <div className="w-10 h-1 bg-white/40 rounded-full mx-auto mb-2 sm:hidden" />

                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="absolute top-2.5 right-2.5 sm:top-5 sm:right-5 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer z-10"
                >
                  <X className="w-4 h-4 sm:w-5 sm:h-5" />
                </motion.button>

                <div className="flex flex-row items-center gap-3 sm:gap-6 pr-7 sm:pr-0">
                  {/* Circular Portrait with Concentric Orbital Gradient Ring & Floating Shield Badge */}
                  <div className="relative shrink-0">
                    <div className="relative w-16 h-16 sm:w-28 sm:h-28 rounded-full p-1 sm:p-1.5 bg-gradient-to-tr from-[#14213D] via-[#C93B32] to-[#16A6A0] shadow-lg">
                      <div className="w-full h-full rounded-full overflow-hidden relative bg-[#202938]">
                        {!imgError && Boolean(alumni.avatarUrl) ? (
                          <Image
                            src={withBasePath(alumni.avatarUrl)}
                            alt={alumni.name}
                            fill
                            sizes="(max-width: 640px) 64px, 120px"
                            unoptimized={alumni.avatarUrl.startsWith("data:") || alumni.avatarUrl.startsWith("blob:") || !alumni.avatarUrl.includes("unsplash.com")}
                            className="object-cover object-top"
                            onError={() => setImgError(true)}
                          />
                        ) : (
                          <div className="w-full h-full bg-[#202938] flex items-center justify-center text-white font-bold text-lg sm:text-2xl font-display">
                            {alumni.fallbackInitials}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Floating Shield Check Badge */}
                    <div className="absolute -top-1 -left-1 sm:-top-1.5 sm:-left-1.5 p-1 sm:p-1.5 rounded-full bg-white text-[#14213D] shadow-md border border-white/80" title="PPG 100% Verified Alumnus">
                      <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1 sm:gap-2">
                      <span className="px-1.5 py-0.5 rounded text-[9px] sm:text-xs font-black font-tech bg-[#FBBF24] text-[#202938]">
                        Rank #{alumni.rank}
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[9px] sm:text-xs font-bold font-sans bg-white/15 text-white border border-white/20 flex items-center gap-0.5 sm:gap-1">
                        <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-300 shrink-0" />
                        <span className="truncate max-w-[120px] sm:max-w-none">{alumni.collegeName}</span>
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[9px] sm:text-xs font-bold font-tech bg-black/20 text-emerald-200 border border-white/15">
                        '{alumni.batchYear.slice(-2)}
                      </span>
                    </div>

                    <h2 className="text-lg sm:text-2xl lg:text-3xl font-extrabold font-display tracking-tight text-white mt-1 break-normal [overflow-wrap:break-word] leading-snug" title={alumni.name}>
                      {alumni.name}
                    </h2>
                    <p className="text-[11px] sm:text-sm text-emerald-100 font-medium font-sans truncate mt-0.5">
                      {alumni.currentRole} at <strong className="text-white font-semibold">{alumni.company}</strong>
                    </p>
                    <p className="text-[10px] sm:text-xs text-emerald-200/80 flex items-center gap-1 mt-0.5 truncate">
                      <MapPin className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#FBBF24] shrink-0" /> {alumni.location}
                    </p>
                    {alumni.email && (
                      <p className="text-[10px] sm:text-xs text-emerald-200/80 flex items-center gap-1 mt-0.5 min-w-0">
                        <Mail className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#FBBF24] shrink-0" />
                        <a
                          href={`mailto:${alumni.email}`}
                          className="truncate hover:text-white underline-offset-2 hover:underline transition-colors"
                          title={`Email ${alumni.name}`}
                        >
                          {alumni.email}
                        </a>
                      </p>
                    )}
                    <div className="mt-1.5 flex items-center gap-2">
                      <Link
                        href={`/directory/${alumni.id}`}
                        onClick={onClose}
                        className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-semibold text-emerald-300 hover:text-white underline-offset-2 hover:underline"
                      >
                        <span>View Full Showcase Page</span>
                        <ExternalLink className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Scrollable Body */}
              <div className="p-3.5 sm:p-6 space-y-3.5 sm:space-y-6 overflow-y-auto flex-1">

                {/* Executive Bio */}
                <div>
                  <h4 className="text-[11px] sm:text-xs font-bold font-tech uppercase tracking-wider text-[#3157A4] mb-1 sm:mb-2 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#14213D]" />
                    Executive Profile & Domain
                  </h4>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed font-normal">
                    {alumni.bio}
                  </p>
                </div>

                {/* College Alumni Event Participation & Star Rating */}
                {(() => {
                  const uniqueEvents = deduplicateParticipations(alumni.participatedEvents);
                  const participationCount = uniqueEvents.length > 0 ? uniqueEvents.length : Math.round(effectiveRating / 0.5);

                  return (
                    <div className="p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-amber-500/10 via-slate-50 to-emerald-500/10 border border-amber-200/80 shadow-xs space-y-2.5 sm:space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 pb-2 sm:pb-3 border-b border-amber-200/60">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 sm:gap-2">
                            <span className="p-1 sm:p-1.5 rounded-xl bg-amber-500/20 text-amber-800 border border-amber-400/30">
                              <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-amber-500 text-amber-600" />
                            </span>
                            <h4 className="text-xs sm:text-base font-extrabold font-sans text-[#202938]">
                              College Alumni Event Participation
                            </h4>
                          </div>
                          <p className="text-[10px] sm:text-xs text-slate-500">
                            Star rating grows dynamically as this alumnus participates in college alumni events
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          {effectiveRating >= 10.0 && (
                            <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-xl bg-amber-500 text-white font-tech font-extrabold text-[10px] sm:text-xs shadow-xs flex items-center gap-1 animate-pulse">
                              <span>⭐</span>
                              <span>Featured</span>
                            </span>
                          )}
                          <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-xl bg-amber-600 text-white font-tech font-bold text-[10px] sm:text-xs shadow-xs flex items-center gap-1">
                            <Award className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                            <span>{participationCount} {participationCount === 1 ? "Event" : "Events"}</span>
                          </span>
                        </div>
                      </div>

                      {/* Half-Star Rating Progress Bar */}
                      <div className="p-2.5 sm:p-4 rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
                        <div>
                          <p className="text-[11px] sm:text-xs font-bold text-slate-700">Official Event Star Rating (0 - 10 ★)</p>
                          <p className="text-[10px] sm:text-[11px] text-slate-500">
                            {participationCount > 0
                              ? `${participationCount} verified records (+0.5 ★ per event)`
                              : "Rating starts at 0.0 ★ (+0.5 ★ per event attended)"}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3">
                          <StarRatingBar rating={effectiveRating} size="sm" showNumeric={false} />
                          <span className="font-tech font-black text-amber-700 text-sm sm:text-base leading-none self-center tabular-nums whitespace-nowrap">
                            {effectiveRating.toFixed(1)}/10.0
                          </span>
                        </div>
                      </div>

                      {/* List of Unique Participated Events */}
                      <div className="space-y-1.5 sm:space-y-2">
                        <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                          Participated College Events ({participationCount})
                        </p>
                        {uniqueEvents.length === 0 ? (
                          effectiveRating > 0 ? (
                            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white/80 border border-amber-200 text-center text-[11px] sm:text-xs text-amber-900">
                              Verified institutional alumni standing equivalent to {participationCount} college alumni events ({effectiveRating.toFixed(1)} ★).
                            </div>
                          ) : (
                            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white/80 border border-dashed border-slate-300 text-center text-[11px] sm:text-xs text-slate-500">
                              No college events attended yet. Attend PPG conclaves or reunions to earn event bonuses.
                            </div>
                          )
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                            {uniqueEvents.map((event) => (
                              <div
                                key={event.id || event.eventId}
                                className="p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col justify-between gap-1.5 sm:gap-2 hover:border-amber-300 transition-colors"
                              >
                                <div>
                                  <div className="flex items-center justify-between gap-2 mb-1">
                                    <span className="px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-bold font-tech uppercase bg-[#F7F9FC] text-emerald-900 border border-emerald-300/60">
                                      {event.eventType}
                                    </span>
                                    <span className="px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-black font-tech bg-amber-100 text-amber-900 border border-amber-300">
                                      +{event.starBonus.toFixed(1)} ★
                                    </span>
                                  </div>
                                  <h5 className="text-[11px] sm:text-xs font-bold text-slate-900 line-clamp-2">
                                    {event.eventTitle}
                                  </h5>
                                  {event.notes && (
                                    <p className="text-[10px] sm:text-[11px] text-slate-500 mt-0.5 italic line-clamp-2">
                                      "{event.notes}"
                                    </p>
                                  )}
                                </div>
                                <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-[10px] sm:text-[11px] text-slate-500">
                                  <span>Role: <strong className="text-slate-700">{event.role}</strong></span>
                                  <span className="font-mono text-[9px] sm:text-[10px] text-slate-400">{event.eventDate}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}


                {/* Official College Endorsement */}
                <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-emerald-50/70 border-l-4 border-[#14213D]">
                  <div className="flex items-start gap-2">
                    <Quote className="w-4 h-4 sm:w-5 sm:h-5 text-[#14213D] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] sm:text-sm text-slate-700 italic leading-relaxed">
                        &ldquo;{alumni.endorsement.quote}&rdquo;
                      </p>
                      <div className="mt-1.5 text-[11px] sm:text-xs font-bold text-[#3157A4] font-sans">
                        — {alumni.endorsement.endorsedBy},{" "}
                        <span className="text-slate-500 font-normal">{alumni.endorsement.designation}</span>
                        <span className="text-slate-400 font-normal ml-1 sm:ml-2">({alumni.endorsement.date})</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Career Milestones Timeline */}
                <div>
                  <h4 className="text-[11px] sm:text-xs font-bold font-tech uppercase tracking-wider text-[#3157A4] mb-2 sm:mb-3 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-[#14213D]" />
                    Career Journey Milestones
                  </h4>
                  <div className="relative pl-5 sm:pl-6 space-y-2.5 sm:space-y-4 border-l-2 border-slate-200">
                    {alumni.careerMilestones.map((m, idx) => (
                      <div key={idx} className="relative group">
                        <div className="absolute -left-[27px] sm:-left-[31px] top-0.5 w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-white border-2 border-[#14213D] group-hover:scale-125 transition-transform" />
                        <span className="text-[9px] sm:text-[10px] font-bold text-[#3157A4] font-tech">
                          {m.year}
                        </span>
                        <h5 className="text-[11px] sm:text-xs font-bold font-sans text-slate-900 leading-tight">
                          {m.title}
                        </h5>
                        <p className="text-[10px] sm:text-[11px] text-slate-500">
                          {m.company}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                

              </div>

              {/* Modal Footer */}
              <div className="px-3.5 sm:px-6 py-2.5 sm:py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 shrink-0 pb-[calc(env(safe-area-inset-bottom,0px)+0.5rem)] sm:pb-4">
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-semibold font-sans text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-300 shadow-2xs shrink-0 cursor-pointer transition-colors active:scale-95"
                >
                  Close Profile
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
