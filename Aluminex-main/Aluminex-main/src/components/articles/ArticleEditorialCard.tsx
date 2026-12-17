"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Bookmark, Clock } from "lucide-react";
import { AlumniArticle } from "@/lib/adminDataStore";
import { withBasePath } from "@/lib/basePath";

interface ArticleEditorialCardProps {
  article: AlumniArticle;
  index: number;
  onSelect: (article: AlumniArticle) => void;
}

const cardGradients = [
  "linear-gradient(135deg, #5b4ac7 0%, #14213d 100%)",
  "linear-gradient(135deg, #0f766e 0%, #14213d 100%)",
  "linear-gradient(135deg, #a21d4f 0%, #252343 100%)",
  "linear-gradient(135deg, #2e7d45 0%, #14213d 100%)",
  "linear-gradient(135deg, #a4530b 0%, #252343 100%)",
  "linear-gradient(135deg, #3157a4 0%, #14213d 100%)",
];

export const ArticleEditorialCard: React.FC<ArticleEditorialCardProps> = ({
  article,
  index,
  onSelect,
}) => {
  const [isBookmarked, setIsBookmarked] = useState(false);

  return (
    <article className="group flex min-h-[270px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div
        className="relative h-[102px] shrink-0"
        style={{ background: cardGradients[index % cardGradients.length] }}
      >
        <span className="absolute left-2 top-2 max-w-[70%] rounded bg-white px-2 py-1 text-[10px] font-bold uppercase leading-none text-[#14213D]">
          {article.publishedDate}
        </span>
        <button
          type="button"
          onClick={() => setIsBookmarked((saved) => !saved)}
          aria-label={isBookmarked ? "Remove article bookmark" : "Bookmark article"}
          aria-pressed={isBookmarked}
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-md bg-white text-[#14213D] transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <Bookmark className={`h-4 w-4 ${isBookmarked ? "fill-current" : ""}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-2.5">
        <div className="flex-1">
          <p className="truncate text-[10px] font-bold uppercase tracking-[0.12em] text-[#3157A4]">
            {article.domain || "Alumni Research"}
          </p>
          <h2 className="mt-1 line-clamp-2 text-[13px] font-bold leading-snug text-[#14213D] group-hover:text-[#3157A4]">
            {article.title}
          </h2>
          <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-slate-600">
            {article.abstract}
          </p>
        </div>

        <div className="mt-2 border-t border-slate-200 pt-1.5">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <div className="relative h-5 w-5 shrink-0 overflow-hidden rounded-full bg-[#14213D]">
                <Image
                  src={withBasePath(article.authorAvatar || "/images/hero-campus.jpg")}
                  alt=""
                  fill
                  unoptimized
                  sizes="20px"
                  className="object-cover"
                />
              </div>
              <span className="truncate text-[9px] font-bold text-[#14213D]">
                {article.authorName}
              </span>
            </div>
            <span className="flex shrink-0 items-center gap-1 text-[9px] text-slate-500">
              <Clock className="h-2.5 w-2.5" />
              {article.readTime}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelect(article)}
            className="flex h-8 w-full items-center justify-center rounded-md bg-[#1554a5] text-[10px] font-extrabold uppercase tracking-wide text-white transition hover:bg-[#12488e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1554a5] focus-visible:ring-offset-2"
          >
            Read article <span aria-hidden="true" className="ml-1">›</span>
          </button>
        </div>
      </div>
    </article>
  );
};
