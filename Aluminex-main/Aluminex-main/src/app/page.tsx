"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Header } from "@/components/layout/Header";
import { withBasePath } from "@/lib/basePath";
import { Footer } from "@/components/layout/Footer";
import { AlumniDetailModal } from "@/components/modals/AlumniDetailModal";
import { HallOfFame } from "@/components/showcase/HallOfFame";
import { HomeLeadersSection } from "@/components/home/HomeLeadersSection";
import { GlobalSearchModal } from "@/components/modals/GlobalSearchModal";
import { JoinAlumnexModal } from "@/components/modals/JoinAlumnexModal";
import { NewsArticleModal } from "@/components/news/NewsArticleModal";
import { EventRsvpModal } from "@/components/modals/EventRsvpModal";
import { TributeDetailModal } from "@/components/modals/TributeDetailModal";
import { ArticleReaderModal } from "@/components/modals/ArticleReaderModal";
import { HeroSlideshow } from "@/components/hero/HeroSlideshow";
import { AlumniProfile, StaffTributePost } from "@/types/alumnex";
import {
  NewsItem,
  EventItem,
  AlumniArticle,
  InstitutionalMetrics,
  DEFAULT_PPGIT_NEWS,
  DEFAULT_PPGIT_EVENTS,
  DEFAULT_PPGIT_ARTICLES,
  DEFAULT_INSTITUTIONAL_METRICS,
  getStoredNews,
  getStoredEvents,
  getStoredTributes,
  saveStoredTributes,
  getStoredArticles,
  getStoredMetrics,
} from "@/lib/adminDataStore";
import { INSTITUTION_ALUMNI_PROFILES } from "@/data/institutionAlumni";
import { STAFF_TRIBUTES } from "@/data/mockData";
import { getAllAlumniProfiles, mergeMissingCustomAlumniProfiles } from "@/lib/alumniStorage";
import {
  fetchAlumniFromSupabase,
  fetchNewsFromSupabase,
  fetchEventsFromSupabase,
  fetchTributesFromSupabase,
  fetchArticlesFromSupabase,
  fetchHeroMetrics,
  subscribeToTableUpdates,
} from "@/services/supabaseSync";

const HOME_SECTION_CARD_COUNT = 4;
const DIRECTION: "ltr" | "rtl" = "rtl";

