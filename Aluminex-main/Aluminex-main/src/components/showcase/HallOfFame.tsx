"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlumniProfile } from "@/types/alumnex";
import { withBasePath } from "@/lib/basePath";

interface HallOfFameProps {
  honourees: AlumniProfile[];
}

function getFieldColor(domain: string): string {
  const field = domain.toLowerCase();
  if (field.includes("ai")) return "#4338CA";
  if (field.includes("fintech")) return "#0F766E";
  if (field.includes("automotive")) return "#166534";
  if (field.includes("healthcare")) return "#BE185D";
  if (field.includes("pharma")) return "#9A3412";
  if (field.includes("saas")) return "#1D4ED8";
  return "#3157A4";
}

function HallOfFameCard({ alumni }: { alumni: AlumniProfile }) {
  const [imageFailed, setImageFailed] = useState(false);
  const fieldColor = getFieldColor(alumni.domain || "");
  const profileHref = `/directory/${encodeURIComponent(alumni.id)}`;
  const storedCompany = alumni.company?.trim() || "";
  const company = ["independent", "independent / tech"].includes(storedCompany.toLowerCase())
    ? ""
    : storedCompany;
  const roleAndCompany = [alumni.currentRole?.trim(), company]
    .filter(Boolean)
    .join(", ");

  return (
    <Link
      href={profileHref}
      className="flex min-w-0 items-center gap-4 rounded-xl border border-[#FCA311] bg-[#1D2F57] p-[18px] text-white transition-colors hover:bg-[#243B6B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCA311]"
    >
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-white">
        {alumni.avatarUrl && !imageFailed ? (
          <Image
            src={withBasePath(alumni.avatarUrl)}
            alt=""
            fill
            sizes="64px"
            unoptimized
            className="object-cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-full w-full items-center justify-center text-[22px] font-bold"
            style={{
              color: fieldColor,
              fontFamily: '"Space Grotesk", var(--font-body)',
            }}
          >
            {alumni.fallbackInitials || alumni.name.slice(0, 2).toUpperCase()}
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-1">
        <span className="w-fit rounded-full bg-[#FCA311] px-2.5 py-[3px] text-xs font-bold text-[#14213D]">
          10/10
        </span>
        <span className="truncate text-[17px] font-bold text-white" title={alumni.name}>
          {alumni.name}
        </span>
        <span className="line-clamp-2 text-sm text-[#D5DBE8]" title={roleAndCompany}>
          {roleAndCompany}
        </span>
      </div>
    </Link>
  );
}

export function HallOfFame({ honourees }: HallOfFameProps) {
  return (
    <section
      id="alumni-hall-of-fame"
      aria-labelledby="alumni-hall-of-fame-title"
      className="mx-auto w-full max-w-[1152px] px-4 sm:px-6"
    >
      <div className="flex flex-col gap-5 rounded-2xl bg-[#14213D] p-4 text-white sm:p-7">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#FCA311]">
              PERFECT 10/10 RATING
            </p>
            <h2
              id="alumni-hall-of-fame-title"
              className="mt-1 text-[30px] font-bold leading-tight text-white"
              style={{ fontFamily: '"Space Grotesk", var(--font-body)' }}
            >
              Alumni Hall of Fame
            </h2>
            <p className="mt-1.5 text-sm text-[#D5DBE8]">
              Graduates who earned the highest distinction on Alumnex.
            </p>
          </div>
          <a
            href="#alumni-hall-of-fame-cards"
            className="font-bold text-[#FCA311] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FCA311]"
          >
            View all honourees →
          </a>
        </header>

        <div id="alumni-hall-of-fame-cards">
          {honourees.length > 0 ? (
            <div
              className="grid gap-4"
              style={{
                gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))",
              }}
            >
              {honourees.map((alumni) => (
                <HallOfFameCard key={alumni.id} alumni={alumni} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#D5DBE8]">
              Honourees will appear here when they earn a 10/10 rating.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
