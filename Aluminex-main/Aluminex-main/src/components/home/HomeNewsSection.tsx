"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { SectionHeader } from "@/components/common/SectionHeader";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Newspaper } from "lucide-react";
import { NewsItem, getStoredNews, DEFAULT_PPGIT_NEWS } from "@/lib/adminDataStore";
import { fetchNewsFromSupabase } from "@/services/supabaseSync";
import { NewsCardTopStoriesTicker } from "@/components/news/NewsCardTopStoriesTicker";
import { NewsCardEditorialGrid } from "@/components/news/NewsCardEditorialGrid";
import { NewsArticleModal } from "@/components/news/NewsArticleModal";

export const HomeNewsSection: React.FC = () => {
  const [news, setNews] = useState<NewsItem[]>(DEFAULT_PPGIT_NEWS);
  const [selectedNewsModal, setSelectedNewsModal] = useState<NewsItem | null>(null);

  useEffect(() => {
    // 1. Initial cached news
    const cached = getStoredNews();
    if (cached.length > 0) {
      setNews(cached);
    }

    // 2. Fetch live news from database
    const loadNews = async () => {
      try {
        const live = await fetchNewsFromSupabase();
        if (live && live.length > 0) {
          setNews(live);
        }
      } catch (err) {
        console.warn("HomeNewsSection fetch error:", err);
      }
    };

    loadNews();
  }, []);

  return (
    <section className="py-12 sm:py-16 bg-[#F7F9FC] border-t border-slate-200 transition-colors relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative mb-6">
        {/* Section Header */}
        <SectionHeader
          label="Institutional Press Office"
          title="PPG Campus Gazette"
          summary="Stay updated with academic breakthroughs, placement records, endowment initiatives, and landmark milestones across PPG Institute of Technology."
          linkLabel="All Campus News"
          linkHref="/news"
        />
      </div>

      {/* NewsCard Pro Live Ticker Bar */}
      <div className="mb-6">
        <NewsCardTopStoriesTicker
          news={news}
          onSelectNews={(item) => setSelectedNewsModal(item)}
        />
      </div>

      {/* NewsCard Pro 3-Column Editorial Grid */}
      <NewsCardEditorialGrid
        news={news}
        onSelectNews={(item) => setSelectedNewsModal(item)}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative mt-8">
        {/* Bottom Banner with "For More Details" CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="w-full min-w-0 max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 hover:shadow-sm transition-shadow"
        >
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 min-w-0">
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-[#3157A4]/10 border border-[#3157A4]/20 flex items-center justify-center shrink-0">
                <Newspaper className="w-5 h-5 text-[#3157A4]" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <h4 className="text-sm sm:text-base font-bold text-[#14213D] leading-tight truncate">
                    Catch Up on the Complete PPG Campus Gazette
                  </h4>
                  <span className="shrink-0 rounded-full bg-[#16A6A0]/10 px-2 py-0.5 text-[10px] font-bold text-[#16A6A0] border border-[#16A6A0]/20">
                    Official
                  </span>
                </div>
                <p className="text-xs text-[#718096] line-clamp-1 leading-normal">
                  Read in-depth press releases, student achievements, faculty research, and alumni association resolutions.
                </p>
              </div>
            </div>

            <div className="shrink-0 w-full sm:w-auto self-center">
              <Link
                href="/news"
                className="flex sm:inline-flex w-full sm:w-auto items-center justify-center rounded-xl bg-[#14213D] hover:bg-[#3157A4] px-6 py-2.5 text-xs font-bold text-white active:scale-95 transition-all text-center shadow-xs"
              >
                <span>Browse All Dispatches</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Modal Reader */}
      <NewsArticleModal
        news={selectedNewsModal}
        isOpen={!!selectedNewsModal}
        onClose={() => setSelectedNewsModal(null)}
      />
    </section>
  );
};
