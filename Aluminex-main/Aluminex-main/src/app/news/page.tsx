"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MarqueeTicker } from "@/components/common/MarqueeTicker";
import { GlobalSearchModal } from "@/components/modals/GlobalSearchModal";
import { CategoryContentBar } from "@/components/common/CategoryContentBar";
import { JoinAlumnexModal } from "@/components/modals/JoinAlumnexModal";
import { SubmitTributeModal } from "@/components/modals/SubmitTributeModal";
import { NewsCardTopStoriesTicker } from "@/components/news/NewsCardTopStoriesTicker";
import { NewsCardEditorialGrid } from "@/components/news/NewsCardEditorialGrid";
import { NewsArticleModal } from "@/components/news/NewsArticleModal";
import { useNewsSettings } from "@/lib/newsSettings";
import { Newspaper, Calendar, ArrowRight, ShieldCheck, Sparkles, Building2, User } from "lucide-react";
import { motion } from "framer-motion";
import { getStoredNews, saveStoredNews, DATA_SYNC_EVENT, NewsItem, DEFAULT_PPGIT_NEWS } from "@/lib/adminDataStore";
import { fetchNewsFromSupabase, subscribeToTableUpdates } from "@/services/supabaseSync";
import { withBasePath } from "@/lib/basePath";

export default function NewsPage() {
  const settings = useNewsSettings();
  const [newsList, setNewsList] = useState<NewsItem[]>(DEFAULT_PPGIT_NEWS);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isSubmitTributeOpen, setIsSubmitTributeOpen] = useState(false);
  const [selectedNewsModal, setSelectedNewsModal] = useState<NewsItem | null>(null);

  useEffect(() => {
    const cached = getStoredNews();
    if (cached.length > 0) setNewsList(cached);

    const loadLive = async () => {
      const live = await fetchNewsFromSupabase();
      if (live && live.length > 0) {
        setNewsList(live);
        saveStoredNews(live);
      }
    };

    loadLive();

    const unsub = subscribeToTableUpdates("news_items", () => loadLive());

    const handleSync = () => {
      setNewsList(getStoredNews());
    };

    window.addEventListener(DATA_SYNC_EVENT, handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      unsub();
      window.removeEventListener(DATA_SYNC_EVENT, handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  return (
    <main className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenWriteTribute={() => setIsSubmitTributeOpen(true)}
        onOpenJoinModal={() => setIsJoinModalOpen(true)}
      />

      {/* ============================================================ */}
      {/* 1. INSTITUTIONAL GAZETTE MASTHEAD & ACCREDITATION BANNER     */}
      {/* ============================================================ */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Left Masthead Branding */}
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#892C30]/10 text-[#892C30] text-[11px] font-extrabold uppercase tracking-widest mb-1.5">
                <Newspaper className="w-3.5 h-3.5" />
                <span>{settings.pageBadge}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight font-display">
                {settings.pageTitle}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                {settings.pageSubtitle}
              </p>
              <div className="mt-3">
                <CategoryContentBar category="news" addLabel="Share News" />
              </div>
            </div>

            {/* Right Accreditation Callout Banner (Matching NewsCard Pro Banner Area) */}
            {settings.showBanner && (
            <div className="w-full lg:w-auto">
              <div className="rounded-xl p-3.5 sm:p-4 bg-gradient-to-r from-[#111827] via-[#0F766E] to-[#0D9488] text-white shadow-sm flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center shrink-0 border border-white/20">
                    <ShieldCheck className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-amber-200">
                      {settings.bannerLabel}
                    </div>
                    <div className="text-xs sm:text-sm font-extrabold leading-tight">
                      {settings.bannerTitle}
                    </div>
                    <div className="text-[11px] text-white/80 hidden sm:block mt-0.5">
                      {settings.bannerText}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            )}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 2. TOP STORIES TICKER BAR (NewsCard Pro Slanted Live Marquee) */}
      {/* ============================================================ */}
      <NewsCardTopStoriesTicker
        news={newsList}
        onSelectNews={(item) => setSelectedNewsModal(item)}
      />

      {/* ============================================================ */}
      {/* 3. NEWSCARD PRO 3-COLUMN EDITORIAL PUBLICATION GRID          */}
      {/* ============================================================ */}
      <section className="py-8 bg-slate-50/70 border-b border-slate-200 flex-1">
        <NewsCardEditorialGrid
          news={newsList}
          onSelectNews={(item) => setSelectedNewsModal(item)}
        />
      </section>

      {/* Infinite Real-Time Achievement Marquee Ticker */}
      <MarqueeTicker />

      {/* Footer */}
      <Footer />

      {/* Interactive News Article Modal Reader */}
      <NewsArticleModal
        news={selectedNewsModal}
        isOpen={!!selectedNewsModal}
        onClose={() => setSelectedNewsModal(null)}
      />

      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectAlumni={() => {}}
        onSelectCollege={() => {}}
      />

      <JoinAlumnexModal
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
      />

      <SubmitTributeModal
        isOpen={isSubmitTributeOpen}
        onClose={() => setIsSubmitTributeOpen(false)}
        onTributeAdded={() => {}}
      />
    </main>
  );
}
