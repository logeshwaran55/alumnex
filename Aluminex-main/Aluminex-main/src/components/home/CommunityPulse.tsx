"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { fetchHeroMetrics } from "@/services/supabaseSync";
import { getStoredMetrics, saveStoredMetrics, InstitutionalMetrics, DEFAULT_INSTITUTIONAL_METRICS } from "@/lib/adminDataStore";
import { SectionHeader } from "@/components/common/SectionHeader";

function useMetrics() {
  const [metrics, setMetrics] = useState<InstitutionalMetrics>(DEFAULT_INSTITUTIONAL_METRICS);

  useEffect(() => {
    let isMounted = true;
    const cached = getStoredMetrics();
    if (cached) setMetrics(cached);
    fetchHeroMetrics().then((live) => {
      if (live && isMounted) {
        setMetrics((prev) => {
          if (
            prev.alumniCount === live.alumniCount &&
            prev.referralsCount === live.referralsCount &&
            prev.eventsCount === live.eventsCount &&
            prev.articlesCount === live.articlesCount &&
            prev.departmentsCount === live.departmentsCount
          ) {
            return prev;
          }
          saveStoredMetrics(live);
          return { ...prev, ...live };
        });
      }
    }).catch(() => {});

    const handleSync = () => {
      setMetrics(getStoredMetrics());
    };
    window.addEventListener("alumnex_data_sync", handleSync);
    return () => {
      isMounted = false;
      window.removeEventListener("alumnex_data_sync", handleSync);
    };
  }, []);

  return metrics;
}

/** Calm, subtle collegiate pulse bar below navigation */
export const CommunityPulseBar: React.FC = () => {
  const m = useMetrics();
  const items = [
    { label: "Verified Alumni", value: `${(12500 + m.alumniCount).toLocaleString()}+` },
    { label: "Industry Mentors", value: String(m.referralsCount) },
    { label: "Campus Meets", value: String(m.eventsCount) },
    { label: "Faculty Tributes", value: String(m.articlesCount) },
  ];

  return (
    <div className="bg-[#FAFAFA] dark:bg-slate-900/90 border-b border-stone-200/80 dark:border-slate-800 text-stone-700 dark:text-gray-300 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4 flex-wrap text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#14213D] dark:bg-emerald-400 shrink-0" />
          <span className="font-semibold text-stone-900 dark:text-gray-100">
            PPGIT Alumni Registry Pulse
          </span>
        </div>
        <div className="flex items-center gap-6 sm:gap-8 flex-wrap">
          {items.map((it) => (
            <span key={it.label} className="text-stone-600 dark:text-gray-400 font-normal">
              {it.label}:{" "}
              <strong className="text-stone-900 dark:text-gray-100 font-semibold ml-1">
                {it.value}
              </strong>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

/** "Network at a glance" clean four-figure strip */
export const NetworkStatStrip: React.FC = () => {
  const m = useMetrics();
  const stats = [
    { value: `${(12500 + m.alumniCount).toLocaleString()}+`, label: "Verified Alumni" },
    { value: `${m.departmentsCount}`, label: "Academic Departments" },
    { value: String(m.referralsCount), label: "Active Industry Mentors" },
    { value: m.endowmentAmount || "₹85 Lakh+", label: "Student Innovation Grants" },
  ];

  return (
    <section className="py-12 sm:py-16 bg-[#FAFAFA] dark:bg-slate-900/40 border-b border-stone-200/80 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          label="Community Impact"
          title="Network at a Glance"
          summary="An active, verified directory of graduates, industry mentors, and research leaders across 24 countries."
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mt-6">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: i * 0.05 }}
              className="p-5 sm:p-6 rounded-xl bg-white dark:bg-slate-800 border border-stone-200/70 dark:border-slate-700/80"
            >
              <span className="block text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 dark:text-white tracking-tight leading-none">
                {s.value}
              </span>
              <span className="text-xs sm:text-sm font-medium text-stone-600 dark:text-gray-300 block mt-2">
                {s.label}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
