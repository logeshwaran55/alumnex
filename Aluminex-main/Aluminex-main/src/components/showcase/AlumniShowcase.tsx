"use client";

import React, { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { AlumniProfile } from "@/types/alumnex";
import { withBasePath } from "@/lib/basePath";
import styles from "./AlumniShowcase.module.css";

type ShowcaseAlumnus = AlumniProfile & { photo: string };

function ShowcaseCard({ alumnus }: { alumnus: ShowcaseAlumnus }) {
  const [imageFailed, setImageFailed] = useState(false);
  const company = alumnus.company?.trim();
  const organisation = company && !["independent", "independent / tech"].includes(company.toLowerCase())
    ? company
    : "Independent";

  return (
    <Link
      href={`/directory/${encodeURIComponent(alumnus.id)}`}
      className={styles.card}
      data-alx-card
      aria-label={`View profile of ${alumnus.name}`}
    >
      <span className={styles.avatar}>
        <span className={styles.avatarInner}>
          {alumnus.photo && !imageFailed ? (
            <Image
              src={withBasePath(alumnus.photo)}
              alt={alumnus.name}
              width={112}
              height={112}
              loading="lazy"
              unoptimized
              className={styles.photo}
              onError={() => setImageFailed(true)}
            />
          ) : (
            <span className={styles.initials} aria-hidden="true">
              {alumnus.fallbackInitials || alumnus.name.slice(0, 2).toUpperCase()}
            </span>
          )}
        </span>
      </span>
      <span className={styles.name}>{alumnus.name}</span>
      <span className={styles.role}>{alumnus.currentRole || "Alumnus"}</span>
      <span className={styles.organisation}>{organisation}</span>
      {alumnus.location && (
        <span className={styles.location}>
          <MapPin size={15} aria-hidden="true" />
          <span>{alumnus.location}</span>
        </span>
      )}
    </Link>
  );
}

export function AlumniShowcase({ alumni }: { alumni: AlumniProfile[] }) {
  const gridRef = useRef<HTMLDivElement>(null);
  // TODO: Aravind Swaminathan currently shares the existing source avatar URL; replace it when an individual photo is available.
  const showcaseAlumni: ShowcaseAlumnus[] = alumni.map((alumnus) => ({
    ...alumnus,
    photo: alumnus.image || alumnus.avatarUrl || "",
  }));

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ROW_GAP = 260;
    const COL_GAP = 110;
    const DURATION = 800;
    const EASING = "cubic-bezier(.22,1,.36,1)";
    const cardSelector = "[data-alx-card]";
    const pending = new Set<HTMLElement>();
    const running = new Map<HTMLElement, Animation>();
    let batchFrame = 0;
    grid.classList.add(styles.armed);
    const hideBelowViewportCard = (card: HTMLElement) => {
      pending.delete(card);
      const animation = running.get(card);
      if (animation) {
        running.delete(card);
        animation.onfinish = null;
        animation.cancel();
      }
      card.classList.add(styles.hidden);
    };

    const revealBatch = () => {
      batchFrame = 0;
      const batch = Array.from(pending).filter(
        (card) => card.isConnected && card.classList.contains(styles.hidden)
      );
      pending.clear();
      const items = batch.map((element) => {
        const rect = element.getBoundingClientRect();
        return { element, top: rect.top, left: rect.left };
      }).sort((a, b) => a.top - b.top || a.left - b.left);

      const rows: Array<typeof items> = [];
      items.forEach((item) => {
        let row = rows.find((candidate) => Math.abs(candidate[0].top - item.top) <= 20);
        if (!row) {
          row = [];
          rows.push(row);
        }
        row.push(item);
      });
      rows.sort((a, b) => a[0].top - b[0].top);

      rows.forEach((row, rowIndex) => {
        row.sort((a, b) => a.left - b.left);
        row.forEach(({ element }, columnIndex) => {
          element.classList.remove(styles.hidden);
          const animation = element.animate(
            [
              { opacity: 0, transform: "translateY(56px) scale(.96)", filter: "blur(8px)" },
              { opacity: 1, transform: "translateY(0) scale(1)", filter: "blur(0px)" },
            ],
            {
              duration: DURATION,
              delay: rowIndex * ROW_GAP + columnIndex * COL_GAP,
              easing: EASING,
              fill: "backwards",
            }
          );
          running.set(element, animation);
          animation.onfinish = () => {
            if (running.get(element) !== animation) return;
            running.delete(element);
            animation.cancel();
          };
        });
      });
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const card = entry.target as HTMLElement;
        if (entry.isIntersecting) {
          if (card.classList.contains(styles.hidden)) pending.add(card);
        } else if (entry.boundingClientRect.top > 0) {
          hideBelowViewportCard(card);
        }
      });
      if (pending.size > 0 && batchFrame === 0) {
        batchFrame = window.requestAnimationFrame(revealBatch);
      }
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });

    const observeCards = () => {
      grid.querySelectorAll<HTMLElement>(cardSelector).forEach((card) => {
        if (card.dataset.alxRevealObserved) return;
        card.dataset.alxRevealObserved = "true";
        card.classList.add(styles.hidden);
        observer.observe(card);
      });
    };
    const mutations = new MutationObserver(observeCards);
    mutations.observe(grid, { childList: true, subtree: true });
    observeCards();

    return () => {
      mutations.disconnect();
      observer.disconnect();
      if (batchFrame) window.cancelAnimationFrame(batchFrame);
      running.forEach((animation) => {
        animation.onfinish = null;
        animation.cancel();
      });
      grid.querySelectorAll<HTMLElement>(cardSelector).forEach((card) => {
        card.classList.remove(styles.hidden);
        delete card.dataset.alxRevealObserved;
      });
      grid.classList.remove(styles.armed);
    };
  }, []);

  return (
    <div ref={gridRef} className={styles.grid}>
      {showcaseAlumni.map((alumnus) => (
        <ShowcaseCard
          key={alumnus.id}
          alumnus={alumnus}
        />
      ))}
    </div>
  );
}
