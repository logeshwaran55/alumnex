"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { SectionHeader } from "@/components/common/SectionHeader";
import { motion } from "framer-motion";
import {
  Download,
  BookOpen,
} from "lucide-react";
import { AlumniArticle, getStoredArticles, DEFAULT_PPGIT_ARTICLES, DATA_SYNC_EVENT } from "@/lib/adminDataStore";
import { fetchArticlesFromSupabase } from "@/services/supabaseSync";
import { NeobrutalistArticleCard } from "@/components/articles/NeobrutalistArticleCard";
import { ArticleReaderModal } from "@/components/modals/ArticleReaderModal";

export const HomeArticlesSection: React.FC = () => {
  const [articles, setArticles] = useState<AlumniArticle[]>(() =>
    DEFAULT_PPGIT_ARTICLES.filter((a) => !a.approvalStatus || a.approvalStatus === "approved").slice(0, 3)
  );
  const [selectedArticle, setSelectedArticle] = useState<AlumniArticle | null>(null);

  useEffect(() => {
    // 1. Initial cached articles
    const cached = getStoredArticles().filter(
      (a) => !a.approvalStatus || a.approvalStatus === "approved"
    );
    if (cached.length > 0) {
      setArticles(cached.slice(0, 3));
    }

    // 2. Fetch live articles from database
    const loadArticles = async () => {
      try {
        const live = await fetchArticlesFromSupabase(undefined, "approved");
        if (live && live.length > 0) {
          setArticles(live.slice(0, 3));
        }
      } catch (err) {
        console.warn("HomeArticlesSection fetch error:", err);
      }
    };

    loadArticles();

    const handleSync = () => {
      const list = getStoredArticles().filter(
        (a) => !a.approvalStatus || a.approvalStatus === "approved"
      );
      if (list.length > 0) {
        setArticles(list.slice(0, 3));
      }
    };

    window.addEventListener(DATA_SYNC_EVENT, handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener(DATA_SYNC_EVENT, handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  return (
    <section className="py-14 sm:py-20 bg-white border-t border-slate-200 transition-colors relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header */}
        <SectionHeader
          label="Technical Whitepapers & Research"
          title="Alumni Articles"
          summary="In-depth engineering chronicles, AI model quantization benchmarks, and microservice architectures authored by PPG graduates across global technology centers."
          linkLabel="Read All Articles"
          linkHref="/articles"
        />

        {/* 3 Featured Neobrutalist Articles Grid (Authentic Framer Clone) */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {articles.map((art, idx) => (
            <NeobrutalistArticleCard
              key={art.id || idx}
              article={art}
              index={idx}
              onSelect={(article) => setSelectedArticle(article)}
            />
          ))}
        </div>

        {/* Bottom Banner with "For More Details" CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="mt-8 w-full min-w-0 max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-[#F7F9FC] p-4 sm:p-5 hover:shadow-sm transition-shadow"
        >
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 min-w-0">
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                <Download className="w-5 h-5 text-[#3157A4]" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <h4 className="text-sm sm:text-base font-bold text-[#14213D] leading-tight truncate">
                    Explore the Complete PPG Alumni Research Archive
                  </h4>
                  <span className="shrink-0 rounded-full bg-[#16A6A0]/10 px-2 py-0.5 text-[10px] font-bold text-[#16A6A0] border border-[#16A6A0]/20">
                    Verified
                  </span>
                </div>
                <p className="text-xs text-[#718096] line-clamp-1 leading-normal">
                  Access full PDF downloads, architectural diagrams, and peer-reviewed software blueprints.
                </p>
              </div>
            </div>

            <div className="shrink-0 w-full sm:w-auto self-center">
              <Link
                href="/articles"
                className="flex sm:inline-flex w-full sm:w-auto items-center justify-center rounded-xl bg-[#14213D] hover:bg-[#3157A4] px-6 py-2.5 text-xs font-bold text-white active:scale-95 transition-all text-center cursor-pointer shadow-xs"
              >
                <span>For More Details</span>
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Complete Technical Article Reader Modal */}
        <ArticleReaderModal
          article={selectedArticle}
          onClose={() => setSelectedArticle(null)}
        />
      </div>
    </section>
  );
};
