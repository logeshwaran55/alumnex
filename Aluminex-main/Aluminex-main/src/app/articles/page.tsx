"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ArticlesHeroSection } from "@/components/articles/ArticlesHeroSection";
import { NeobrutalistArticleCard } from "@/components/articles/NeobrutalistArticleCard";
import { ArticleReaderModal } from "@/components/modals/ArticleReaderModal";
import { SubmitArticleModal } from "@/components/modals/SubmitArticleModal";
import { GlobalSearchModal } from "@/components/modals/GlobalSearchModal";
import { JoinAlumnexModal } from "@/components/modals/JoinAlumnexModal";
import { SubmitTributeModal } from "@/components/modals/SubmitTributeModal";
import { BookOpen, FileText } from "lucide-react";
import { getStoredArticles, saveStoredArticles, DATA_SYNC_EVENT, AlumniArticle, DEFAULT_PPGIT_ARTICLES } from "@/lib/adminDataStore";
import { fetchArticlesFromSupabase, subscribeToTableUpdates } from "@/services/supabaseSync";

export default function ArticlesPage() {
  const [articlesList, setArticlesList] = useState<AlumniArticle[]>(() =>
    DEFAULT_PPGIT_ARTICLES.filter((a) => !a.approvalStatus || a.approvalStatus === "approved")
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isSubmitTributeOpen, setIsSubmitTributeOpen] = useState(false);
  const [isSubmitArticleOpen, setIsSubmitArticleOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<AlumniArticle | null>(null);

  useEffect(() => {
    const cached = getStoredArticles().filter(
      (a) => !a.approvalStatus || a.approvalStatus === "approved"
    );
    if (cached.length > 0) setArticlesList(cached);

    const loadLive = async () => {
      const live = await fetchArticlesFromSupabase(undefined, "approved");
      if (live && live.length > 0) {
        setArticlesList(live);
        saveStoredArticles(live);
      }
    };

    loadLive();

    const unsub = subscribeToTableUpdates("alumni_articles", () => loadLive());

    const handleSync = () => {
      const list = getStoredArticles().filter(
        (a) => !a.approvalStatus || a.approvalStatus === "approved"
      );
      setArticlesList(list);
    };

    window.addEventListener(DATA_SYNC_EVENT, handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      unsub();
      window.removeEventListener(DATA_SYNC_EVENT, handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  const filteredArticles = useMemo(() => {
    let list = [...articlesList];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.abstract.toLowerCase().includes(q) ||
          a.authorName.toLowerCase().includes(q)
      );
    }
    return list;
  }, [articlesList, searchQuery]);

  return (
    <main className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#202938]">
      <Header
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenWriteTribute={() => setIsSubmitTributeOpen(true)}
        onOpenJoinModal={() => setIsJoinModalOpen(true)}
      />

      {/* Fresh Premium Academic Journal Editorial Split Hero */}
      <ArticlesHeroSection
        articles={articlesList}
        searchQuery={searchQuery}
        onSearchChange={(q) => setSearchQuery(q)}
        onOpenSubmitArticle={() => setIsSubmitArticleOpen(true)}
        onSelectArticle={(art) => setSelectedArticle(art)}
        totalArticlesCount={articlesList.length}
      />

      {/* Publications Feed */}
      <section id="publications" className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-1 w-full">
        {/* Section Header */}
        <div className="flex items-center justify-between pb-4 mb-8 border-b border-slate-200">
          <div className="flex items-center gap-2 border-l-4 border-[#14213D] pl-3">
            <h2 className="text-base sm:text-lg font-extrabold uppercase tracking-wide text-slate-900 font-sans">
              Peer-Reviewed Technical Monographs & White Papers ({filteredArticles.length})
            </h2>
          </div>
        </div>

        {/* Neobrutalist Articles & White Papers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredArticles.length > 0 ? (
            filteredArticles.map((art, idx) => (
              <NeobrutalistArticleCard
                key={art.id || idx}
                article={art}
                index={idx}
                onSelect={(article) => setSelectedArticle(article)}
              />
            ))
          ) : (
            <div className="col-span-full p-12 text-center bg-white dark:bg-slate-900 border-[3.5px] border-black shadow-[8px_8px_0px_#000000]">
              <BookOpen className="w-12 h-12 mx-auto text-black dark:text-white stroke-[2.5] mb-3" />
              <h3 className="text-xl font-black font-sans uppercase tracking-tight text-black dark:text-white">
                No Technical Papers Found
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 font-mono">
                Try searching for another technical domain, topic keyword, or alumni author.
              </p>
            </div>
          )}
        </div>
      </section>

      <Footer />

      <ArticleReaderModal
        article={selectedArticle}
        onClose={() => setSelectedArticle(null)}
      />

      <SubmitArticleModal
        isOpen={isSubmitArticleOpen}
        onClose={() => setIsSubmitArticleOpen(false)}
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
