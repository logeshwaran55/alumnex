"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Bookmark, Clock } from "lucide-react";
import { AlumniArticle } from "@/lib/adminDataStore";
import { withBasePath } from "@/lib/basePath";

interface ArticleEditorialCardProps {
  article: AlumniArticle;
  onSelect: (article: AlumniArticle) => void;
}

export const getArticleAccentColor = (domain: string) => {
  const value = domain.toLowerCase();
  if (value.includes("deeptech") || value.includes("ai")) return "#5B49C2";
  if (value.includes("fintech") || value.includes("finance")) return "#0B6E69";
  if (value.includes("health")) return "#A81F52";
  if (value.includes("entrepreneur")) return "#2F7D32";
  if (value.includes("engineering") || value.includes("automotive")) return "#2F7D32";
  return "#A8570A";
};

export const getArticleGradient = (domain: string) => {
  const value = domain.toLowerCase();
  if (value.includes("deeptech") || value.includes("ai")) {
    return "linear-gradient(135deg, #5b4ac7 0%, #14213d 100%)";
  }
  if (value.includes("fintech") || value.includes("finance")) {
    return "linear-gradient(135deg, #0f766e 0%, #14213d 100%)";
  }
  if (value.includes("health")) {
    return "linear-gradient(135deg, #a21d4f 0%, #252343 100%)";
  }
  if (value.includes("entrepreneur")) {
    return "linear-gradient(135deg, #2e7d45 0%, #14213d 100%)";
  }
  if (value.includes("engineering") || value.includes("automotive")) {
    return "linear-gradient(135deg, #2e7d45 0%, #14213d 100%)";
  }
  return "linear-gradient(135deg, #a4530b 0%, #252343 100%)";
};

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || "")
    .join("")
    .toUpperCase();

const AuthorAvatar: React.FC<{ article: AlumniArticle }> = ({ article }) => (
  <div
    className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#14213D] text-[9px] font-bold text-white"
  >
    {article.authorAvatar ? (
      <Image
        src={withBasePath(article.authorAvatar)}
        alt=""
        width={24}
        height={24}
        loading="lazy"
        unoptimized
        sizes="24px"
        className="h-full w-full object-cover"
      />
    ) : (
      getInitials(article.authorName)
    )}
  </div>
);

export const ArticleEditorialCard: React.FC<ArticleEditorialCardProps> = ({
  article,
  onSelect,
}) => {
  const [isBookmarked, setIsBookmarked] = useState(false);

  return (
    <article className="group flex h-full min-h-[216px] min-w-0 flex-col overflow-hidden rounded-lg border border-[#DDE2EA] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div
        className="relative h-[72px] w-full shrink-0"
        style={{ background: getArticleGradient(article.domain || "") }}
      >
        <span className="absolute left-2 top-2 max-w-[70%] truncate rounded bg-white px-1.5 py-1 text-[9px] font-bold uppercase text-[#14213D]">
          {article.publishedDate}
        </span>
        <button
          type="button"
          onClick={() => setIsBookmarked((saved) => !saved)}
          aria-label={isBookmarked ? "Remove article bookmark" : "Bookmark article"}
          aria-pressed={isBookmarked}
          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded bg-white text-[#14213D] transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14213D] focus-visible:ring-offset-2"
        >
          <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? "fill-current" : ""}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-2.5">
        <p
          className="truncate text-[9px] font-bold uppercase tracking-[0.1em]"
          style={{ color: getArticleAccentColor(article.domain || "") }}
        >
          {article.domain || "Alumni Research"}
        </p>
        <h2
          className="mt-1 line-clamp-2 text-xs font-bold leading-snug text-[#14213D] group-hover:text-[#3157A4]"
          title={article.title}
        >
          {article.title}
        </h2>
        <p
          className="mt-1.5 line-clamp-2 text-[10px] leading-relaxed text-[#4A5568]"
          title={article.abstract}
        >
          {article.abstract}
        </p>

        <div className="mt-auto pt-2">
          <div className="mb-2 flex min-w-0 items-center justify-between gap-1.5 border-t border-[#DDE2EA] pt-2">
            <div className="flex min-w-0 items-center gap-2">
              <AuthorAvatar article={article} />
              <span className="truncate text-[9px] font-bold text-[#14213D]" title={article.authorName}>
                {article.authorName}
              </span>
            </div>
            <span className="flex shrink-0 items-center gap-1 text-[9px] text-[#4A5568]">
              <Clock className="h-3 w-3" />
              {article.readTime}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelect(article)}
            className="flex h-8 w-full items-center justify-center rounded-md bg-[#1554A5] text-[10px] font-extrabold uppercase tracking-wide text-white transition hover:bg-[#12488E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1554A5] focus-visible:ring-offset-2"
          >
            Read article <span aria-hidden="true" className="ml-1">›</span>
          </button>
        </div>
      </div>
    </article>
  );
};
