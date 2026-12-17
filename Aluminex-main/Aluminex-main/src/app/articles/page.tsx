"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ArticleEditorialCard } from "@/components/articles/ArticleEditorialCard";
import { ArticleReaderModal } from "@/components/modals/ArticleReaderModal";
import { SubmitArticleModal } from "@/components/modals/SubmitArticleModal";
import { GlobalSearchModal } from "@/components/modals/GlobalSearchModal";
import { JoinAlumnexModal } from "@/components/modals/JoinAlumnexModal";
import { SubmitTributeModal } from "@/components/modals/SubmitTributeModal";
import { Search } from "lucide-react";
import { CategoryContentBar } from "@/components/common/CategoryContentBar";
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
          a.authorName.toLowerCase().includes(q) ||
          a.domain.toLowerCase().includes(q) ||
          a.tags.some((tag) => tag.toLowerCase().includes(q))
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

      <section id="publications" className="flex-1 bg-[#F5F6F8]">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14213D]">
                Alumni Articles
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Research, ideas and stories from the PPGIT alumni community.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="relative block w-full sm:w-56">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search articles"
                  aria-label="Search articles"
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-[#3157A4] focus:ring-2 focus:ring-[#3157A4]/20"
                />
              </label>
              <button
                type="button"
                onClick={() => setIsSubmitArticleOpen(true)}
                className="h-10 rounded-lg bg-[#FCA311] px-4 text-sm font-bold text-[#14213D] transition hover:bg-[#e5920e]"
              >
                Submit article
              </button>
              <CategoryContentBar category="article" showAdd={false} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 sm:gap-5">
            {filteredArticles.length > 0 ? (
              filteredArticles.map((article, index) => (
                <ArticleEditorialCard
                  key={article.id || index}
                  article={article}
                  index={index}
                  onSelect={setSelectedArticle}
                />
              ))
            ) : (
              <div className="col-span-full rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
                <h2 className="text-lg font-semibold text-[#14213D]">No articles found</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Try a different title, topic or author.
                </p>
              </div>
            )}
          </div>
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
