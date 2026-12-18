"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlumniProfile } from "@/types/alumnex";
import { withBasePath } from "@/lib/basePath";

const LEADER_COUNT = 10;

const getClassYear = (batchYear: string) =>
  batchYear.match(/\b(?:19|20)\d{2}\b/)?.[0] || batchYear.replace(/^Batch of\s*/i, "");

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

interface LeaderCardProps {
  alum: AlumniProfile;
  index: number;
  setCardRef: (index: number, element: HTMLAnchorElement | null) => void;
  onFocus: (index: number) => void;
  onBlur: () => void;
}

const LeaderCard: React.FC<LeaderCardProps> = ({ alum, index, setCardRef, onFocus, onBlur }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const image = alum.image || alum.avatarUrl;
  const classYear = getClassYear(alum.batchYear);
  const accent = getCardAccent(`${alum.domain} ${alum.degree}`);
  const initials = alum.fallbackInitials || alum.name.slice(0, 2).toUpperCase();

  return (
    <Link
      ref={(element) => setCardRef(index, element)}
      href={`/directory/${encodeURIComponent(alum.id)}`}
      className="home-leaders-card"
      style={{ zIndex: LEADER_COUNT - index }}
      aria-label={`View ${alum.name}'s profile: ${alum.currentRole}${alum.company ? ` at ${alum.company}` : ""}`}
      onFocus={() => onFocus(index)}
      onBlur={onBlur}
    >
      <div
        className="home-leaders-card__photo"
        style={{ background: `linear-gradient(150deg, ${accent}, #14213D)` }}
      >
        {image && !imageFailed ? (
          <Image
            src={withBasePath(image)}
            alt={alum.name}
            fill
            loading="lazy"
            unoptimized
            sizes="(max-width: 760px) 62vw, 172px"
            className="object-cover object-top"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span aria-hidden="true">{initials}</span>
        )}
        <span className="home-leaders-card__chip">Class of {classYear}</span>
      </div>
      <div className="home-leaders-card__body">
        <span className="home-leaders-card__field">{alum.domain || "Engineering"}</span>
        <h3 className="home-leaders-card__name">{alum.name}</h3>
        <p className="home-leaders-card__role">{alum.currentRole}</p>
        {alum.company && <p className="home-leaders-card__org">{alum.company}</p>}
        <span className="home-leaders-card__view">View profile →</span>
      </div>
      <span className="home-leaders-card__shade" aria-hidden="true" />
    </Link>
  );
};

