"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { DEFAULT_PPGIT_NEWS, NewsItem } from "@/lib/adminDataStore";
import { withBasePath } from "@/lib/basePath";
import styles from "./CampusNews.module.css";

interface CampusNewsStory {
  id: string;
  category: string;
  date: string;
  title: string;
  summary: string;
  imageUrl: string;
}

const CAMPUS_NEWS_STORIES: CampusNewsStory[] = [
  {
    id: "news-2",
    category: "Placements",
    date: "Feb 28, 2026",
    title: "PPG Institute of Technology Records 100% Placement Milestone in Tier-1 Tech",
    summary:
      "Over 480 offers were accepted across leading multinational corporations including NVIDIA, Zoho, Cognizant, and Bosch with highest CTC touching 28 LPA.",
    imageUrl: "/images/ppg-tech-campus.jpg",
  },
  {
    id: "news-3",
    category: "Campus Life",
    date: "Feb 20, 2026",
    title: "Annual Grand Alumni Conclave 2026 Announced: Expecting 1,200+ Returning Graduates",
    summary:
      "Scheduled at the Saravanampatti Main Auditorium, the event will feature nostalgic campus walks, departmental reunions, and industry mentorship sessions.",
    imageUrl: "/images/hero-grad-sunset.jpg",
  },
  {
    id: "news-4",
    category: "Innovation",
    date: "Jan 18, 2026",
    title: "PPGIT Inaugurates Advanced Robotics, IoT & Autonomous Vehicle Laboratory",
    summary:
      "Equipped with advanced industrial robotic arms and autonomous sensor testbenches to train students in smart manufacturing and embedded systems.",
    imageUrl: "/images/ppg-arts-group.jpg",
  },
  {
    id: "news-5",
    category: "Research",
    date: "Jan 10, 2026",
    title: "PPGIT Secures Autonomous AI & Robotics Research Grant from National Tech Consortium",
    summary:
      "The faculty and research fellows of the AI&DS department have been awarded an apex development mandate for edge-AI agricultural robotics.",
    imageUrl: "/images/ppg-tech-entrance.jpg",
  },
];

interface CampusNewsProps {
  newsItems: NewsItem[];
  onSelectNews: (news: NewsItem) => void;
}

export const CampusNews: React.FC<CampusNewsProps> = ({ newsItems, onSelectNews }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const items = itemRefs.current
      .slice(0, CAMPUS_NEWS_STORIES.length)
      .filter((wrapper): wrapper is HTMLDivElement => wrapper !== null)
      .map((wrapper) => {
        const card = wrapper.querySelector<HTMLElement>("[data-cn-card]");
        const dim = wrapper.querySelector<HTMLElement>("[data-cn-dim]");
        return card && dim ? { wrapper, card, dim } : null;
      })
      .filter(
        (item): item is {
          wrapper: HTMLDivElement;
          card: HTMLElement;
          dim: HTMLElement;
        } => item !== null
      );

    if (items.length !== CAMPUS_NEWS_STORIES.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach(({ card, dim }) => {
        card.style.transform = "none";
        dim.style.opacity = "0";
      });
      return;
    }

    const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
    const peek = Number.parseFloat(getComputedStyle(section).getPropertyValue("--cn-peek"));
    let ticking = false;
    let frameId = 0;

    function update() {
      ticking = false;
      frameId = 0;
      items.forEach((item, i) => {
        const next = items[i + 1];
        let t = 0;
        if (next) {
          const mine = item.wrapper.getBoundingClientRect();
          const nx = next.wrapper.getBoundingClientRect();
          const gap = nx.top - mine.top;
          t = clamp(1 - (gap - peek) / mine.height, 0, 1);
        }
        item.card.style.transform = `scale(${1 - 0.045 * t})`;
        item.dim.style.opacity = String(0.22 * t);
      });
    }

    function requestUpdate() {
      if (!ticking) {
        ticking = true;
        frameId = window.requestAnimationFrame(update);
      }
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    update();

    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, []);

  const stories = CAMPUS_NEWS_STORIES.map((story) => {
    const article =
      newsItems.find((item) => item.id === story.id) ??
      DEFAULT_PPGIT_NEWS.find((item) => item.id === story.id);
    return article ? { story, article } : null;
  }).filter(
    (item): item is { story: CampusNewsStory; article: NewsItem } => item !== null
  );

  return (
    <section
      id="campus-news"
      ref={sectionRef}
      className={styles["cn-news"]}
      aria-label="Latest campus news"
    >
      <div className={styles["cn-head"]}>
        <h2>Latest campus news</h2>
        <Link href="/news">All news →</Link>
      </div>
      <div className={styles["cn-stack"]}>
        {stories.map(({ story, article }, index) => (
          <div
            key={story.id}
            ref={(element) => {
              itemRefs.current[index] = element;
            }}
            className={styles["cn-item"]}
            style={{
              top: `calc(var(--cn-header-offset) + var(--cn-peek) + ${index * 12}px)`,
              zIndex: index + 1,
            }}
          >
            <article className={styles["cn-card"]} data-cn-card>
              <div className={styles["cn-pic"]}>
                <Image
                  src={withBasePath(story.imageUrl)}
                  alt={story.title}
                  fill
                  unoptimized
                  sizes="(max-width: 760px) 100vw, 42vw"
                  className={styles["cn-image"]}
                />
                <span className={styles["cn-no"]}>
                  {String(index + 1).padStart(2, "0")} /{" "}
                  {String(CAMPUS_NEWS_STORIES.length).padStart(2, "0")}
                </span>
              </div>
              <div className={styles["cn-info"]}>
                <div className={styles["cn-meta"]}>
                  {story.category} · {story.date}
                </div>
                <h3 className={styles["cn-title"]}>{story.title}</h3>
                <p className={styles["cn-desc"]}>{story.summary}</p>
                <Link
                  href="/news"
                  className={styles["cn-read"]}
                  onClick={(event) => {
                    event.preventDefault();
                    onSelectNews(article);
                  }}
                >
                  Read story →
                </Link>
              </div>
              <div className={styles["cn-dim"]} data-cn-dim aria-hidden="true" />
            </article>
          </div>
        ))}
      </div>
    </section>
  );
};
