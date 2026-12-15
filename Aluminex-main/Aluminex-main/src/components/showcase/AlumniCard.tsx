"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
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
}) => {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const imageError = failedImageUrl === alumni.avatarUrl;

  const profileHref = `/directory/${encodeURIComponent(alumni.id)}`;
  const designation = alumni.currentRole?.trim() || "";
  const storedCompany = alumni.company?.trim() || "";
  const company = ["independent", "independent / tech"].includes(storedCompany.toLowerCase())
    ? ""
    : storedCompany;
  const position = designation && company
    ? `${designation} at ${company}`
    : designation || company;

  return (
    <article className="group bg-white rounded-2xl border border-[#DDE2EA] shadow-[0_6px_24px_-12px_rgba(20,33,61,0.14)] hover:shadow-[0_16px_36px_-14px_rgba(20,33,61,0.24)] hover:-translate-y-1 transition-all duration-200 overflow-hidden flex flex-col h-full">
      {/* 1. Alumni Photograph */}
      <div className="relative aspect-[4/3] w-full bg-[#14213D]/5 overflow-hidden shrink-0">
        {!imageError && Boolean(alumni.avatarUrl) ? (
          <Image
            src={withBasePath(alumni.avatarUrl)}
            alt={alumni.name}
            fill
            priority={priority}
            unoptimized
            sizes="(max-width: 640px) 100vw, 320px"
            className="object-cover object-[50%_20%] group-hover:scale-105 transition-transform duration-500 ease-out"
            onError={() => setFailedImageUrl(alumni.avatarUrl)}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#14213D] to-[#3157A4] text-white font-extrabold text-4xl tracking-tight">
            {alumni.fallbackInitials || alumni.name.slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>

      {/* 2. Alumni Name + 3. Current Professional Position/Designation + 4. View Profile Button */}
      <div className="p-5 flex flex-col flex-1 justify-between gap-4">
        <div className="min-w-0">
          <h3
            className="text-lg font-bold text-[#14213D] leading-snug line-clamp-2"
            title={alumni.name}
          >
            {alumni.name}
          </h3>
          <p
            className="mt-1.5 break-words text-sm font-medium text-[#4A5568]"
            title={position}
          >
            {position}
          </p>
        </div>

        <Link
          href={profileHref}
          className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-[#14213D] hover:bg-[#3157A4] text-white text-xs sm:text-sm font-bold transition-colors"
        >
          <span>View Profile</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </article>
  );
};
