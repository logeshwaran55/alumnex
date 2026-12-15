"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DEFAULT_HERO_DATA, getStoredHero, DATA_SYNC_EVENT } from "@/lib/adminDataStore";
import { fetchHeroFromSupabase } from "@/services/supabaseSync";
import { LegacyMilestone } from "@/types/alumnex";
import Image from "next/image";
import { Landmark, GraduationCap, Handshake, Rocket } from "lucide-react";
import { withBasePath } from "@/lib/basePath";

const ICONS = [Landmark, GraduationCap, Handshake, Rocket];

/** Our Legacy: vertical timeline, editable from Admin → Hero tab (HeroData.timeline). */
export const HomeLegacyTimeline: React.FC = () => {
  const [items, setItems] = useState<LegacyMilestone[]>(DEFAULT_HERO_DATA.timeline || []);

  useEffect(() => {
    const load = () => {
      const t = getStoredHero().timeline;
      if (t && t.length > 0) setItems(t);
    };
    load();
    fetchHeroFromSupabase()
      .then((h) => h?.timeline && h.timeline.length > 0 && setItems(h.timeline))
      .catch(() => {});
    window.addEventListener(DATA_SYNC_EVENT, load);
    return () => window.removeEventListener(DATA_SYNC_EVENT, load);
  }, []);

  if (items.length === 0) return null;

  return (
    <section id="legacy" className="scroll-mt-20 relative overflow-hidden py-14 sm:py-20 bg-gradient-to-br from-white via-[#F7F9FC] to-[#E6EFFA]/60 border-t border-slate-200 transition-colors">
      {/* Decorative: soft navy/blue curve, campus photo, script tagline, midnight navy wave */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-[48%] hidden lg:block">
        <div className="absolute -top-10 -right-20 w-[130%] h-[85%] rounded-[50%] bg-gradient-to-br from-[#3157A4]/12 to-transparent" />
        <div className="absolute bottom-0 right-0 w-full h-[62%] [mask-image:linear-gradient(to_right,transparent,#000_35%)]">
          <Image
            src={withBasePath("/images/ppg-tech-campus.jpg")}
            alt=""
            fill
            sizes="50vw"
            className="object-cover object-left-top opacity-45"
          />
        </div>
        <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="absolute bottom-0 right-0 w-[70%] h-24 fill-[#14213D]">
          <path d="M400 0 C300 30 240 90 120 120 L400 120 Z" />
        </svg>
      </div>
      <motion.p
        aria-hidden="true"
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.3 }}
        className="pointer-events-none absolute top-16 right-10 xl:right-24 hidden lg:block max-w-[16rem] text-3xl leading-tight text-[#3157A4] -rotate-6 [font-family:'Segoe_Script','Brush_Script_MT','Snell_Roundhand',cursive]"
      >
        Building a Stronger Alumni Community
      </motion.p>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-3 text-[#3157A4]">
            <span className="h-0.5 w-16 bg-[#16A6A0]" />
            <span className="w-9 h-9 rounded-full border-2 border-[#3157A4] flex items-center justify-center">
              <Landmark className="w-4 h-4" />
            </span>
            <span className="font-serif text-base font-semibold">The Timeline</span>
          </div>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-bold tracking-tight text-[#14213D]">
            Our <span className="text-[#3157A4]">Legacy</span> &amp; Landmarks
          </h2>
          <p className="mt-3 max-w-xl text-sm sm:text-base text-[#718096]">
            The milestones and breakthroughs that shaped our alumni network and institution.
          </p>
          <span className="mt-5 block h-0.5 w-20 bg-[#16A6A0]" />
        </motion.div>

        <div className="mt-10 max-w-2xl lg:max-w-[52%] space-y-4 sm:space-y-5">
          {items.map((m, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "0px 0px -40px 0px" }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: "easeOut" }}
                className="relative flex items-center gap-3 sm:gap-4"
              >
                {/* vertical connector between year pills */}
                {i !== items.length - 1 && (
                  <span aria-hidden="true" className="absolute left-[2.1rem] sm:left-[2.6rem] top-1/2 h-[calc(100%+1.25rem)] w-px bg-gradient-to-b from-[#3157A4] to-[#16A6A0]/30" />
                )}
                <span className="relative z-10 shrink-0 w-[4.25rem] sm:w-[5.2rem] text-center rounded-full bg-gradient-to-b from-[#14213D] to-[#3157A4] py-1.5 sm:py-2 text-sm sm:text-base font-bold text-white shadow-md">
                  {m.year}
                </span>
                <div className="group flex-1 min-w-0 flex items-center gap-3 sm:gap-4 rounded-full rounded-r-3xl bg-white border border-slate-200 border-r-4 border-r-[#16A6A0] pl-2 pr-4 sm:pr-6 py-2 shadow-[0_8px_24px_-14px_rgba(20,33,61,0.2)] hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-14px_rgba(49,87,164,0.28)] transition-all duration-300">
                  <span className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-full bg-gradient-to-br from-[#14213D] to-[#3157A4] text-white flex items-center justify-center group-hover:scale-105 group-hover:-rotate-6 transition-transform duration-300">
                    <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-[#4ECDC4]" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-serif text-base sm:text-lg font-bold text-[#14213D] leading-tight">
                      {m.title}
                    </h3>
                    <p className="mt-0.5 text-xs sm:text-sm text-[#718096] leading-snug">
                      {m.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