export const HomeLeadersSection: React.FC<{ alumni: AlumniProfile[] }> = ({ alumni }) => {
  const leaders = alumni.slice(0, LEADER_COUNT);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const focusedIndex = useRef<number | null>(null);
  const count = leaders.length;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || count === 0) return;

    const cards = cardRefs.current.slice(0, count);
    const mobile = window.matchMedia("(max-width: 760px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    let stageWidth = 0;
    let step = 0;
    let previousTime = performance.now();
    const startedAt = previousTime;
    let lastMove = 0;
    let pointerX = 0;
    let pointerInside = false;
    let frameId = 0;

    const layout = () => {
      stageWidth = stage.getBoundingClientRect().width;
      const cardWidth = Number.parseFloat(
        getComputedStyle(stage).getPropertyValue("--home-leaders-card-width")
      );
      const pad = 70;
      step = count > 1
        ? Math.max(16, Math.min(112, (stageWidth - cardWidth - pad - 20) / (count - 1)))
        : 0;

      cards.forEach((card, index) => {
        if (!card) return;
        if (mobile.matches) {
          card.style.opacity = "1";
          card.style.transform = "";
          return;
        }
        const base = stageWidth - cardWidth - pad - index * step;
        card.style.transform = `translate3d(${base}px, 0, ${-index * 26}px) rotateY(-14deg)`;
      });
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const bounds = stage.getBoundingClientRect();
      pointerX = event.clientX - bounds.left;
      pointerInside = true;
      lastMove = performance.now();
    };
    const handlePointerLeave = () => {
      pointerInside = false;
    };

    const indexAt = (x: number) => {
      for (let index = 0; index < count; index += 1) {
        const base = stageWidth - 172 - 70 - index * step;
        if (x >= base) return index;
      }
      return count - 1;
    };

    const animate = (now: number) => {
      const delta = Math.min(0.05, (now - previousTime) / 1000);
      previousTime = now;
      const elapsed = (now - startedAt) / 1000;

      if (mobile.matches) {
        cards.forEach((card) => {
          if (card) card.style.opacity = "1";
        });
        frameId = requestAnimationFrame(animate);
        return;
      }

      const isInteracting = pointerInside || focusedIndex.current !== null;
      const idle = !isInteracting && now - lastMove > 4000;
      let hoverPosition = -1;
      if (isInteracting) {
        hoverPosition = focusedIndex.current ?? indexAt(pointerX);
      } else if (coarsePointer || idle) {
        hoverPosition = (Math.sin(elapsed * 0.5) + 1) / 2 * Math.max(1, count - 3) + 1;
      }

      let topIndex = -1;
      let strongestInfluence = 0;
      cards.forEach((card, index) => {
        if (!card) return;
        const distance = index - hoverPosition;
        const influence = Math.exp(-(distance * distance) / (2 * 1.15 * 1.15));
        if (isInteracting && influence > strongestInfluence) {
          strongestInfluence = influence;
          topIndex = index;
        }

        const introComplete = elapsed > 0.2 + (count - index) * 0.08;
        const targetY = introComplete ? -64 * influence : 150;
        const targetScale = introComplete ? influence : 0;
        let y = Number(card.dataset.y || 0);
        let velocity = Number(card.dataset.velocity || 0);
        let scale = Number(card.dataset.scale || 0);
        let scaleVelocity = Number(card.dataset.scaleVelocity || 0);

        for (let substep = 0; substep < 4; substep += 1) {
          const timeStep = delta / 4;
          velocity += ((targetY - y) * 90 - velocity * 14) * timeStep;
          y += velocity * timeStep;
          scaleVelocity += ((targetScale - scale) * 90 - scaleVelocity * 14) * timeStep;
          scale += scaleVelocity * timeStep;
        }

        card.dataset.y = String(y);
        card.dataset.velocity = String(velocity);
        card.dataset.scale = String(scale);
        card.dataset.scaleVelocity = String(scaleVelocity);

        const base = stageWidth - 172 - 70 - index * step;
        const depth = 1 - index * 0.028;
        const cardScale = depth * (1 + 0.05 * scale);
        card.style.opacity = introComplete ? "1" : "0";
        card.style.transform = `translate3d(${base}px, ${y}px, ${-index * 26 + scale * 40}px) rotateY(${-14 + scale * 6}deg) rotateX(${-velocity * 0.02}deg) scale(${cardScale})`;
        const shade = card.querySelector<HTMLElement>(".home-leaders-card__shade");
        if (shade) shade.style.opacity = String(Math.max(0, index * 0.045 - scale * 0.35));
        card.style.zIndex = isInteracting && index === topIndex ? "100" : String(count - index);
      });

      frameId = requestAnimationFrame(animate);
    };

    stage.addEventListener("pointermove", handlePointerMove);
    stage.addEventListener("pointerleave", handlePointerLeave);
    layout();

    if (reducedMotion) {
      cards.forEach((card, index) => {
        if (!card) return;
        const base = stageWidth - 172 - 70 - index * step;
        card.style.opacity = "1";
        card.style.transform = mobile.matches
          ? ""
          : `translate3d(${base}px, 0, ${-index * 26}px) rotateY(-14deg)`;
      });
    } else {
      frameId = requestAnimationFrame(animate);
    }

    window.addEventListener("resize", layout);
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", layout);
      stage.removeEventListener("pointermove", handlePointerMove);
      stage.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [count]);

  if (leaders.length === 0) return null;

  return (
    <section id="directory" className="home-leaders" aria-label="Alumni leaders">
      <div className="home-leaders__inner">
        <div className="home-leaders__head">
          <div>
            <h2 className="m-0 text-2xl font-bold text-[#14213D]">Alumni leaders</h2>
            <p className="mt-1 text-[13px] text-[#5B6385]">
              Hover along the row to meet the people who made PPGIT proud.
            </p>
          </div>
          <Link href="/directory" className="text-xs font-semibold text-[#A8570A] hover:underline">
            View all →
          </Link>
        </div>
        <div className="home-leaders__ghost" aria-hidden="true">Leaders</div>
        <div ref={stageRef} className="home-leaders-stage" role="group" aria-label="Featured alumni">
          {leaders.map((alum, index) => (
            <LeaderCard
              key={alum.id}
              alum={alum}
              index={index}
              setCardRef={(cardIndex, element) => {
                cardRefs.current[cardIndex] = element;
              }}
              onFocus={(cardIndex) => {
                focusedIndex.current = cardIndex;
              }}
              onBlur={() => {
                focusedIndex.current = null;
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
