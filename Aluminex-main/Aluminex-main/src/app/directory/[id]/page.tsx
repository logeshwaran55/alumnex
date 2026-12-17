"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  Building2,
  MapPin,
  Sparkles,
  Award,
  Star,
  Quote,
  Briefcase,
  Mail,
  Calendar,
  CheckCircle2,
  ExternalLink
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { GlobalSearchModal } from "@/components/modals/GlobalSearchModal";
import { JoinAlumnexModal } from "@/components/modals/JoinAlumnexModal";
import { SubmitTributeModal } from "@/components/modals/SubmitTributeModal";
import { StarRatingBar } from "@/components/showcase/StarRatingBar";
import {
  getAllAlumniProfiles,
} from "@/lib/alumniStorage";
import { getAlumniRatingSummary } from "@/lib/algorithms/scorecardAlgorithm";
import { computeAlumniRanks } from "@/lib/algorithms/rankingAlgorithm";
import { TOP_ALUMNI_PROFILES } from "@/data/mockData";
import { INSTITUTION_ALUMNI_PROFILES } from "@/data/institutionAlumni";
import { AlumniProfile } from "@/types/alumnex";
import { withBasePath } from "@/lib/basePath";
import { fetchAlumniFromSupabase } from "@/services/supabaseSync";

