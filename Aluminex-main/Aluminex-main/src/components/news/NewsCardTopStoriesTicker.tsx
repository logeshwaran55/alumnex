"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { NewsItem } from "@/lib/adminDataStore";
import { withBasePath } from "@/lib/basePath";
import { selectTickerItems } from "@/lib/newsLayout";
import { useNewsSettings } from "@/lib/newsSettings";

interface NewsCardTopStoriesTickerProps {
  news: NewsItem[];
  onSelectNews?: (item: NewsItem) => void;
}

export const NewsCardTopStoriesTicker: React.FC<NewsCardTopStoriesTickerProps> = ({
  news: allNews,
  onSelectNews,
}) => {
  const news = React.useMemo(() => selectTickerItems(allNews), [allNews]);
  const settings = useNewsSettings();
  const [isPaused, setIsPaused] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  if (!settings.showTicker || !news || news.length === 0) return null;

  // Ensure enough items to fill any viewport width
  const baseList = news.length < 5 ? [...news, ...news] : news;
  // Two identical halves for a seamless 0% -> -50% translateX loop
  const displayItems = [...baseList, ...baseList];

  return (
    <div className="w-full bg-[#EAECEF] dark:bg-slate-900/90 border-y border-slate-200 dark:border-slate-800 overflow-hidden select-none">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 flex items-center h-11">
        {/* Slanted Top Stories Badge */}
        <div className="relative z-10 shrink-0 flex items-center h-full">
          <div
            className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold text-xs uppercase tracking-wider pl-3 pr-6 h-full flex items-center gap-2 shadow-2xs border-r border-slate-200/60 dark:border-slate-700"
            style={{
              clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 100%, 0 100%)",
            }}
          >
            {/* Pulsing Live Red Dot */}
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-600" />
            </span>
            <span className="whitespace-nowrap font-extrabold text-[11px] sm:text-xs">
              {settings.tickerLabel}
            </span>
          </div>
        </div>

        {/* Ticker Stream Container */}
        <div
          ref={scrollRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="flex-1 overflow-hidden relative h-full flex items-center ml-2 group"
        >
          {/* Subtle fade edges */}
          <div className="absolute left-0 top-0 bottom-0 w-4 bg-gradient-to-r from-[#EAECEF] dark:from-slate-900/90 to-transparent z-1 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#EAECEF] dark:from-slate-900/90 to-transparent z-1 pointer-events-none" />

          {/* Infinite Marquee Content with Persistent Animation & Seamless Pause */}
          <div
            className="animate-marquee flex items-center gap-8 whitespace-nowrap will-change-transform group-hover:[animation-play-state:paused]"
            style={{
              animationDuration: `${Math.max(28, baseList.length * 8)}s`,
              animationPlayState: isPaused ? "paused" : "running",
            }}
          >
            {displayItems.map((item, idx) => (
              <button
                key={`${item.id}-${idx}`}
                onClick={() => onSelectNews?.(item)}
                className="inline-flex items-center gap-2 group/item cursor-pointer text-left focus:outline-hidden shrink-0"
              >
                <div className="relative w-6 h-6 rounded overflow-hidden shrink-0 bg-slate-200 border border-slate-300 dark:border-slate-700">
                  <Image
                    src={withBasePath(item.imageUrl || "/images/ppg-tech-campus.jpg")}
                    alt={item.title}
                    fill
                    sizes="24px"
                    className="object-cover group-hover/item:scale-110 transition-transform duration-300"
                  />
                </div>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover/item:text-[#892C30] dark:group-hover/item:text-amber-400 transition-colors line-clamp-1 max-w-[280px] sm:max-w-[420px] truncate">
                  {item.tickerText || item.title}
                </span>
                <span className="text-slate-400 text-xs select-none">/</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

