"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlumniProfile } from "@/types/alumnex";
import { withBasePath } from "@/lib/basePath";
import { StarRatingBar } from "@/components/showcase/StarRatingBar";
import { getAlumniRatingSummary } from "@/lib/algorithms/scorecardAlgorithm";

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
  const { effectiveRating, eventCount } = getAlumniRatingSummary(
    alumni.starRating,
    alumni.participatedEvents
  );
  const isHomepageStar = effectiveRating >= 10;
  const isNewAlumnus = alumni.id.startsWith("custom-");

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
  const displayCompany = company || (storedCompany ? "Independent" : "");

  if (isDirectoryCard) {
    return (
      <Link
        href={profileHref}
        aria-label={`View profile of ${alumni.name}`}
        className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-[#DDE2EA] bg-white text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3157A4] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3157A4] focus-visible:ring-offset-2"
      >
        <div className={`relative h-14 w-full shrink-0 bg-gradient-to-r ${headerGradient}`}>
          <div className="flex h-full items-start justify-between gap-1 px-2 pt-2">
            <span
              title={domainLabel}
              className="max-w-[58%] min-w-0 truncate rounded-full bg-black/25 px-2 py-0.5 text-[10px] font-bold leading-tight text-white"
            >
              {domainLabel}
            </span>
            <span className="shrink-0 rounded-full bg-black/25 px-2 py-0.5 text-[10px] font-bold leading-tight text-white">
              Class of {batchYear}
            </span>
          </div>
        </div>

        <div className="relative z-10 -mt-8 ml-3 h-16 w-16 shrink-0 overflow-hidden rounded-full border-[3px] border-white bg-white shadow-sm">
          {!imageError && Boolean(alumni.avatarUrl) ? (
            <Image
              src={withBasePath(alumni.avatarUrl)}
              alt={alumni.name}
              width={64}
              height={64}
              loading="lazy"
              unoptimized
              sizes="64px"
              className="h-full w-full object-cover object-[50%_20%]"
              onError={() => setFailedImageUrl(alumni.avatarUrl)}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-white text-base font-bold text-[#3157A4]">
              {alumni.fallbackInitials || alumni.name.slice(0, 2).toUpperCase()}
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3 p-3">
          <h3
            className="line-clamp-2 text-[15px] font-bold leading-snug text-[#14213D]"
            title={alumni.name}
          >
            {alumni.name}
          </h3>
          <p
            className="line-clamp-2 text-[13px] leading-snug text-[#4A5568]"
            title={alumni.currentRole}
          >
            {alumni.currentRole}
          </p>
          {displayCompany && (
            <p
              className="truncate text-[13px] font-bold leading-snug text-[#14213D]"
              title={displayCompany}
            >
              {displayCompany}
            </p>
          )}
          {alumni.location && (
            <p
              className="truncate text-xs leading-snug text-[#6B7280]"
              title={alumni.location}
            >
              {alumni.location}
            </p>
          )}
        </div>
      </Link>
    );
  }

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        isDirectoryCard ? "min-h-[340px] sm:min-h-[360px]" : "min-h-[270px]"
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
          <div className="mb-1.5 flex flex-wrap items-center gap-1">
            <span
              className={`rounded-full border px-1.5 py-0.5 font-bold leading-none ${
                alumni.rank <= 3
                  ? "border-amber-300 bg-amber-100 text-amber-900"
                  : "border-slate-200 bg-slate-100 text-slate-700"
              } ${isDirectoryCard ? "text-[10px]" : "text-[8px]"}`}
            >
              #{alumni.rank}
            </span>
            {isNewAlumnus && (
              <span className={`rounded-full bg-blue-50 font-bold text-blue-800 ${isDirectoryCard ? "px-1.5 py-0.5 text-[9px]" : "px-1 py-0.5 text-[7px]"}`}>
                NEW
              </span>
            )}
            {isHomepageStar && (
              <span className={`rounded-full bg-amber-100 font-bold text-amber-900 ${isDirectoryCard ? "px-1.5 py-0.5 text-[9px]" : "px-1 py-0.5 text-[7px]"}`}>
                HOMEPAGE STAR
              </span>
            )}
          </div>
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
            <div className={`rounded-lg border border-amber-200 bg-amber-50/70 ${isDirectoryCard ? "p-2" : "p-1.5"}`}>
              <div className="mb-1 flex items-center justify-between gap-1">
                <span className={`font-semibold text-slate-700 ${isDirectoryCard ? "text-[10px]" : "text-[8px]"}`}>
                  Event Star Rating
                </span>
                <span className={`whitespace-nowrap rounded-full bg-white px-1.5 py-0.5 font-bold text-amber-900 ${isDirectoryCard ? "text-[9px]" : "text-[7px]"}`}>
                  {eventCount} {eventCount === 1 ? "Event Attended" : "Events Attended"}
                </span>
              </div>
              <StarRatingBar rating={effectiveRating} size="sm" />
            </div>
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
