"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, MapPin, Star } from "lucide-react";
import { AlumniProfile } from "@/types/alumnex";
import { getAllAlumniProfiles } from "@/lib/alumniStorage";
import { fetchAlumniFromSupabase } from "@/services/supabaseSync";
import { SectionHeader } from "@/components/common/SectionHeader";

function pickSpotlight(list: AlumniProfile[]): AlumniProfile | null {
  if (!list.length) return null;
  return list.find((a) => a.featured) || [...list].sort((a, b) => b.starRating - a.starRating)[0];
}

/** Alumni Spotlight: one featured alumnus, reusing directory data. */
export const HomeSpotlightSection: React.FC<{ onSelectAlumni?: (a: AlumniProfile) => void }> = ({ onSelectAlumni }) => {
  const [alumni, setAlumni] = useState<AlumniProfile | null>(null);

  useEffect(() => {
    setAlumni(pickSpotlight(getAllAlumniProfiles()));
    fetchAlumniFromSupabase()
      .then((live) => live && live.length > 0 && setAlumni(pickSpotlight(live)))
      .catch(() => {});
  }, []);

  if (!alumni) return null;

  return (
    <section id="spotlight" className="scroll-mt-20 py-14 sm:py-20 bg-slate-50/50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader label="Alumni Spotlight" title="Featured Graduate" summary="Celebrating the journeys that inspire our community." linkLabel="View Directory" linkHref="/directory" />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mt-6 grid md:grid-cols-[auto_1fr] gap-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 transition-colors"
        >
          <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl bg-slate-900 text-white flex items-center justify-center text-4xl font-extrabold overflow-hidden border border-slate-200 dark:border-slate-700">
            {alumni.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={alumni.avatarUrl} alt={alumni.name} className="w-full h-full object-cover" />
            ) : (
              alumni.fallbackInitials
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#14213D] dark:text-emerald-400">
              <span>{alumni.collegeShort}</span>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <span>Batch {alumni.batchYear}</span>
              <span className="inline-flex items-center gap-1 ml-1 px-2 py-0.5 rounded text-[10px] font-black bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50">
                <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" /> {alumni.starRating.toFixed(1)}
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-gray-100 mt-2 leading-snug break-normal [overflow-wrap:break-word]" title={alumni.name}>{alumni.name}</h3>
            <p className="text-xs sm:text-sm font-bold text-[#14213D] dark:text-emerald-400 mt-1">
              {alumni.currentRole} · {alumni.company}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed">{alumni.bio}</p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-sans"><MapPin className="w-3.5 h-3.5 text-[#3157A4]" />{alumni.location}</span>
              <button
                type="button"
                onClick={() => onSelectAlumni?.(alumni)}
                className="inline-flex items-center gap-1 font-black text-[#14213D] dark:text-emerald-400 hover:text-[#3157A4] dark:hover:text-[#3157A4] group cursor-pointer"
              >
                <span>Read Profile</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>
              <Link href="/directory" className="font-bold text-slate-500 hover:text-[#14213D] dark:hover:text-emerald-400 transition-colors">Browse mentors</Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
