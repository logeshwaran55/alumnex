"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { AlumniProfile } from "@/types/alumnex";
import { withBasePath } from "@/lib/basePath";
import styles from "./AlumniShowcase.module.css";

type ShowcaseAlumnus = AlumniProfile & { photo: string };

function ShowcaseCard({ alumnus, done }: { alumnus: ShowcaseAlumnus; done: boolean }) {
  const [imageFailed, setImageFailed] = useState(false);
  const company = alumnus.company?.trim();
  const organisation = company && !["independent", "independent / tech"].includes(company.toLowerCase())
    ? company
    : "Independent";

  return (
    <Link
      href={`/directory/${encodeURIComponent(alumnus.id)}`}
      className={`${styles.card} ${done ? styles.done : ""}`}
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
  const hasPlayedRef = useRef(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  // TODO: Aravind Swaminathan currently shares the existing source avatar URL; replace it when an individual photo is available.
  const showcaseAlumni: ShowcaseAlumnus[] = alumni.map((alumnus) => ({
    ...alumnus,
    photo: alumnus.image || alumnus.avatarUrl || "",
  }));

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || hasPlayedRef.current) return;
    const cards = () => Array.from(grid.querySelectorAll<HTMLElement>("[data-alx-card]"));
    grid.classList.add(styles.armed);
    const finishImmediately = () => {
      cards().forEach((card) => card.classList.add(styles.done));
      hasPlayedRef.current = true;
      setHasPlayed(true);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finishImmediately();
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      if (hasPlayedRef.current || !entries.some((entry) => entry.isIntersecting)) return;
      hasPlayedRef.current = true;
      observer.disconnect();
      setHasPlayed(true);

      const gridRect = grid.getBoundingClientRect();
      const centerX = gridRect.left + gridRect.width / 2;
      const centerY = gridRect.top + gridRect.height / 2;
      const positions = cards().map((element) => {
        const rect = element.getBoundingClientRect();
        const dx = rect.left + rect.width / 2 - centerX;
        const dy = rect.top + rect.height / 2 - centerY;
        return { element, dx, dy, distance: Math.hypot(dx, dy) };
      });
      if (!positions.length) return;
      const hero = positions.reduce((closest, item) =>
        item.distance < closest.distance ? item : closest
      );
      const maxDistance = Math.max(...positions.map((item) => item.distance)) || 1;
      const easing = "cubic-bezier(.22,1,.36,1)";

      positions.forEach((item) => {
        const { element, dx, dy, distance } = item;
        const isHero = item === hero;
        element.style.zIndex = isHero ? "5" : "1";
        const keyframes: Keyframe[] = isHero
          ? [
              { transform: `translate(${-dx}px,${-dy}px) scale(2.3)`, filter: "blur(8px)", opacity: 0 },
              { transform: `translate(${-dx}px,${-dy}px) scale(2.3)`, filter: "blur(0px)", opacity: 1, offset: 0.22 },
              { transform: "translate(0,0) scale(1)", filter: "blur(0px)", opacity: 1 },
            ]
          : [
              { transform: `translate(${dx * 1.9}px,${dy * 1.9}px) scale(1.18)`, filter: "blur(14px)", opacity: 0 },
              { transform: "translate(0,0) scale(1)", filter: "blur(0px)", opacity: 1 },
            ];
        const animation = element.animate(keyframes, {
          duration: isHero ? 1500 : 1250,
          delay: isHero ? 0 : 650 + (distance / maxDistance) * 450,
          easing,
          fill: "both",
        });
        animation.onfinish = () => {
          element.classList.add(styles.done);
          animation.cancel();
          element.style.zIndex = "";
        };
      });
    }, { threshold: 0.2 });

    observer.observe(grid.firstElementChild || grid);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={gridRef} className={styles.grid}>
      {showcaseAlumni.map((alumnus) => (
        <ShowcaseCard
          key={alumnus.id}
          alumnus={alumnus}
          done={hasPlayed}
        />
      ))}
    </div>
  );
}
