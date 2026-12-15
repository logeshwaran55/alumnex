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

  return (
    <article className="group flex h-full min-h-[238px] flex-col overflow-hidden rounded-2xl border border-[#DCE5F5] bg-white shadow-[0_8px_24px_-15px_rgba(20,33,61,0.28)] transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_18px_36px_-16px_rgba(49,87,164,0.3)]">
      {/* 1. Alumni Photograph */}
      <div className="relative aspect-[1.82] w-full shrink-0 overflow-hidden bg-[#E8EEF9]">
        {!imageError && Boolean(alumni.avatarUrl) ? (
          <Image
            src={withBasePath(alumni.avatarUrl)}
            alt={alumni.name}
            fill
            priority={priority}
            unoptimized
            sizes="(max-width: 640px) 100vw, 320px"
            className="object-cover object-[50%_24%] transition-transform duration-500 ease-out group-hover:scale-105"
            onError={() => setFailedImageUrl(alumni.avatarUrl)}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#14213D] to-[#3157A4] text-white font-extrabold text-4xl tracking-tight">
            {alumni.fallbackInitials || alumni.name.slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>

      {/* 2. Alumni Name + 3. Current Professional Position/Designation + 4. View Profile Button */}
      <div className="flex flex-1 flex-col justify-between gap-2.5 px-3.5 py-3">
        <div className="min-w-0">
          <h3
            className="line-clamp-2 text-[14px] font-bold leading-[1.25] text-[#14213D]"
            title={alumni.name}
          >
            {alumni.name}
          </h3>
          <p
            className="mt-1.5 line-clamp-2 text-[11px] font-medium leading-[1.35] text-[#52627B]"
            title={alumni.currentRole}
          >
            {alumni.currentRole}
          </p>
        </div>

        <Link
          href={profileHref}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#14213D] px-3 py-1.5 text-[11px] font-bold text-white shadow-[0_3px_8px_-4px_rgba(20,33,61,0.55)] transition-colors hover:bg-[#3157A4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          <span>View Profile</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </article>
  );
};