export default function AlumniIndividualProfilePage() {
  const params = useParams();
  const router = useRouter();
  const rawId = params?.id as string;
  const alumnusId = rawId ? decodeURIComponent(rawId) : "";

  const [alumni, setAlumni] = useState<AlumniProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [imgError, setImgError] = useState(false);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isSubmitTributeOpen, setIsSubmitTributeOpen] = useState(false);

  useEffect(() => {
    if (!alumnusId) return;

    // 1. Check local storage / seeded store
    const all = computeAlumniRanks(getAllAlumniProfiles());
    let found = all.find((a: AlumniProfile) => a.id === alumnusId);

    // 2. Fallback to mock data or institution profiles
    if (!found) {
      found = computeAlumniRanks(TOP_ALUMNI_PROFILES).find((a) => a.id === alumnusId);
    }
    if (!found) {
      found = computeAlumniRanks(INSTITUTION_ALUMNI_PROFILES).find((a) => a.id === alumnusId);
    }

    if (found) {
      setAlumni(found);
      setLoading(false);
    }

    // Always sync with live API so Turso event + tribute comment ratings are up to date
    fetchAlumniFromSupabase()
      .then((live) => {
        if (live && Array.isArray(live)) {
          const liveFound = live.find((a: AlumniProfile) => a.id === alumnusId);
          if (liveFound) {
            setAlumni(liveFound);
          }
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));

    const handleSync = () => {
      const updatedAll = getAllAlumniProfiles();
      const updated = updatedAll.find((a: AlumniProfile) => a.id === alumnusId);
      if (updated) setAlumni(updated);
    };
    window.addEventListener("alumnex_directory_updated", handleSync);
    window.addEventListener("alumnex_data_sync", handleSync);
    return () => {
      window.removeEventListener("alumnex_directory_updated", handleSync);
      window.removeEventListener("alumnex_data_sync", handleSync);
    };
  }, [alumnusId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F9FC]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-[#14213D] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Loading Verified PPG Alumnus Profile...
          </p>
        </div>
      </div>
    );
  }

  if (!alumni) {
    return (
      <main className="min-h-screen flex flex-col bg-[#F7F9FC]">
        <Header
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenWriteTribute={() => setIsSubmitTributeOpen(true)}
          onOpenJoinModal={() => setIsJoinModalOpen(true)}
        />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <GraduationCap className="w-16 h-16 text-slate-400 mb-4" />
          <h2 className="text-2xl font-bold text-slate-900">Alumnus Profile Not Found</h2>
          <p className="text-sm text-slate-500 max-w-md mt-2">
            The profile you are looking for may have been updated, relocated, or pending verification.
          </p>
          <Link
            href="/directory"
            className="mt-6 px-6 py-2.5 rounded-full bg-[#14213D] text-white text-xs font-bold shadow-md hover:bg-[#3157A4] transition-colors"
          >
            ← Back to Alumni Directory
          </Link>
        </div>
        <Footer />
      </main>
    );
  }

  // Calculate dynamic participation star rating:
  // Rating = (Events Attended × 0.5) + (Faculty Tribute Comments × 0.1), max 10.0
  const { uniqueEvents, effectiveRating } = getAlumniRatingSummary(
    alumni.starRating,
    alumni.participatedEvents
  );
  const participationCount = uniqueEvents.length;
  

  return (
    <main className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#202938]">
      <Header
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenWriteTribute={() => setIsSubmitTributeOpen(true)}
        onOpenJoinModal={() => setIsJoinModalOpen(true)}
      />

      {/* Breadcrumb Navigation */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <Link
            href="/directory"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#14213D] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Directory</span>
          </Link>
          
        </div>
      </div>

      {/* HERO SECTION: Modeled Exactly on Reference Design */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#FCFCFD] to-[#F7F9FC] border-b border-slate-200/80 pt-8 pb-12 sm:pt-14 sm:pb-20">
        {/* Subtle ambient lighting */}
        <div className="absolute top-10 right-10 w-96 h-96 bg-gradient-to-bl from-orange-100/40 via-rose-100/30 to-transparent blur-3xl pointer-events-none -z-10 rounded-full" />
        <div className="absolute bottom-0 left-10 w-96 h-96 bg-gradient-to-tr from-sky-100/40 via-amber-100/30 to-transparent blur-3xl pointer-events-none -z-10 rounded-full" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            
            {/* LEFT COLUMN: Headline & Identity */}
            <div className="lg:col-span-7 flex flex-col items-start text-left z-10">
              
              {/* Playful Floating Yellow Accent Dot */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#FFAE00] shadow-sm shadow-amber-400/30 mb-3"
              />

              {/* Playful Squiggle Vector Above Headline */}
              <svg
                className="w-12 h-4 sm:w-14 sm:h-5 text-sky-400 mb-2"
                viewBox="0 0 54 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M2 9C8 3 14 3 20 9C26 15 32 15 38 9C44 3 50 3 52 9"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              {/* Institution Eyebrow */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F7F9FC] border border-[#CBD5E1] mb-3">
                <span className="w-2 h-2 rounded-full bg-[#14213D] animate-pulse" />
                <span className="text-[11px] sm:text-xs font-bold text-[#14213D] uppercase tracking-wider font-sans">
                  {alumni.collegeName} • Official Verified Alumnus
                </span>
              </div>

              {/* Main Headline (Modeled on "Get ready for next Stage") */}
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#202938] leading-[1.08] max-w-xl">
                Get ready for{" "}
                <span className="bg-gradient-to-r from-[#14213D] via-[#C93B32] to-[#16A6A0] bg-clip-text text-transparent">
                  next Stage
                </span>
              </h1>

              {/* Alumnus Identity Block */}
              <div className="mt-4 sm:mt-5 max-w-xl">
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold text-slate-800">
                  <span className="text-[#14213D] text-base sm:text-lg font-extrabold">
                    {alumni.name}
                  </span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-600 font-semibold">
                    {alumni.currentRole} at <strong className="text-slate-900 font-bold">{alumni.company}</strong>
                  </span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-500 font-medium">
                    {alumni.batchYear}
                  </span>
                </div>

                <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                  {alumni.bio || (alumni.endorsement && alumni.endorsement.quote) || (
                    "Distinguished PPG alumnus leading breakthrough transformations, mentoring the next generation of engineers and research innovators."
                  )}
                </p>

                {/* Badges */}
                <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-900 font-bold shadow-2xs">
                    Rank #{alumni.rank}
                  </span>
                  {effectiveRating >= 10 && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500 text-white font-bold shadow-2xs">
                      ⭐ Featured
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-700 font-semibold shadow-2xs">
                    <GraduationCap className="w-3.5 h-3.5 text-[#14213D]" />
                    {alumni.degree}
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-700 font-semibold shadow-2xs">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {alumni.location}
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-bold shadow-2xs">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    {effectiveRating.toFixed(1)}/10.0 Star Rating
                  </span>
                </div>
              </div>

              {/* Dual Action Buttons (Reference Composition) */}
              <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
                {alumni.email && (
                  <a
                    href={`mailto:${alumni.email}`}
                    className="px-8 py-3.5 rounded-full text-white font-bold text-xs sm:text-sm bg-gradient-to-r from-[#14213D] via-[#C93B32] to-[#16A6A0] hover:from-[#3157A4] hover:to-[#E04D1F] shadow-lg shadow-orange-500/20 hover:shadow-orange-500/30 transition-all duration-300 flex items-center gap-2 cursor-pointer"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Connect via Email</span>
                  </a>
                )}

                {alumni.linkedinUrl && (
                  <a
                    href={alumni.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-7 py-3.5 rounded-full font-bold text-xs sm:text-sm bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 shadow-2xs hover:shadow-xs transition-all duration-300 flex items-center gap-2 cursor-pointer"
                  >
                    <svg className="w-4 h-4 fill-[#0A66C2]" viewBox="0 0 24 24">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.2a1.64 1.64 0 0 0-1.66 1.63 1.64 1.64 0 0 0 1.66 1.63 1.63 1.63 0 0 0 1.65-1.63A1.63 1.63 0 0 0 7.83 6.2Z" />
                    </svg>
                    <span>LinkedIn Profile</span>
                  </a>
                )}
              </div>

            </div>

            {/* RIGHT COLUMN: Circular Portrait with Orbital Gradient Rings, Floating Shield & Accents (Exact Reference Image Layout) */}
            <div className="lg:col-span-5 flex justify-center items-center relative mt-6 lg:mt-0">
              <div className="relative w-72 h-72 sm:w-88 sm:h-88 md:w-96 md:h-96 lg:w-[410px] lg:h-[410px] flex items-center justify-center">
                
                {/* Radial Backdrop Glow */}
                <div className="absolute inset-0 bg-gradient-to-tr from-amber-200/40 via-rose-200/30 to-sky-200/30 blur-2xl rounded-full pointer-events-none -z-10" />

                {/* Outer Dashed Orbital Ring */}
                <div className="absolute inset-0 rounded-full border border-dashed border-[#16A6A0]/40 animate-[spin_50s_linear_infinite]" />

                {/* Middle Concentric Stroke Ring */}
                <div className="absolute inset-3 sm:inset-4 rounded-full border border-rose-300/60" />

                {/* Inner Concentric Stroke Ring */}
                <div className="absolute inset-6 sm:inset-8 rounded-full border border-orange-200/80" />

                {/* Floating Shield Badge (Top Left of Circle, Matching Reference Image) */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, x: -10 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="absolute -top-2 left-2 sm:-top-3 sm:left-4 z-20 backdrop-blur-md bg-white/95 border border-white/90 shadow-xl rounded-2xl p-2.5 sm:p-3 flex items-center gap-2.5"
                >
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#14213D] to-[#16A6A0] flex items-center justify-center text-white shadow-sm shrink-0">
                    <ShieldCheck className="w-5 h-5 text-white" />
                  </div>
                  <div className="pr-1">
                    <div className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-slate-900 font-sans">
                      100% Verified
                    </div>
                    <div className="text-[9px] sm:text-[10px] font-semibold text-[#14213D]">
                      PPG Alumni Directorate
                    </div>
                  </div>
                </motion.div>

                {/* Floating Cyan/Blue Circle Dot (Bottom Left, Matching Reference Image) */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.4, delay: 0.3 }}
                  className="absolute -bottom-2 left-6 sm:-bottom-3 sm:left-8 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#0284C7] shadow-lg shadow-sky-500/30"
                />

                {/* Bottom Playful Squiggle Vector */}
                <div className="absolute -bottom-7 left-18 sm:-bottom-8 sm:left-24 z-10 pointer-events-none">
                  <svg
                    className="w-12 h-5 text-sky-400"
                    viewBox="0 0 54 18"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 9C8 3 14 3 20 9C26 15 32 15 38 9C44 3 50 3 52 9"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                {/* Central Circular Framed Portrait with Vibrant Gradient Ring */}
                <div className="relative w-56 h-56 sm:w-68 sm:h-68 md:w-76 md:h-76 lg:w-[320px] lg:h-[320px] rounded-full p-2 bg-gradient-to-tr from-[#14213D] via-[#C93B32] to-[#16A6A0] shadow-2xl">
                  <div className="w-full h-full rounded-full overflow-hidden relative bg-gradient-to-b from-slate-100 to-slate-200">
                    {!imgError && Boolean(alumni.avatarUrl) ? (
                      <Image
                        src={withBasePath(alumni.avatarUrl)}
                        alt={alumni.name}
                        fill
                        sizes="(max-width: 640px) 240px, (max-width: 1024px) 300px, 340px"
                        priority
                        unoptimized
                        className="object-cover object-top hover:scale-105 transition-transform duration-500"
                        onError={() => setImgError(true)}
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-tr from-[#14213D] to-[#16A6A0] text-white flex flex-col items-center justify-center font-bold text-4xl sm:text-5xl font-display">
                        <span>{alumni.fallbackInitials}</span>
                        <span className="text-xs font-sans font-medium opacity-80 mt-1">PPG Alumnus</span>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* BODY SECTIONS: Milestones, Star Rating, Endorsements & Contact */}
      <section className="py-12 bg-white flex-1">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">

          {/* College Alumni Event Participation & Star Rating */}
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-amber-500/10 via-slate-50 to-emerald-500/10 border border-amber-200/80 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-amber-200/60">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-xl bg-amber-500/20 text-amber-800 border border-amber-400/30">
                    <Star className="w-4 h-4 fill-amber-500 text-amber-600" />
                  </span>
                  <h3 className="text-lg font-extrabold font-sans text-[#202938]">
                    College Alumni Event Participation & Star Rating
                  </h3>
                </div>
                <p className="text-xs text-slate-500">
                  Rating grows dynamically as this alumnus participates in verified college conclaves and workshops.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3.5 py-1 rounded-xl bg-amber-600 text-white font-sans font-bold text-xs shadow-xs flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5" />
                  <span>{participationCount} {participationCount === 1 ? "Event" : "Events"} Attended</span>
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-slate-700">Official Event Star Score</p>
                <p className="text-[11px] text-slate-500">
                  {participationCount > 0
                    ? `${participationCount} verified records (+0.5 ★ per event)`
                    : "Rating starts at 0.0 ★ (+0.5 ★ per event attended)"}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StarRatingBar rating={effectiveRating} size="sm" showNumeric={false} />
                <span className="font-tech font-black text-amber-700 text-lg leading-none self-center tabular-nums">
                  {effectiveRating.toFixed(1)}/10.0
                </span>
              </div>
            </div>

            {/* List of Unique Participated Events */}
            {uniqueEvents.length > 0 ? (
              <div className="pt-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Verified Event Records
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {uniqueEvents.map((event) => (
                    <div
                      key={event.id || event.eventId}
                      className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col justify-between gap-2"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold font-sans uppercase bg-[#F7F9FC] text-[#14213D] border border-[#CBD5E1]">
                            {event.eventType}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-black font-sans bg-amber-100 text-amber-900 border border-amber-300">
                            +{Number(event.starBonus || 0.5).toFixed(1)} ★
                          </span>
                        </div>
                        <h5 className="text-xs font-bold text-slate-900">
                          {event.eventTitle}
                        </h5>
                        {event.notes && (
                          <p className="mt-1 text-[11px] italic text-slate-500">
                            {event.notes}
                          </p>
                        )}
                      </div>
                      <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                        <span>Role: <strong className="text-slate-700">{event.role}</strong></span>
                        <span className="font-mono text-[10px] text-slate-400">{event.eventDate}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 p-4 text-center text-xs text-slate-500">
                No verified event participation records are available yet. Current stored rating: {effectiveRating.toFixed(1)}/10.0.
              </div>
            )}
          </div>

          {/* Official College Management Endorsement */}
          {alumni.endorsement?.quote?.trim() && (
            <div className="p-6 rounded-3xl bg-[#F7F9FC] border-l-4 border-[#14213D]">
              <div className="flex items-start gap-3">
                <Quote className="w-6 h-6 text-[#14213D] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm sm:text-base text-slate-700 italic leading-relaxed">
                    &ldquo;{alumni.endorsement.quote}&rdquo;
                  </p>
                  <div className="mt-2 text-xs font-bold text-[#3157A4]">
                    — {alumni.endorsement.endorsedBy},{" "}
                    <span className="text-slate-500 font-normal">{alumni.endorsement.designation}</span>
                    <span className="text-slate-400 font-normal ml-2">({alumni.endorsement.date})</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Career Journey Milestones */}
          {alumni.careerMilestones && alumni.careerMilestones.length > 0 && (
            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-[#3157A4] mb-4 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#14213D]" />
                Career Journey Milestones
              </h4>
              <div className="relative pl-6 space-y-4 border-l-2 border-slate-200">
                {alumni.careerMilestones.map((m, idx) => (
                  <div key={idx} className="relative group">
                    <div className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-white border-2 border-[#14213D]" />
                    <span className="text-[11px] font-bold text-[#3157A4] font-mono">
                      {m.year}
                    </span>
                    <h5 className="text-sm font-bold text-slate-900 leading-tight">
                      {m.title}
                    </h5>
                    <p className="text-xs text-slate-500">
                      {m.company}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          

        </div>
      </section>

      <Footer />

      {/* Modals */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectAlumni={(selected) => router.push(`/directory/${selected.id}`)}
        onSelectCollege={() => router.push("/directory")}
      />
      <JoinAlumnexModal isOpen={isJoinModalOpen} onClose={() => setIsJoinModalOpen(false)} />
      <SubmitTributeModal
        isOpen={isSubmitTributeOpen}
        onClose={() => setIsSubmitTributeOpen(false)}
        onTributeAdded={() => {}}
      />
    </main>
  );
}
