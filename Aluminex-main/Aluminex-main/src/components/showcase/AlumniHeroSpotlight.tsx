"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { AlumniProfile } from "@/types/alumnex";
import { getAlumniRatingSummary } from "@/lib/algorithms/scorecardAlgorithm";
import { withBasePath } from "@/lib/basePath";
import { INSTITUTION_ALUMNI_PROFILES } from "@/data/institutionAlumni";

const ALUMNI_NETWORK_STATS = [
  { value: "12,500+", label: "graduates" },
  { value: "38+", label: "countries" },
  { value: "500+", label: "companies" },
];

const AVATAR_POSITIONS = [
  "left-[50%] top-[51%] h-[68px] w-[68px] sm:top-[50%] sm:h-[88px] sm:w-[88px]",
  "left-[17%] top-[23%] h-[50px] w-[50px] sm:left-[13%] sm:top-[19%] sm:h-[60px] sm:w-[60px]",
  "left-[83%] top-[23%] h-[50px] w-[50px] sm:left-[84%] sm:top-[20%] sm:h-[60px] sm:w-[60px]",
  "left-[17%] top-[76%] h-[50px] w-[50px] sm:left-[18%] sm:top-[70%] sm:h-[58px] sm:w-[58px]",
  "left-[83%] top-[76%] h-[52px] w-[52px] sm:left-[82%] sm:top-[70%] sm:h-[64px] sm:w-[64px]",
  "left-[50%] top-[9%] h-[48px] w-[48px] sm:top-[10%] sm:h-[52px] sm:w-[52px]",
  "left-[50%] top-[90%] h-[56px] w-[56px]",
  "left-[6%] top-[47%] h-[48px] w-[48px]",
  "left-[94%] top-[47%] h-[52px] w-[52px]",
  "left-[68%] top-[90%] h-[48px] w-[48px]",
];

const getEffectiveRating = (alumni: AlumniProfile) =>
  getAlumniRatingSummary(alumni.starRating, alumni.participatedEvents).effectiveRating;

const sortByRating = (a: AlumniProfile, b: AlumniProfile) => {
  const aRating = getEffectiveRating(a);
  const bRating = getEffectiveRating(b);
  const aIsTenStar = aRating >= 10;
  const bIsTenStar = bRating >= 10;
  if (aIsTenStar !== bIsTenStar) return aIsTenStar ? -1 : 1;
  return bRating - aRating;
};

