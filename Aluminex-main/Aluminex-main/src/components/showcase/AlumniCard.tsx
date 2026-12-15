"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlumniProfile } from "@/types/alumnex";
import { withBasePath } from "@/lib/basePath";
import { StarRatingBar } from "@/components/showcase/StarRatingBar";

interface AlumniCardProps {
  alumni: AlumniProfile;
  priority?: boolean;
  onSelect?: (alumni: AlumniProfile) => void;
  variant?: "compact" | "directory";
}

export const AlumniCard: React.FC<AlumniCardProps> = ({
  alumni,
  priority = false,
  onSelect,
  variant = "compact",
}) => {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const imageError = failedImageUrl === alumni.avatarUrl;
  const isDirectoryCard = variant === "directory";
  const starRating = Number.isFinite(alumni.starRating)
    ? Math.min(10, Math.max(0, alumni.starRating))
    : 0;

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
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        isDirectoryCard ? "min-h-[290px] sm:min-h-[310px]" : "min-h-[218px]"
      }`}
    >
      <div
        className={`relative shrink-0 bg-gradient-to-r ${headerGradient} ${
          isDirectoryCard ? "h-14 sm:h-16" : "h-12 sm:h-14"
        }`}
      >
        <span
          className={`absolute left-2 top-1 rounded-full bg-white/20 font-bold text-white ${
            isDirectoryCard
              ? "px-2 py-0.5 text-[10px] sm:text-[11px]"
              : "px-1.5 py-0.5 text-[8px] sm:text-[9px]"
          }`}
        >
          {domainLabel}
        </span>
        <span
          className={`absolute right-2 top-1.5 font-bold text-white ${
            isDirectoryCard ? "text-[10px] sm:text-[11px]" : "text-[8px] sm:text-[9px]"
          }`}
        >
          Class of {batchYear}
        </span>
      </div>

      <div
        className={`flex flex-1 flex-col ${
          isDirectoryCard ? "px-4 pb-4" : "px-2.5 pb-2.5"
        }`}
      >
        <div className={isDirectoryCard ? "-mt-7 mb-2" : "-mt-5 mb-1.5"}>
          <div
            className={`relative overflow-hidden rounded-full border-2 border-white bg-white shadow-sm ${
              isDirectoryCard ? "h-14 w-14 sm:h-16 sm:w-16" : "h-10 w-10 sm:h-11 sm:w-11"
            }`}
          >
            {!imageError && Boolean(alumni.avatarUrl) ? (
              <Image
                src={withBasePath(alumni.avatarUrl)}
                alt={alumni.name}
                fill
                priority={priority}
                unoptimized
                sizes={isDirectoryCard ? "64px" : "44px"}
                className="object-cover object-[50%_20%]"
                onError={() => setFailedImageUrl(alumni.avatarUrl)}
              />
            ) : (
              <div
                className={`flex h-full w-full items-center justify-center bg-white font-bold text-[#3157A4] ${
                  isDirectoryCard ? "text-base" : "text-xs"
                }`}
              >
                {alumni.fallbackInitials || alumni.name.slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>
        </div>

        <div className="min-w-0">
          <h3
            className={`truncate font-bold leading-tight text-[#14213D] ${
              isDirectoryCard ? "text-sm sm:text-base" : "text-[11px] sm:text-xs"
            }`}
            title={alumni.name}
          >
            {alumni.name}
          </h3>
          <p
            className={`mt-1 line-clamp-2 leading-snug text-slate-600 ${
              isDirectoryCard ? "text-xs sm:text-sm" : "text-[9px] sm:text-[10px]"
            }`}
            title={alumni.currentRole}
          >
            {alumni.currentRole}
          </p>
          {company && (
            <p
              className={`mt-0.5 truncate font-bold leading-snug text-[#14213D] ${
                isDirectoryCard ? "text-xs sm:text-sm" : "text-[9px] sm:text-[10px]"
              }`}
              title={company}
            >
              {company}
            </p>
          )}
          {alumni.location && (
            <p
              className={`mt-0.5 truncate leading-snug text-slate-500 ${
                isDirectoryCard ? "text-[10px] sm:text-xs" : "text-[8px] sm:text-[9px]"
              }`}
              title={alumni.location}
            >
              {alumni.location}
            </p>
          )}
          <div className={isDirectoryCard ? "mt-2" : "mt-1.5"}>
            <StarRatingBar rating={starRating} size="sm" />
          </div>
        </div>

        <div
          className={`flex flex-wrap items-center ${
            isDirectoryCard ? "mt-2 min-h-5 gap-1.5" : "mt-1.5 min-h-4 gap-1"
          }`}
        >
          {mentorshipAreas.map((area) => (
            <span
              key={area}
              className={`max-w-full truncate rounded-full bg-slate-100 leading-none text-slate-600 ${
                isDirectoryCard
                  ? "px-2 py-1 text-[9px] sm:text-[10px]"
                  : "px-1.5 py-0.5 text-[7px] sm:text-[8px]"
              }`}
              title={area}
            >
              {area}
            </span>
          ))}
          {alumni.mentorshipAvailable && (
            <span
              className={`rounded-full bg-emerald-50 font-medium leading-none text-emerald-800 ${
                isDirectoryCard
                  ? "px-2 py-1 text-[9px] sm:text-[10px]"
                  : "px-1.5 py-0.5 text-[7px] sm:text-[8px]"
              }`}
            >
              Open to mentor
            </span>
          )}
        </div>

        <div className={`mt-auto flex ${isDirectoryCard ? "gap-2 pt-3" : "gap-1 pt-2"}`}>
          <Link
            href={profileHref}
            className={`inline-flex min-w-0 flex-1 items-center justify-center rounded-md bg-[#14213D] font-bold text-white transition-colors hover:bg-[#3157A4] ${
              isDirectoryCard
                ? "px-3 py-2.5 text-xs sm:text-sm"
                : "px-2 py-1.5 text-[9px] sm:text-[10px]"
            }`}
          >
            View profile
          </Link>
          <button
            type="button"
            onClick={() => onSelect?.(alumni)}
            aria-label={`Connect with ${alumni.name}`}
            className={`inline-flex shrink-0 items-center justify-center rounded-md border border-slate-400 bg-white font-bold text-[#14213D] transition-colors hover:bg-slate-50 ${
              isDirectoryCard
                ? "px-3 py-2.5 text-xs sm:text-sm"
                : "px-2 py-1.5 text-[9px] sm:text-[10px]"
            }`}
          >
            Connect
          </button>
        </div>
      </div>
    </article>
  );
};
