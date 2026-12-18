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
import { CampusNews } from "@/components/home/CampusNews";
import { GlobalSearchModal } from "@/components/modals/GlobalSearchModal";
import { JoinAlumnexModal } from "@/components/modals/JoinAlumnexModal";
import { NewsArticleModal } from "@/components/news/NewsArticleModal";
import { EventRsvpModal } from "@/components/modals/EventRsvpModal";
import { TributeDetailModal } from "@/components/modals/TributeDetailModal";
import { HeroSlideshow } from "@/components/hero/HeroSlideshow";
import { AlumniProfile, StaffTributePost } from "@/types/alumnex";
import { ALUMNI_ARTICLE_SHOWCASE } from "@/data/alumniArticleShowcase";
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
type HomeEventCard = EventItem & {
  category: string;
  cta: "Event recap →" | "Register →";
  imageUrl: string;
};

const createHomeEvent = (
  id: string,
  title: string,
  category: string,
  date: string,
  location: string,
  imageUrl: string,
  type: EventItem["type"],
  cta: HomeEventCard["cta"]
): HomeEventCard => ({
  id,
  title,
  category,
  date,
  location,
  imageUrl,
  type,
  time: "",
  organizer: "PPG Institute of Technology Alumni Association",
  attendeesCount: 0,
  featuredGuest: "",
  description: title,
  cta,
});

