"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Trophy } from "lucide-react";
import { AlumniProfile } from "@/types/alumnex";
import { getAllAlumniProfiles } from "@/lib/alumniStorage";
import { fetchAlumniFromSupabase } from "@/services/supabaseSync";
import { SectionHeader } from "@/components/common/SectionHeader";

interface Achievement {
  key: string;
  year: string;
  title: string;
  who: AlumniProfile;
  company: string;
  description?: string;
}

function collect(list: AlumniProfile[]): Achievement[] {
  const all: Achievement[] = [];
  list.forEach((a) =>
    (a.careerMilestones || []).forEach((m, i) =>
      all.push({ key: `${a.id}-${i}`, year: m.year, title: m.title, who: a, company: m.company, description: m.description })
    )
  );
  return all.sort((x, y) => Number(y.year) - Number(x.year)).slice(0, 6);
}

/** Achievements: latest career milestones drawn from alumni profiles. */
export const HomeAchievementsSection: React.FC<{ onSelectAlumni?: (a: AlumniProfile) => void }> = ({ onSelectAlumni }) => {
  const [items, setItems] = useState<Achievement[]>([]);

  useEffect(() => {
    setItems(collect(getAllAlumniProfiles()));
    fetchAlumniFromSupabase()
      .then((live) => live && live.length > 0 && setItems(collect(live)))
      .catch(() => {});
  }, []);

  return (
    <section id="achievements" className="scroll-mt-20 py-14 sm:py-20 bg-slate-50/50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader label="Achievements" title="Alumni Milestones" summary="Promotions, awards and career breakthroughs from our graduates." />
        {items.length === 0 ? (
          <p className="mt-8 text-sm text-slate-500">No milestones shared yet — alumni can add them from their profile.</p>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((it, idx) => (
              <motion.button
                type="button"
                key={it.key}
                onClick={() => onSelectAlumni?.(it.who)}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="text-left bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200/90 dark:border-slate-800 hover: hover:border-[#14213D]/60 transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-[#14213D] dark:text-emerald-300 border border-[#CBD5E1] dark:border-emerald-800">
                    {it.year}
                  </span>
                  <Trophy className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                </div>
                <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-gray-100 mt-2.5 leading-snug line-clamp-2">{it.title}</h3>
                <p className="text-xs font-semibold text-[#14213D] dark:text-emerald-400 mt-1">{it.company}</p>
                {it.description && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2">{it.description}</p>}
                <p className="mt-3.5 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 text-xs font-bold text-slate-900 dark:text-gray-200">
                  {it.who.name} <span className="text-slate-400 font-mono text-[11px] font-normal">· Batch {it.who.batchYear}</span>
                </p>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
