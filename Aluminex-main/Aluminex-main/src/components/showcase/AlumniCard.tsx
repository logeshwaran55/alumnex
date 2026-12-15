"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlumniProfile } from "@/types/alumnex";
import { withBasePath } from "@/lib/basePath";

interface AlumniCardProps {
  alumni: AlumniProfile;
  priority?: boolean;
  onSelect?: (alumni: AlumniProfile) => void;
}

export const AlumniCard: React.FC<AlumniCardProps> = ({
  alumni,
  priority = false,
  onSelect,
}) => {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const imageError = failedImageUrl === alumni.avatarUrl;

  const profileHref = `/directory/${encodeURIComponent(alumni.id)}`;
  const storedCompany = alumni.company?.trim() || "";
  const company = ["independent", "independent / tech"].includes(storedCompany.toLowerCase())
    ? ""
    : storedCompany;
  const domain = alumni.domain?.toLowerCase() || "";
  const domainLabel = domain.includes("ai")
    ? "AI"
    : domain.includes("fintech")
      ? "Fintech"
      : domain.includes("automotive")
        ? "Engineering"
        : domain.includes("healthcare")
          ? "Healthcare"
          : domain.includes("pharma")
            ? "Pharma"
            : domain.includes("saas")
              ? "SaaS"
              : alumni.domain || "Alumni";
  const headerGradient = domain.includes("fintech")
    ? "from-teal-800 to-slate-900"
    : domain.includes("automotive")
      ? "from-emerald-800 to-slate-900"
      : domain.includes("healthcare")
        ? "from-rose-800 to-indigo-950"
        : domain.includes("pharma")
          ? "from-amber-800 to-slate-900"
          : domain.includes("saas")
            ? "from-blue-800 to-slate-900"
            : "from-indigo-800 to-slate-900";
  const batchYear = alumni.batchYear.match(/\b(?:19|20)\d{2}\b/)?.[0] || alumni.batchYear;
  const mentorshipAreas = (alumni.mentorshipAreas || []).filter(Boolean).slice(0, 2);

  return (
    <article className="group flex h-full min-h-[218px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className={`relative h-12 shrink-0 bg-gradient-to-r ${headerGradient} sm:h-14`}>
        <span className="absolute left-2 top-1 rounded-full bg-white/20 px-1.5 py-0.5 text-[8px] font-bold text-white sm:text-[9px]">
          {domainLabel}
        </span>
        <span className="absolute right-2 top-1.5 text-[8px] font-bold text-white sm:text-[9px]">
          Class of {batchYear}
        </span>
      </div>

      <div className="flex flex-1 flex-col px-2.5 pb-2.5">
        <div className="-mt-5 mb-1.5">
          <div className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-white bg-white shadow-sm sm:h-11 sm:w-11">
            {!imageError && Boolean(alumni.avatarUrl) ? (
              <Image
                src={withBasePath(alumni.avatarUrl)}
                alt={alumni.name}
                fill
                priority={priority}
                unoptimized
                sizes="44px"
                className="object-cover object-[50%_20%]"
                onError={() => setFailedImageUrl(alumni.avatarUrl)}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-white text-xs font-bold text-[#3157A4]">
                {alumni.fallbackInitials || alumni.name.slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>
        </div>

        <div className="min-w-0">
          <h3
            className="truncate text-[11px] font-bold leading-tight text-[#14213D] sm:text-xs"
            title={alumni.name}
          >
            {alumni.name}
          </h3>
          <p
            className="mt-1 line-clamp-2 text-[9px] leading-tight text-slate-600 sm:text-[10px]"
            title={alumni.currentRole}
          >
            {alumni.currentRole}
          </p>
          {company && (
            <p className="mt-0.5 truncate text-[9px] font-bold leading-tight text-[#14213D] sm:text-[10px]" title={company}>
              {company}
            </p>
          )}
          {alumni.location && (
            <p className="mt-0.5 truncate text-[8px] leading-tight text-slate-500 sm:text-[9px]" title={alumni.location}>
              {alumni.location}
            </p>
          )}
        </div>

        <div className="mt-1.5 flex min-h-4 flex-wrap items-center gap-1">
          {mentorshipAreas.map((area) => (
            <span
              key={area}
              className="max-w-full truncate rounded-full bg-slate-100 px-1.5 py-0.5 text-[7px] leading-none text-slate-600 sm:text-[8px]"
              title={area}
            >
              {area}
            </span>
          ))}
          {alumni.mentorshipAvailable && (
            <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[7px] font-medium leading-none text-emerald-800 sm:text-[8px]">
              Open to mentor
            </span>
          )}
        </div>

        <div className="mt-auto flex gap-1 pt-2">
          <Link
            href={profileHref}
            className="inline-flex min-w-0 flex-1 items-center justify-center rounded-md bg-[#14213D] px-2 py-1.5 text-[9px] font-bold text-white transition-colors hover:bg-[#3157A4] sm:text-[10px]"
          >
            View profile
          </Link>
          <button
            type="button"
            onClick={() => onSelect?.(alumni)}
            aria-label={`Connect with ${alumni.name}`}
            className="inline-flex shrink-0 items-center justify-center rounded-md border border-slate-400 bg-white px-2 py-1.5 text-[9px] font-bold text-[#14213D] transition-colors hover:bg-slate-50 sm:text-[10px]"
          >
            Connect
          </button>
        </div>
      </div>
    </article>
  );
};
