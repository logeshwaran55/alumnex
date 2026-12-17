"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ArticleEditorialCard, getArticleAccentColor } from "@/components/articles/ArticleEditorialCard";
import { ArticleReaderModal } from "@/components/modals/ArticleReaderModal";
import { SubmitArticleModal } from "@/components/modals/SubmitArticleModal";
import { GlobalSearchModal } from "@/components/modals/GlobalSearchModal";
import { JoinAlumnexModal } from "@/components/modals/JoinAlumnexModal";
import { SubmitTributeModal } from "@/components/modals/SubmitTributeModal";
import { CategoryContentBar } from "@/components/common/CategoryContentBar";
import { getStoredArticles, saveStoredArticles, DATA_SYNC_EVENT, AlumniArticle, DEFAULT_PPGIT_ARTICLES } from "@/lib/adminDataStore";
import { fetchArticlesFromSupabase, subscribeToTableUpdates } from "@/services/supabaseSync";

const getArticleTimestamp = (date: string) => {
  const timestamp = Date.parse(date);
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

const getTopicLabel = (topic: string) => {
  const value = topic.toLowerCase();
  if (value.includes("deeptech")) return "Deeptech & AI";
  if (value.includes("fintech")) return "Fintech & Scale";
  if (value.startsWith("core engineering")) return "Core Engineering";
  return topic;
};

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
  const [selectedTopic, setSelectedTopic] = useState("All");
  const [visibleCount, setVisibleCount] = useState(8);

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

  const sortedArticles = useMemo(
    () =>
      [...articlesList].sort(
        (first, second) =>
          getArticleTimestamp(second.publishedDate) - getArticleTimestamp(first.publishedDate)
      ),
    [articlesList]
  );

  const articleTopics = useMemo(() => {
    const topics = new Map<string, string>();
    sortedArticles.forEach((article) => {
      const topic = article.domain?.trim();
      if (topic && !topics.has(topic.toLowerCase())) {
        topics.set(topic.toLowerCase(), topic);
      }
    });
    return [...topics.values()];
  }, [sortedArticles]);

  const filteredArticles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return sortedArticles.filter((article) => {
      const topicMatches =
        selectedTopic === "All" ||
        article.domain?.trim().toLowerCase() === selectedTopic.toLowerCase();
      const searchMatches =
        !query ||
        [
          article.title,
          article.abstract,
          article.authorName,
          article.domain,
          ...(article.tags || []),
        ].some((value) => value?.toLowerCase().includes(query));
      return topicMatches && searchMatches;
    });
  }, [sortedArticles, searchQuery, selectedTopic]);

  const featuredArticle =
    sortedArticles.find((article) => article.isFeaturedMonograph) || sortedArticles[0] || null;
  const articlePreviews = featuredArticle
    ? [featuredArticle, ...sortedArticles.filter((article) => article.id !== featuredArticle.id)].slice(0, 3)
    : [];
  const articleStats = useMemo(
    () => ({
      articles: articlesList.length,
      authors: new Set(
        articlesList
          .map((article) => article.authorName?.trim().toLowerCase())
          .filter(Boolean)
      ).size,
      topics: new Set(
        articlesList
          .map((article) => article.domain?.trim().toLowerCase())
          .filter(Boolean)
      ).size,
    }),
    [articlesList]
  );
  const visibleArticles = filteredArticles.slice(0, visibleCount);

  return (
    <main className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#202938]">
      <Header
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenWriteTribute={() => setIsSubmitTributeOpen(true)}
        onOpenJoinModal={() => setIsJoinModalOpen(true)}
      />

      <section id="publications" className="flex-1 bg-[#F5F6F8]">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <section className="relative grid min-w-0 grid-cols-1 gap-6 overflow-hidden rounded-xl border border-[#DDE2EA] bg-white p-5 sm:p-7 md:grid-cols-[minmax(0,1.1fr)_minmax(240px,0.9fr)]">
            <div className="relative z-10 min-w-0">
              <div className="flex items-center gap-2">
                <span className="h-0.5 w-5 bg-[#FCA311]" />
                <p className="m-0 text-[11px] font-bold uppercase tracking-[0.18em] text-[#A8570A]">
                  ALUMNI VOICES
                </p>
              </div>
              <h1
                className="mt-2 text-3xl font-bold leading-tight tracking-tight text-[#14213D] lg:text-4xl"
                style={{ fontFamily: '"Space Grotesk", var(--font-body)' }}
              >
                Alumni Articles
              </h1>
              <p className="mt-2 max-w-xl text-xs leading-relaxed text-[#4A5568] sm:text-sm">
                Insights, research and hard-won lessons from PPGIT graduates working at the frontier of AI,
                fintech, electric mobility and healthcare. Read how they solved it, learn from their journeys,
                and add your own voice.
              </p>

              <form
                onSubmit={(event) => event.preventDefault()}
                className="mt-4 flex max-w-[500px] items-stretch"
              >
                <label className="sr-only" htmlFor="article-search">
                  Search articles
                </label>
                <input
                  id="article-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    setVisibleCount(8);
                  }}
                  placeholder="Search research, ideas and stories"
                  className="h-9 min-w-0 flex-1 rounded-l-lg border border-[#64748B] bg-white px-3 text-xs text-[#14213D] outline-none placeholder:text-[#4A5568] focus-visible:ring-2 focus-visible:ring-[#3157A4] focus-visible:ring-offset-2"
                />
                <button
                  type="submit"
                  className="h-9 shrink-0 rounded-r-lg bg-[#14213D] px-4 text-xs font-bold text-white transition hover:bg-[#3157A4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3157A4] focus-visible:ring-offset-2"
                >
                  Search
                </button>
              </form>

              <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Filter articles by topic">
                {["All", ...articleTopics].map((topic) => {
                  const isSelected = selectedTopic === topic;
                  return (
                    <button
                      key={topic}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setSelectedTopic(topic);
                        setVisibleCount(8);
                      }}
                      className={`rounded-full border px-2.5 py-1 text-[10px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3157A4] focus-visible:ring-offset-1 ${
                        isSelected
                          ? "border-[#14213D] bg-[#14213D] text-white"
                          : "border-[#CBD5E1] bg-white text-[#14213D] hover:bg-[#F5F6F8]"
                      }`}
                    >
                      {getTopicLabel(topic)}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsSubmitArticleOpen(true)}
                  className="inline-flex min-h-9 items-center justify-center rounded-md bg-[#FCA311] px-3.5 text-[11px] font-bold text-[#14213D] transition hover:bg-[#e5920e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3157A4] focus-visible:ring-offset-2"
                >
                  Submit article
                </button>
                <CategoryContentBar
                  category="article"
                  showAdd={false}
                  className="!justify-start [&_button]:min-h-8 [&_button]:rounded-none [&_button]:border-0 [&_button]:bg-transparent [&_button]:px-1 [&_button]:py-0 [&_button]:text-[11px] [&_button]:font-bold [&_button]:text-[#14213D] [&_button]:shadow-none [&_button]:underline [&_button:hover]:bg-transparent [&_button_svg]:hidden"
                />
              </div>

              <div className="mt-4 grid max-w-lg grid-cols-3 border-t border-[#E2E8F0] pt-3">
                <div className="border-r border-[#E2E8F0] pr-3">
                  <p className="m-0 text-lg font-bold text-[#14213D]">{articleStats.articles}</p>
                  <p className="m-0 text-[9px] text-[#4A5568]">Articles</p>
                </div>
                <div className="border-r border-[#E2E8F0] px-3">
                  <p className="m-0 text-lg font-bold text-[#14213D]">{articleStats.authors}</p>
                  <p className="m-0 text-[9px] text-[#4A5568]">Alumni authors</p>
                </div>
                <div className="pl-3">
                  <p className="m-0 text-lg font-bold text-[#14213D]">{articleStats.topics}</p>
                  <p className="m-0 text-[9px] text-[#4A5568]">Topics</p>
                </div>
              </div>
            </div>

            {articlePreviews.length > 0 && (
              <div className="relative mx-auto min-h-[220px] w-full max-w-[380px] overflow-hidden sm:min-h-[250px] lg:min-h-[280px]" aria-hidden="true">
                <div className="absolute -right-7 -top-10 h-48 w-48 rounded-full bg-[#14213D] sm:h-56 sm:w-56" />
                {articlePreviews.map((article, index) => {
                  const positions = [
                    "left-0 top-[27%] z-10 -rotate-6",
                    "right-0 top-[8%] z-20 rotate-6",
                    "left-[10%] bottom-[3%] z-30 -rotate-2",
                  ];
                  const accent = getArticleAccentColor(article.domain || "");
                  return (
                    <div
                      key={article.id}
                      className={`absolute w-[76%] rounded-lg border border-[#E2E8F0] border-t-[3px] bg-white p-2.5 shadow-lg ${positions[index]}`}
                      style={{ borderTopColor: accent }}
                    >
                      <p className="m-0 truncate text-[8px] font-extrabold uppercase tracking-[0.08em]" style={{ color: accent }}>
                        {getTopicLabel(article.domain || "Alumni Research")}
                      </p>
                      <h2 className="mt-1 line-clamp-2 text-[11px] font-bold leading-snug text-[#14213D]">
                        {article.title}
                      </h2>
                      <p className="mt-1 truncate text-[9px] text-[#4A5568]">
                        {article.authorName}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <div className="mb-3 mt-5 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="m-0 text-2xl font-bold text-[#14213D]">
              Latest Articles <span className="text-[#4A5568]">({filteredArticles.length})</span>
            </h2>
          </div>

          <div className="@container min-w-0">
            <div className="grid grid-cols-1 gap-3 @min-[600px]:grid-cols-2 @min-[680px]:grid-cols-4">
              {filteredArticles.length > 0 ? (
                visibleArticles.map((article) => (
                  <ArticleEditorialCard
                    key={article.id}
                    article={article}
                    onSelect={setSelectedArticle}
                  />
                ))
              ) : (
                <div className="col-span-full rounded-xl border border-[#DDE2EA] bg-white px-6 py-12 text-center">
                  <p className="m-0 text-base font-semibold text-[#14213D]">
                    No articles match your search.
                  </p>
                </div>
              )}
              {filteredArticles.length > 0 && filteredArticles.length <= 3 && (
                <button
                  type="button"
                  onClick={() => setIsSubmitArticleOpen(true)}
                  aria-label="Submit an article to the Alumni Gazette"
                  className="flex min-h-[216px] min-w-0 flex-col items-center justify-center rounded-lg border border-dashed border-[#94A3B8] bg-transparent px-4 text-center transition hover:border-[#3157A4] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3157A4] focus-visible:ring-offset-2"
                >
                  <span className="text-xs font-bold text-[#14213D]">
                    Write for the Alumni Gazette
                  </span>
                  <span className="mt-2 text-[10px] leading-relaxed text-[#4A5568]">
                    Share your research or your journey with the PPGIT community.
                  </span>
                  <span className="mt-2 text-[11px] font-bold text-[#1554A5]">
                    Submit an article →
                  </span>
                </button>
              )}
            </div>
          </div>

          {visibleCount < filteredArticles.length && (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((count) => count + 8)}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#14213D] bg-white px-5 text-sm font-bold text-[#14213D] transition hover:bg-[#14213D] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3157A4] focus-visible:ring-offset-2"
              >
                Load more articles
              </button>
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