const NetworkAvatar: React.FC<{
  alumni: AlumniProfile;
  index: number;
  prefersReducedMotion: boolean;
}> = ({ alumni, index, prefersReducedMotion }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const role = alumni.currentRole || "Alumnus";
  const company = alumni.company || "PPG Alumni Network";
  const initials = alumni.fallbackInitials || alumni.name.slice(0, 2).toUpperCase();

  return (
    <motion.div
      className={`group absolute z-10 -translate-x-1/2 -translate-y-1/2 ${AVATAR_POSITIONS[index]} ${
        index >= 6 ? "hidden sm:block" : ""
      }`}
      animate={prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
      transition={{
        duration: 3.2,
        repeat: prefersReducedMotion ? 0 : Infinity,
        ease: "easeInOut",
        delay: (index % 4) * 0.3,
      }}
    >
      <button
        type="button"
        aria-label={`${alumni.name}, ${role} at ${company}`}
        className={`h-full w-full rounded-full bg-white p-1 shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCA311] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14213D] ${
          index === 0 ? "ring-2 ring-[#FCA311]" : ""
        }`}
      >
        <span className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-white text-sm font-bold text-[#14213D]">
          {alumni.avatarUrl && !imageFailed ? (
            <Image
              src={withBasePath(alumni.avatarUrl)}
              alt={alumni.name}
              fill
              loading="lazy"
              unoptimized
              sizes="88px"
              className="object-cover object-top"
              onError={() => setImageFailed(true)}
            />
          ) : (
            initials
          )}
        </span>
      </button>

      <div className="pointer-events-none absolute left-1/2 top-full z-30 mt-2 w-48 -translate-x-1/2 rounded-lg border border-[#DDE2EA] bg-white p-3 text-left opacity-0 shadow-xl transition-opacity group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100">
        <p className="text-xs font-bold text-[#14213D]">{alumni.name}</p>
        <p className="mt-1 text-[11px] leading-snug text-[#4A5568]">
          {role}, {company}
        </p>
        <Link
          href={`/directory/${encodeURIComponent(alumni.id)}`}
          className="mt-2 inline-flex min-h-8 items-center text-xs font-bold text-[#14213D] underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3157A4]"
        >
          View profile →
        </Link>
      </div>
    </motion.div>
  );
};

interface AlumniHeroSpotlightProps {
  alumniList?: AlumniProfile[];
}

export const AlumniHeroSpotlight: React.FC<AlumniHeroSpotlightProps> = ({
  alumniList = [],
}) => {
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = prefersReducedMotion !== false;
  const profiles = alumniList.length > 0 ? alumniList : INSTITUTION_ALUMNI_PROFILES;
  const networkAlumni = useMemo(() => {
    const uniqueProfiles = Array.from(new Map(profiles.map((profile) => [profile.id, profile])).values());
    const featured = uniqueProfiles.filter((profile) => profile.featured).sort(sortByRating);
    const remaining = uniqueProfiles.filter((profile) => !profile.featured).sort(sortByRating);
    return [...featured, ...remaining].slice(0, 10);
  }, [profiles]);

  const scrollToDirectory = () => {
    document.getElementById("directory-search")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <section className="bg-white py-6 sm:py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-2xl bg-[#14213D] p-6 text-white sm:p-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="flex flex-col items-start">
            <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-[#FCA311]">
              GLOBAL REACH
            </p>
            <h1
              className="mt-2 text-[44px] font-bold leading-[1.1] tracking-tight text-white"
              style={{ fontFamily: '"Space Grotesk", var(--font-body)' }}
            >
              Alumni Network
            </h1>
            <p className="mt-3 text-lg text-[#D5DBE8]">
              Our alumni, across the world
            </p>

            <div className="mt-6 grid w-full grid-cols-3 divide-x divide-white/25">
              {ALUMNI_NETWORK_STATS.map((stat) => (
                <div key={stat.label} className="px-2 first:pl-0 last:pr-0 sm:px-4">
                  <p className="whitespace-nowrap text-[22px] font-bold leading-tight text-white sm:text-[28px]">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-[#D5DBE8] sm:text-sm">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex w-full flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={scrollToDirectory}
                className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[#FCA311] px-5 py-3 text-sm font-bold text-[#14213D] transition-colors hover:bg-[#e5920e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#14213D] sm:w-auto"
              >
                Explore the directory
              </button>
              <Link
                href="/directory/create"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-white px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCA311] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14213D] sm:w-auto"
              >
                Add your profile
              </Link>
            </div>
          </div>

          <div className="relative mx-auto aspect-[5/4] w-full max-w-[480px] sm:aspect-[5/4]">
            <svg
              viewBox="0 0 400 320"
              preserveAspectRatio="none"
              aria-hidden="true"
              focusable="false"
              className="absolute inset-0 h-full w-full"
            >
              <g fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1">
                <path d="M200 160 L52 74 M200 160 L332 74 M200 160 L68 243 M200 160 L332 243 M200 160 L200 30" />
                <path className="hidden sm:block" d="M200 160 L200 288 M200 160 L24 150 M200 160 L376 150 M200 160 L272 288 M52 74 L200 30 M332 74 L376 150" />
              </g>
            </svg>
            {networkAlumni.map((alumni, index) => (
              <NetworkAvatar
                key={alumni.id}
                alumni={alumni}
                index={index}
                prefersReducedMotion={reduceMotion}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