const getNewsTimestamp = (date: string) => {
  const timestamp = Date.parse(date);
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

const getCardAccent = (field: string) => {
  const value = field.toLowerCase();
  if (value.includes("health")) return "#A81F52";
  if (value.includes("ai") || value.includes("deeptech")) return "#5B49C2";
  if (value.includes("pharma") || value.includes("life sciences")) return "#9A4F08";
  if (value.includes("ece") || value.includes("electronics") || value.includes("communication")) return "#0B6E69";
  if (value.includes("cse") || value.includes("computer science")) return "#1F5FBF";
  if (value.includes("mechanical") || value.includes("mechatronics")) return "#2F7D32";
  return "#14213D";
};

const getDepartmentChip = (department: string) => {
  const value = department.toLowerCase();
  if (value.includes("ece") || (value.includes("electronics") && value.includes("communication"))) return "ECE";
  if (value.includes("cse") || value.includes("computer science")) return "CSE";
  if (value.includes("mechanical")) return "Mechanical";
  return department.replace(/^Department of\s*/i, "").trim();
};

const HomeCardImage: React.FC<{ src: string; objectPosition?: string }> = ({
  src,
  objectPosition = "center",
}) => (
  <div aria-hidden="true" className="relative h-32 w-full overflow-hidden bg-[#1E2A44]">
    <Image
      src={withBasePath(src)}
      alt=""
      fill
      loading="lazy"
      unoptimized
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      className="object-cover"
      style={{ objectPosition }}
    />
  </div>
);

const FacultyTributeCard: React.FC<{
  tribute: StaffTributePost;
  onSelect: (tribute: StaffTributePost) => void;
}> = ({ tribute, onSelect }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const image = tribute.image || tribute.throwbackPhotoUrl;
  const department = getDepartmentChip(tribute.department);
  const accent = getCardAccent(tribute.department);

  return (
    <button
      type="button"
      onClick={() => onSelect(tribute)}
      className="group flex h-full w-full flex-col overflow-hidden rounded-[14px] border border-[#DDE2EA] bg-white text-left transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3157A4] focus-visible:ring-offset-2"
    >
      <div
        className="relative h-[170px] w-full shrink-0"
        style={{ background: `linear-gradient(135deg, ${accent}, #14213D)` }}
      >
        {image && !imageFailed && (
          <Image
            src={withBasePath(image)}
            alt={tribute.professorName}
            fill
            loading="lazy"
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover object-top"
            onError={() => setImageFailed(true)}
          />
        )}
        <span className="absolute left-3 top-3 rounded-md bg-white px-[10px] py-[5px] text-[11px] font-bold text-[#14213D]">
          {department}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-[10px] p-[18px]">
        <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#A8570A]">
          {tribute.department}
        </span>
        <h3 className="m-0 text-[19px] font-bold leading-[1.3] text-[#14213D]">
          {tribute.professorName}
        </h3>
        <p className="m-0 text-sm leading-relaxed text-[#4A5568]">
          {tribute.professorTitle || `Remembered by ${tribute.authorName}`}
        </p>
        <span className="mt-auto pt-1 text-sm font-bold text-[#14213D] group-hover:underline">
          Read tribute →
        </span>
      </div>
    </button>
  );
};

export default function Home() {
  // Live data states with instant SSR-safe defaults
  const [news, setNews] = useState<NewsItem[]>(DEFAULT_PPGIT_NEWS);
  const [allAlumni, setAllAlumni] = useState<AlumniProfile[]>(INSTITUTION_ALUMNI_PROFILES);
  const [failedCarouselAvatars, setFailedCarouselAvatars] = useState<Record<string, boolean>>({});
  const [events, setEvents] = useState<EventItem[]>(
    DEFAULT_PPGIT_EVENTS.slice(0, HOME_SECTION_CARD_COUNT)
  );
  const eventsSectionRef = useRef<HTMLElement | null>(null);
  const eventsTrackRef = useRef<HTMLDivElement | null>(null);
  const eventCardsRef = useRef<(HTMLElement | null)[]>([]);
  const eventCountRef = useRef<HTMLSpanElement | null>(null);
  const eventFillRef = useRef<HTMLElement | null>(null);
  const [tributes, setTributes] = useState<StaffTributePost[]>(
    STAFF_TRIBUTES.filter((t) => !t.approvalStatus || t.approvalStatus === "approved").slice(
      0,
      HOME_SECTION_CARD_COUNT
    )
  );
  const [articles, setArticles] = useState<AlumniArticle[]>(
    DEFAULT_PPGIT_ARTICLES.filter((a) => !a.approvalStatus || a.approvalStatus === "approved").slice(
      0,
      HOME_SECTION_CARD_COUNT
    )
  );
  const [metrics, setMetrics] = useState<InstitutionalMetrics>(DEFAULT_INSTITUTIONAL_METRICS);

  // Interactive modals state
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [selectedAlumni, setSelectedAlumni] = useState<AlumniProfile | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [selectedTribute, setSelectedTribute] = useState<StaffTributePost | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<AlumniArticle | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);

  // Deep-link check for Admin Portal
  useEffect(() => {
    if (typeof window === "undefined") return;
    const urlParams = new URLSearchParams(window.location.search);
    const isAdminRequested =
      urlParams.get("view") === "admin" ||
      urlParams.get("portal") === "admin" ||
      urlParams.get("admin") === "true" ||
      urlParams.get("tab") === "admin" ||
      window.location.hash === "#admin";

    if (isAdminRequested) {
      const isUnderAlumnex = window.location.pathname.startsWith("/alumnex");
      const search = window.location.search;
      window.location.replace(isUnderAlumnex ? `/alumnex/admin${search}` : `/admin${search}`);
    }
  }, []);

  // Hydrate cached + live data
  useEffect(() => {
    const cachedNews = getStoredNews();
    if (cachedNews.length > 0) setNews(cachedNews);

    const cachedAlumni = getAllAlumniProfiles();
    if (cachedAlumni.length > 0) {
      const merged = mergeMissingCustomAlumniProfiles(cachedAlumni);
      setAllAlumni(merged);
    }

    const cachedEvents = getStoredEvents();
    if (cachedEvents.length > 0) setEvents(cachedEvents.slice(0, HOME_SECTION_CARD_COUNT));

    const cachedTributes = getStoredTributes().filter(
      (t) => !t.approvalStatus || t.approvalStatus === "approved"
    );
    if (cachedTributes.length > 0) setTributes(cachedTributes.slice(0, HOME_SECTION_CARD_COUNT));

    const cachedArticles = getStoredArticles().filter(
      (a) => !a.approvalStatus || a.approvalStatus === "approved"
    );
    if (cachedArticles.length > 0) setArticles(cachedArticles.slice(0, HOME_SECTION_CARD_COUNT));

    const cachedMetrics = getStoredMetrics();
    if (cachedMetrics) setMetrics(cachedMetrics);

    fetchNewsFromSupabase().then((live) => {
      if (live && live.length > 0) setNews(live);
    }).catch(() => {});

    const loadLiveAlumni = () => {
      fetchAlumniFromSupabase().then((live) => {
        if (live && live.length > 0) {
          const merged = mergeMissingCustomAlumniProfiles(live);
          setAllAlumni(merged);
        }
      }).catch(() => {});
    };
    const refreshCachedAlumni = () => {
      const cached = getAllAlumniProfiles();
      if (cached.length > 0) {
        const merged = mergeMissingCustomAlumniProfiles(cached);
        setAllAlumni(merged);
      }
    };
    const refreshAlumni = () => {
      refreshCachedAlumni();
      loadLiveAlumni();
    };
    loadLiveAlumni();
    const unsubscribeAlumni = subscribeToTableUpdates("alumni_profiles", loadLiveAlumni);
    window.addEventListener("alumnex_directory_updated", refreshAlumni);
    window.addEventListener("alumnex_data_sync", refreshAlumni);
    window.addEventListener("storage", refreshAlumni);

    fetchEventsFromSupabase().then((live) => {
      if (live && live.length > 0) setEvents(live.slice(0, HOME_SECTION_CARD_COUNT));
    }).catch(() => {});

    fetchTributesFromSupabase(undefined, "approved").then((live) => {
      if (live && live.length > 0) setTributes(live.slice(0, HOME_SECTION_CARD_COUNT));
    }).catch(() => {});

    fetchArticlesFromSupabase(undefined, "approved").then((live) => {
      if (live && live.length > 0) setArticles(live.slice(0, HOME_SECTION_CARD_COUNT));
    }).catch(() => {});

    fetchHeroMetrics().then((live) => {
      if (live) setMetrics((prev) => ({ ...prev, ...live }));
    }).catch(() => {});

    return () => {
      unsubscribeAlumni();
      window.removeEventListener("alumnex_directory_updated", refreshAlumni);
      window.removeEventListener("alumnex_data_sync", refreshAlumni);
      window.removeEventListener("storage", refreshAlumni);
    };
  }, []);

  useEffect(() => {
    const section = eventsSectionRef.current;
    const track = eventsTrackRef.current;
    const count = eventCountRef.current;
    const fill = eventFillRef.current;
    if (!section || !track || !count || !fill) return;
    const cards = eventCardsRef.current
      .slice(0, events.length)
      .filter((card): card is HTMLElement => card !== null);
    if (cards.length !== events.length) return;
    const sectionElement = section;
    const trackElement = track;
    const countElement = count;
    const fillElement = fill;

    const N = cards.length;
    const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
    let cur = 0;
    let target = 0;
    let animationFrame = 0;

    function readScroll() {
      const r = sectionElement.getBoundingClientRect();
      const range = r.height - window.innerHeight;
      target = range > 0 ? clamp(-r.top / range, 0, 1) : 0;
    }

    function render() {
      cur += (target - cur) * 0.12;
      if (Math.abs(target - cur) < 0.0002) cur = target;
      const a = cur * (N - 1);
      const vw = trackElement.clientWidth;
      const cw = cards[0].offsetWidth;
      const gap = 28;
      const dir = DIRECTION === "ltr" ? -1 : 1;
      cards.forEach((card, i) => {
        const d = i - a;
        const ad = Math.abs(d);
        const x = (vw - cw) / 2 + dir * d * (cw + gap);
        const s = 1 - 0.12 * Math.min(1, ad);
        const o = 1 - 0.55 * Math.min(1, ad);
        card.style.transform = `translate3d(${x}px,${ad * 8}px,0) scale(${s})`;
        card.style.opacity = String(o);
        card.style.zIndex = String(10 - Math.round(ad));
      });
      countElement.textContent =
        String(Math.round(a) + 1).padStart(2, "0") + " / " + String(N).padStart(2, "0");
      fillElement.style.transform = `scaleX(${cur})`;
      animationFrame = window.requestAnimationFrame(render);
    }

    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("resize", readScroll);
    readScroll();
    cur = target;
    animationFrame = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener("scroll", readScroll);
      window.removeEventListener("resize", readScroll);
      window.cancelAnimationFrame(animationFrame);
    };
  }, [events.length]);

  const topStory = news[0] || DEFAULT_PPGIT_NEWS[0];
  const gazetteItems = news.slice(1, 5);
  const latestCampusNews = [...news]
    .filter((item) => item.status !== "draft")
    .sort((first, second) => getNewsTimestamp(second.date) - getNewsTimestamp(first.date))
    .slice(0, HOME_SECTION_CARD_COUNT);
  const carouselAlumni = allAlumni.filter((a) => Boolean(a.avatarUrl));
  const hallOfFameHonourees = allAlumni.filter(
    (alumnus) => Number.isFinite(alumnus.starRating) && alumnus.starRating >= 10
  );

  const handleTributeUpdated = (updated: StaffTributePost) => {
    setSelectedTribute(updated);
    setTributes((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    const all = getStoredTributes();
    saveStoredTributes(all.map((t) => (t.id === updated.id ? updated : t)));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F6F8] text-[#14213D] font-sans">
      <Header
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenWriteTribute={() => {}}
        onOpenJoinModal={() => setIsJoinModalOpen(true)}
      />

      <main className="home-main flex-1 w-full max-w-[1152px] mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col gap-9">
        {/* Welcome hero */}
        <section className="relative isolate -mx-4 flex h-[420px] items-center overflow-hidden bg-[#1E2A44] px-7 text-white sm:-mx-6 sm:h-[480px] sm:px-10 lg:-mx-8">
          <HeroSlideshow />
          <div
            aria-hidden="true"
            className="absolute inset-0 z-[1]"
            style={{
              background:
                "linear-gradient(90deg, rgba(20,33,61,0.88) 0%, rgba(20,33,61,0.84) 58%, rgba(20,33,61,0.24) 100%), linear-gradient(180deg, rgba(20,33,61,0.08) 0%, rgba(20,33,61,0.18) 45%, rgba(20,33,61,0.78) 100%)",
            }}
          />

          <div className="relative z-10 w-full">
            <span className="block text-[11px] font-bold uppercase tracking-[0.18em] text-[#FCA311]">
              PPG Institute of Technology · Alumni Network
            </span>
            <h1 className="mt-4 max-w-[720px] text-[34px] sm:text-[44px] font-bold leading-[1.08] tracking-tight">
              Welcome home to
              <span className="mt-1 block text-[#FCA311]">12,500+ PPGIT alumni.</span>
            </h1>
            <p className="mt-5 max-w-[620px] text-sm sm:text-[15px] leading-6 text-[#D5DBE8]">
              Reconnect with classmates, find mentors and celebrate the graduates
              who built careers across the world.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/directory"
                className="inline-flex items-center justify-center rounded-lg bg-[#FCA311] px-5 py-3 text-sm font-bold text-[#14213D] transition-colors hover:bg-[#e5920e]"
              >
                Explore the directory
              </Link>
              <button
                type="button"
                onClick={() => setIsJoinModalOpen(true)}
                className="inline-flex items-center justify-center rounded-lg border border-white/35 bg-white/10 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/15"
              >
                Join the network
              </button>
            </div>
          </div>
        </section>

        {/* 1. Top Story Hero + Campus Gazette Aside */}
        <div className="flex flex-wrap gap-4">
          <div className="flex-[2_1_520px] bg-[#14213D] text-white rounded-2xl p-7 sm:p-10 flex flex-col gap-4.5">
            <span className="text-[13px] font-bold tracking-wide uppercase text-[#FCA311]">
              TOP STORY · {topStory.date?.toUpperCase() || "MARCH 5, 2026"}
            </span>
            <h1 className="m-0 text-3xl sm:text-[40px] font-bold leading-[1.2] tracking-tight text-white">
              {topStory.title}
            </h1>
            <p className="m-0 text-base sm:text-[17px] leading-[1.6] text-[#D5DBE8]">
              {topStory.summary}
            </p>
            <button
              type="button"
              onClick={() => setSelectedNews(topStory)}
              className="self-start bg-[#FCA311] hover:bg-[#e5920e] text-[#14213D] px-5.5 py-3.5 rounded-lg font-bold text-sm transition-colors cursor-pointer"
            >
              Read full story
            </button>
          </div>

          <aside className="flex-[1_1_280px] bg-white border border-[#DDE2EA] rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="m-0 text-[20px] font-bold text-[#14213D]">Campus Gazette</h2>
              <Link
                href="/news"
                className="text-xs font-bold text-[#A8570A] hover:underline"
              >
                All news →
              </Link>
            </div>
            <div className="flex flex-col gap-4">
              {gazetteItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedNews(item)}
                  className="text-left leading-snug text-[#14213D] hover:underline cursor-pointer"
                >
                  <span className="font-medium block">{item.title}</span>
                  <span className="text-[13px] text-[#4A5568]">{item.date}</span>
                </button>
              ))}
            </div>
          </aside>
        </div>

        {/* Continuous Seamless Alumni Photo Carousel */}
        {carouselAlumni.length > 0 && (
          <div className="bg-white border border-[#DDE2EA] rounded-xl p-4 sm:p-5 overflow-hidden">
            <div className="flex items-center justify-between gap-3 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#A8570A]">
                Verified Alumni Showcase
              </span>
              <Link href="/directory" className="text-xs font-bold text-[#14213D] hover:underline">
                Explore directory →
              </Link>
            </div>
            <div
              className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)]"
              aria-label="Continuous alumni photo carousel"
            >
              <div className="animate-alumni-carousel items-center">
                {[0, 1].map((dupIndex) => (
                  <div
                    key={dupIndex}
                    aria-hidden={dupIndex === 1}
                    className="flex items-center gap-4 sm:gap-5 pr-4 sm:pr-5 shrink-0"
                  >
                    {carouselAlumni.map((alum) => {
                      const showImg = alum.avatarUrl && !failedCarouselAvatars[alum.id];
                      return (
                        <Link
                          key={`${dupIndex}-${alum.id}`}
                          href={`/directory/${encodeURIComponent(alum.id)}`}
                          tabIndex={dupIndex === 1 ? -1 : undefined}
                          title={`${alum.name} — ${alum.currentRole}`}
                          className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 bg-[#14213D] text-white overflow-hidden shrink-0 shadow-xs transition-transform duration-200 hover:scale-105 flex items-center justify-center font-bold text-sm ${
                            alum.id === carouselAlumni[0]?.id
                              ? "border-[#FCA311] ring-2 ring-[#FCA311]/30"
                              : "border-[#DDE2EA] hover:border-[#FCA311]"
                          }`}
                        >
                          {showImg ? (
                            <Image
                              src={withBasePath(alum.avatarUrl)}
                              alt={dupIndex === 1 ? "" : alum.name}
                              fill
                              sizes="64px"
                              unoptimized
                              className="object-cover object-[50%_20%]"
                              onError={() =>
                                setFailedCarouselAvatars((prev) => ({ ...prev, [alum.id]: true }))
                              }
                            />
                          ) : (
                            <span>
                              {alum.fallbackInitials || alum.name.slice(0, 2).toUpperCase()}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 2. Four-Figure Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 bg-white border border-[#DDE2EA] rounded-xl p-6 text-center">
          <div>
            <div className="text-[28px] sm:text-[30px] font-bold text-[#14213D]">
              {(12500 + (metrics.alumniCount || 0)).toLocaleString()}+
            </div>
            <div className="text-sm text-[#4A5568]">Verified alumni</div>
          </div>
          <div>
            <div className="text-[28px] sm:text-[30px] font-bold text-[#14213D]">38+</div>
            <div className="text-sm text-[#4A5568]">Countries</div>
          </div>
          <div>
            <div className="text-[28px] sm:text-[30px] font-bold text-[#14213D]">500+</div>
            <div className="text-sm text-[#4A5568]">Companies</div>
          </div>
          <div>
            <div className="text-[28px] sm:text-[30px] font-bold text-[#14213D]">
              {metrics.endowmentAmount || "₹85 Lakh+"}
            </div>
            <div className="text-sm text-[#4A5568]">Grants &amp; mentorship</div>
          </div>
        </div>

        <div className="-mx-4 sm:-mx-6 lg:-mx-8">
          <HallOfFame honourees={hallOfFameHonourees} />
        </div>

        {/* 3. Alumni Leaders */}
        <HomeLeadersSection alumni={allAlumni} />

        {/* 4. Events & Meets */}
        <section
          id="events"
          ref={eventsSectionRef}
          aria-label="Events and meets"
          className="relative"
          style={{ height: `calc(100vh + ${(events.length - 1) * 70}vh)` }}
        >
          <div className="sticky top-0 flex h-screen flex-col justify-center gap-[34px] overflow-hidden">
            <div className="mx-auto w-[calc(100%-48px)] max-w-[1100px]">
              <div className="flex items-baseline justify-between border-b-[3px] border-[#14213D] pb-2.5">
                <h2 className="m-0 text-2xl font-bold text-[#14213D]">Events &amp; meets</h2>
                <Link href="/events" className="text-sm font-bold text-[#14213D] hover:underline">
                  All events →
                </Link>
              </div>
            </div>
            <div ref={eventsTrackRef} className="relative h-[370px] w-full">
              {events.map((ev, index) => (
              <article
                key={ev.id}
                ref={(card) => {
                  eventCardsRef.current[index] = card;
                }}
                className="absolute left-0 top-0 overflow-hidden rounded-xl border border-[#DDE2EA] bg-white"
                style={{
                  width: "min(380px, 78vw)",
                  willChange: "transform, opacity",
                  transformOrigin: "50% 50%",
                }}
              >
                <HomeCardImage src={ev.imageUrl || "/images/ppg-tech-campus.jpg"} />
                <div className="flex flex-col gap-2.5 p-5">
                  <span className="text-xs font-bold uppercase tracking-wide text-[#A8570A]">
                    {ev.date} · {ev.type}
                  </span>
                  <h3 className="m-0 text-[19px] font-bold leading-[1.3] text-[#14213D]">
                    {ev.title}
                  </h3>
                  <p className="m-0 flex-1 text-sm leading-relaxed text-[#4A5568]">
                    {ev.location}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(ev)}
                    className="self-start py-2 font-bold text-sm text-[#14213D] hover:underline cursor-pointer"
                  >
                    Event recap →
                  </button>
                </div>
              </article>
              ))}
            </div>
            <div className="mx-auto flex w-[calc(100%-48px)] max-w-[1100px] items-center gap-[14px] text-xs font-bold text-[#4A5568]">
              <span ref={eventCountRef}>
                01 / {String(events.length).padStart(2, "0")}
              </span>
              <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[#DDE2EA]">
                <i
                  ref={eventFillRef}
                  className="block h-full w-full origin-left bg-[#14213D]"
                  style={{ transform: "scaleX(0)" }}
                />
              </div>
              <span>Keep scrolling</span>
            </div>
          </div>
        </section>

        {/* 5. Faculty Tributes */}
        <section id="tributes" className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between border-b-[3px] border-[#14213D] pb-2.5">
            <h2 className="m-0 text-2xl font-bold text-[#14213D]">Faculty tributes</h2>
            <Link href="/tributes" className="text-sm font-bold text-[#14213D] hover:underline">
              All tributes →
            </Link>
          </div>
          <div
            className="grid gap-5"
            style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))" }}
          >
            {tributes.map((trib) => (
              <FacultyTributeCard
                key={trib.id}
                tribute={trib}
                onSelect={setSelectedTribute}
              />
            ))}
          </div>
        </section>

        {/* 6. Alumni Articles */}
        <section id="articles" className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between border-b-[3px] border-[#14213D] pb-2.5">
            <h2 className="m-0 text-2xl font-bold text-[#14213D]">Alumni articles</h2>
            <Link href="/articles" className="text-sm font-bold text-[#14213D] hover:underline">
              All articles →
            </Link>
          </div>
          <div
            className="grid gap-5"
            style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))" }}
          >
            {articles.map((art) => (
              <article
                key={art.id}
                className="overflow-hidden rounded-xl border border-[#DDE2EA] bg-white"
              >
                <HomeCardImage
                  src={art.authorAvatar || "/images/hero-campus.jpg"}
                  objectPosition="center 30%"
                />
                <div className="flex flex-col gap-2.5 p-5">
                  <span className="text-xs font-bold uppercase tracking-wide text-[#A8570A]">
                    {(art.tags && art.tags[0]) || "RESEARCH"} · {art.readTime || "5 MIN"}
                  </span>
                  <h3 className="m-0 text-[19px] font-bold leading-[1.3] text-[#14213D]">
                    {art.title}
                  </h3>
                  <p className="m-0 flex-1 text-sm leading-relaxed text-[#4A5568]">
                    {art.authorName}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(art)}
                    className="self-start py-2 font-bold text-sm text-[#14213D] hover:underline cursor-pointer"
                  >
                    Read article →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 7. Latest Campus News */}
        <section id="campus-news" className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between border-b-[3px] border-[#14213D] pb-2.5">
            <h2 className="m-0 text-2xl font-bold text-[#14213D]">Latest campus news</h2>
            <Link href="/news" className="text-sm font-bold text-[#14213D] hover:underline">
              All news →
            </Link>
          </div>
          <div
            className="grid gap-5"
            style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))" }}
          >
            {latestCampusNews.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-xl border border-[#DDE2EA] bg-white"
              >
                <HomeCardImage src={item.imageUrl || "/images/ppg-tech-campus.jpg"} />
                <div className="flex flex-col gap-2.5 p-5">
                  <span className="text-xs font-bold uppercase tracking-wide text-[#A8570A]">
                    {item.category} · {item.date}
                  </span>
                  <h3 className="m-0 line-clamp-3 text-[19px] font-bold leading-[1.3] text-[#14213D]">
                    {item.title}
                  </h3>
                  <p className="m-0 line-clamp-3 flex-1 text-sm leading-relaxed text-[#4A5568]">
                    {item.summary}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedNews(item)}
                    className="self-start py-2 text-sm font-bold text-[#14213D] hover:underline"
                  >
                    Read story →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <Footer />

      {/* Interactive Modals */}
      <NewsArticleModal
        news={selectedNews}
        isOpen={Boolean(selectedNews)}
        onClose={() => setSelectedNews(null)}
      />

      <AlumniDetailModal
        alumni={selectedAlumni}
        onClose={() => setSelectedAlumni(null)}
      />

      <EventRsvpModal
        event={selectedEvent}
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
      />

      <TributeDetailModal
        tribute={selectedTribute}
        isOpen={Boolean(selectedTribute)}
        onClose={() => setSelectedTribute(null)}
        onTributeUpdated={handleTributeUpdated}
      />

      <ArticleReaderModal
        article={selectedArticle}
        onClose={() => setSelectedArticle(null)}
      />

      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectAlumni={(alum) => setSelectedAlumni(alum)}
        onSelectCollege={() => {}}
      />

      <JoinAlumnexModal
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
      />
    </div>
  );
}
