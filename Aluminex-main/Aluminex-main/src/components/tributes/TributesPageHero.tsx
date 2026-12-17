"use client";

import React from "react";
import { CategoryContentBar } from "@/components/common/CategoryContentBar";
import { StaffTributePost } from "@/types/alumnex";

interface TributesPageHeroProps {
  tributes: StaffTributePost[];
  onOpenSubmitModal: () => void;
}

export const TributesPageHero: React.FC<TributesPageHeroProps> = ({
  tributes,
  onOpenSubmitModal,
}) => {
  const professorCount = new Set(
    tributes.map((tribute) => tribute.professorName.trim().toLowerCase())
  ).size;
  const submittedYears = tributes
    .map((tribute) => tribute.submittedAt)
    .filter((submittedAt): submittedAt is string => Boolean(submittedAt))
    .map((submittedAt) => new Date(submittedAt).getFullYear())
    .filter((year) => Number.isFinite(year));
  const openedYear = submittedYears.length > 0 ? Math.min(...submittedYears) : "—";

  const stats = [
    { value: tributes.length, label: "Tributes written" },
    { value: professorCount, label: "Professors honoured" },
    { value: openedYear, label: "Tribute wall opened" },
  ];

  return (
    <section className="px-4 pt-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl rounded-xl border border-[#DDE2EA] bg-white px-6 py-6 sm:px-7 sm:py-7">
        <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#A8570A]">
          <span className="h-px w-5 bg-[#A8570A]" aria-hidden="true" />
          Faculty Tributes
        </div>

        <h1 className="max-w-2xl font-display text-[28px] font-bold leading-[1.15] text-[#14213D] sm:text-[30px]">
          Honoring the Professors Who{" "}
          <span className="text-[#A8570A]">Believed in Us First.</span>
        </h1>

        <p className="mt-3 max-w-[540px] text-xs leading-5 text-[#4A5568] sm:text-sm">
          Behind every successful PPGIT engineer, tech founder and researcher stands a professor who
          stayed late in the laboratory. Read the tributes graduates have written for the teachers
          who shaped them.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenSubmitModal}
            className="min-h-10 rounded-md bg-[#14213D] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#263B68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCA311] focus-visible:ring-offset-2"
          >
            Write a tribute
          </button>
          <CategoryContentBar
            category="tribute"
            showAdd={false}
            className="[&_button]:min-h-10 [&_button]:rounded-md [&_button]:px-3.5 [&_button]:py-2 [&_button]:text-xs [&_button]:shadow-none"
          />
          <a
            href="#tributes"
            className="inline-flex min-h-10 items-center px-1 text-xs font-bold text-[#14213D] underline underline-offset-2 transition-colors hover:text-[#A8570A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCA311] focus-visible:ring-offset-2"
          >
            Browse all tributes
          </a>
        </div>

        <div className="mt-4 grid max-w-[460px] grid-cols-3 divide-x divide-[#DDE2EA] border-t border-[#DDE2EA] pt-3">
          {stats.map((stat) => (
            <div key={stat.label} className="min-w-0 px-3 first:pl-0">
              <p className="font-display text-lg font-bold leading-5 text-[#14213D]">{stat.value}</p>
              <p className="mt-0.5 text-[10px] leading-4 text-[#4A5568]">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