const HOME_EVENT_CARDS: HomeEventCard[] = [
  createHomeEvent(
    "evt-1",
    "PPGIT Annual Alumni Grand Homecoming",
    "Reunion",
    "Oct 24, 2026",
    "PPGIT Main Auditorium, Saravanampatti",
    "/images/ppg-tech-entrance.jpg",
    "Reunion",
    "Event recap →"
  ),
  createHomeEvent(
    "evt-2",
    "Silicon to SaaS: Building Global Tech Giants from PPGIT",
    "Tech Talk / Webinar",
    "Nov 12, 2026",
    "Alumnex Live Broadcast Studio",
    "/images/ppg-tech-campus.jpg",
    "Tech Talk / Webinar",
    "Event recap →"
  ),
  createHomeEvent(
    "evt-3",
    "PPGIT Bay Area Alumni Chapter Dinner",
    "Chapter Meet",
    "Dec 5, 2026",
    "San Jose, California",
    "/images/hero-grad-hall.jpg",
    "City Meet",
    "Event recap →"
  ),
  createHomeEvent(
    "evt-4",
    "Pongal Alumni Celebration",
    "Celebration",
    "Jan 11, 2027",
    "PPGIT Campus",
    "/images/ppg-arts-group.jpg",
    "Reunion",
    "Register →"
  ),
  createHomeEvent(
    "evt-5",
    "Alumni Recruiter Connect and Placement Drive",
    "Career Fair",
    "Jan 25, 2027",
    "PPGIT Placement Cell",
    "/images/ppg-tech-campus.jpg",
    "Tech Talk / Webinar",
    "Register →"
  ),
  createHomeEvent(
    "evt-6",
    "PPGIT Alumni x Students Innovation Hackathon",
    "Hackathon",
    "Feb 14, 2027",
    "Innovation Lab",
    "/images/hero-campus.jpg",
    "Tech Talk / Webinar",
    "Register →"
  ),
  createHomeEvent(
    "evt-7",
    "Women's Day Alumni Leadership Panel",
    "Women in Tech",
    "Mar 8, 2027",
    "Seminar Hall",
    "/images/hero-grad-sunset.jpg",
    "Tech Talk / Webinar",
    "Register →"
  ),
  createHomeEvent(
    "evt-8",
    "Alumni Blood Donation and Health Camp",
    "Social Service",
    "Mar 20, 2027",
    "NSS Unit, PPGIT",
    "/images/ppg-arts-group.jpg",
    "City Meet",
    "Register →"
  ),
];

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
  const eventsStageRef = useRef<HTMLDivElement | null>(null);
  const eventCardRefs = useRef<Array<HTMLElement | null>>([]);
  const [eventScrollProgress, setEventScrollProgress] = useState(0);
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

  const topStory = news[0] || DEFAULT_PPGIT_NEWS[0];
  const gazetteItems = news.slice(1, 5);
  const homeEventCards = HOME_EVENT_CARDS.map((event) => {
    const storedEvent = events.find((item) => item.id === event.id);
    return { ...event, imageUrl: storedEvent?.imageUrl || event.imageUrl };
  });
  const eventMaxProgress = Math.max(0, homeEventCards.length - 1);
  useEffect(() => {
    const section = eventsSectionRef.current;
    const stage = eventsStageRef.current;
    const cards = eventCardRefs.current.slice(0, homeEventCards.length);
    if (!section || !stage || cards.length !== homeEventCards.length) return;

    let frameId = 0;
    const clamp = (value: number, min: number, max: number) =>
      Math.min(max, Math.max(min, value));
    const update = () => {
      frameId = 0;
      const stickyTop =
        Number.parseFloat(
          getComputedStyle(section).getPropertyValue("--events-sticky-top")
        ) || 0;
      const travel = Math.max(1, section.offsetHeight - stage.offsetHeight);
      const rect = section.getBoundingClientRect();
      const progress = clamp(
        ((stickyTop - rect.top) / travel) * eventMaxProgress,
        0,
        eventMaxProgress
      );
      const step = Math.min(stage.clientWidth * 0.72, 560);

      cards.forEach((card, index) => {
        if (!card) return;
        const distance = Math.abs(index - progress);
        const scale = Math.max(0.82, 1 - distance * 0.13);
        const opacity = Math.max(0.32, 1 - distance * 0.36);
        card.style.transform = `translate3d(calc(-50% + ${(index - progress) * step}px), -50%, 0) scale(${scale})`;
        card.style.opacity = String(opacity);
        card.style.zIndex = String(Math.round((1 - distance) * 10));
        card.setAttribute("aria-hidden", distance > 1.6 ? "true" : "false");
      });

      setEventScrollProgress((previous) =>
        Math.abs(previous - progress) > 0.015 ? progress : previous
      );
    };
    const requestUpdate = () => {
      if (!frameId) frameId = window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    update();

    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [eventMaxProgress, homeEventCards.length]);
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

      <main className="page-container home-main flex-1 w-full py-7 flex flex-col gap-8">
        {/* Welcome hero */}
        <section className="home-hero relative isolate flex h-[420px] items-center overflow-hidden bg-[#1E2A44] text-white sm:h-[480px]">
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

        <HallOfFame honourees={hallOfFameHonourees} />

        {/* 3. Alumni Leaders */}
        <HomeLeadersSection alumni={allAlumni} />

        {/* 4. Events & Meets */}
        <section
          id="events"
          ref={eventsSectionRef}
          className="home-events-scroll-section"
          style={{ height: `calc(100vh + ${eventMaxProgress * 70}vh)` }}
        >
          <div ref={eventsStageRef} className="home-events-stage">
            <div className="home-events-inner">
              <div className="flex items-baseline justify-between gap-4 border-b-[3px] border-[#14213D] pb-2.5">
                <h2 className="m-0 text-2xl font-bold text-[#14213D]">Events &amp; meets</h2>
                <Link href="/events" className="shrink-0 text-sm font-bold text-[#14213D] hover:underline">
                  All events →
                </Link>
              </div>
              <div className="home-events-viewport" aria-label="Featured events">
            {homeEventCards.map((ev) => (
              <article
                key={ev.id}
                ref={(element) => {
                  const index = homeEventCards.findIndex((event) => event.id === ev.id);
                  eventCardRefs.current[index] = element;
                }}
                className="home-events-card flex flex-col overflow-hidden rounded-xl border border-[#DDE2EA] bg-white"
              >
                <div className="relative aspect-video w-full shrink-0 bg-[#DDE2EA]">
                  <Image
                    src={withBasePath(ev.imageUrl)}
                    alt={ev.title}
                    fill
                    unoptimized
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-3 p-5">
                  <span className="text-xs font-bold uppercase tracking-wide text-[#A8570A]">
                    {ev.date} · {ev.category}
                  </span>
                  <h3 className="m-0 line-clamp-3 min-h-[4.5rem] text-[19px] font-bold leading-[1.3] text-[#14213D]">
                    {ev.title}
                  </h3>
                  <p className="m-0 line-clamp-2 min-h-[3rem] text-sm leading-relaxed text-[#4A5568]">
                    {ev.location}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(ev)}
                    className="mt-auto self-start py-2 text-sm font-bold text-[#14213D] hover:underline"
                  >
                    {ev.cta}
                  </button>
                </div>
              </article>
            ))}
              </div>
              <div className="home-events-progress">
                <span className="text-xs font-bold tabular-nums text-[#4A5568]">
                  {String(Math.round(eventScrollProgress) + 1).padStart(2, "0")} /{" "}
                  {String(homeEventCards.length).padStart(2, "0")}
                </span>
                <div
                  className="home-events-progress__track"
                  role="progressbar"
                  aria-label="Events scroll progress"
                  aria-valuemin={1}
                  aria-valuemax={homeEventCards.length}
                  aria-valuenow={Math.round(eventScrollProgress) + 1}
                >
                  <span
                    className="home-events-progress__fill"
                    style={{
                      transform: `scaleX(${eventMaxProgress ? eventScrollProgress / eventMaxProgress : 1})`,
                    }}
                  />
                </div>
              </div>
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

        {/* 6. Latest Campus News */}
        <CampusNews newsItems={news} onSelectNews={setSelectedNews} />

        {/* 7. Alumni Articles */}
        <section id="articles" className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between border-b-[3px] border-[#14213D] pb-2.5">
            <h2 className="m-0 text-2xl font-bold text-[#14213D]">Alumni articles</h2>
            <Link href="/articles" className="text-sm font-bold text-[#14213D] hover:underline">
              All articles →
            </Link>
          </div>
          <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ALUMNI_ARTICLE_SHOWCASE.map((article) => (
              <Link
                key={article.slug}
                href={`/articles/${article.slug}`}
                className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[14px] border border-[#DDE2EA] bg-white text-left transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3157A4] focus-visible:ring-offset-2"
              >
                <div className="relative h-[170px] w-full shrink-0 bg-[#14213D]">
                  <Image
                    src={withBasePath(article.coverImage)}
                    alt={article.title}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-md bg-white px-[10px] py-[5px] text-[11px] font-bold text-[#14213D]">
                    {article.topic}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-[10px] p-[18px]">
                  <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#A8570A]">
                    {article.topic} · {article.readTime}
                  </span>
                  <h3 className="m-0 line-clamp-2 text-[19px] font-bold leading-[1.3] text-[#14213D] group-hover:text-[#3157A4]">
                    {article.title}
                  </h3>
                  <p className="m-0 text-sm leading-relaxed text-[#4A5568]">
                    {article.author} · Class of {article.batch}
                  </p>
                  <span className="mt-auto pt-1 text-sm font-bold text-[#14213D] group-hover:underline">
                    Read article →
                  </span>
                </div>
              </Link>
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
