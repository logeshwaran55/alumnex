"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { AlumniProfile } from "@/types/alumnex";
import { withBasePath } from "@/lib/basePath";
import styles from "./HomeLeaders.module.css";

const getClassYear = (batchYear: string) =>
  batchYear.match(/\b(?:19|20)\d{2}\b/)?.[0] || batchYear.replace(/^Batch of\s*/i, "");

const getCardAccent = (field: string): [string, string] => {
  const value = field.toLowerCase();
  if (value.includes("health")) return ["#1b2a5e", "#c2185b"];
  if (value.includes("ai") || value.includes("deeptech")) return ["#14214f", "#6a3fd1"];
  if (value.includes("pharma") || value.includes("life sciences")) return ["#7a2d0a", "#f5a623"];
  if (value.includes("education") || value.includes("policy")) return ["#0f3d4a", "#1fa3a3"];
  if (value.includes("business")) return ["#3a1b5e", "#d1477a"];
  if (value.includes("tech") || value.includes("computer science") || value.includes("cse")) {
    return ["#1b2a5e", "#2d86cf"];
  }
  return ["#0f3d4a", "#2e9d6b"];
};

interface LeaderCardProps {
  alum: AlumniProfile;
  index: number;
  setCardRef: (index: number, element: HTMLAnchorElement | null) => void;
}

const LeaderCard: React.FC<LeaderCardProps> = ({ alum, index, setCardRef }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const image = alum.image || alum.avatarUrl;
  const classYear = getClassYear(alum.batchYear);
  const accent = getCardAccent(`${alum.domain} ${alum.degree}`);
  const initials = alum.fallbackInitials || alum.name.slice(0, 2).toUpperCase();

  return (
    <Link
      ref={(element) => setCardRef(index, element)}
      href={`/directory/${encodeURIComponent(alum.id)}`}
      className={styles.card}
      style={{ zIndex: index + 1 }}
      aria-label={`${alum.name}, ${alum.currentRole}${alum.company ? ` at ${alum.company}` : ""}`}
    >
      <div className={styles.surface}>
      <div
        className={styles.photo}
        style={{ background: `linear-gradient(150deg, ${accent[0]}, ${accent[1]})` }}
      >
        {image && !imageFailed ? (
          <Image
            src={withBasePath(image)}
            alt={alum.name}
            fill
            loading="lazy"
            unoptimized
            sizes="(max-width: 760px) 62vw, 200px"
            className="object-cover object-top"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span aria-hidden="true">{initials}</span>
        )}
        <span className={styles.chip}>Class of {classYear}</span>
      </div>
      <div className={styles.body}>
        <span className={styles.field}>{alum.domain || "Engineering"}</span>
        <h3 className={styles.name}>{alum.name}</h3>
        <p className={styles.role}>{alum.currentRole}</p>
        {alum.company && <p className={styles.organisation}>{alum.company}</p>}
        {alum.location && (
          <p className={styles.location}>
            <MapPin size={13} aria-hidden="true" />
            <span>{alum.location}</span>
          </p>
        )}
        <span className={styles.view}>View profile →</span>
      </div>
      <span className={styles.shade} aria-hidden="true" />
      </div>
    </Link>
  );
};

interface FanCard {
  el: HTMLAnchorElement;
  shade: HTMLElement | null;
  i: number;
  y: number;
  v: number;
  s: number;
  vs: number;
  base: number;
  delay: number;
  focused: boolean;
  onFocus: () => void;
  onBlur: () => void;
}

export const HomeLeadersSection: React.FC<{ alumni: AlumniProfile[] }> = ({ alumni }) => {
  const leaders = useMemo(() => alumni.slice(0, 9).reverse(), [alumni]);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  useEffect(() => {
    const stageElement = stageRef.current;
    const N = leaders.length;
    if (!stageElement || N === 0) return;
    const stage = stageElement;

    const cards: FanCard[] = cardRefs.current.slice(0, N).flatMap((el, i) =>
      el
        ? [{
            el,
            shade: el.querySelector<HTMLElement>(`.${styles.shade}`),
            i,
            y: -150,
            v: 0,
            s: 0,
            vs: 0,
            base: 0,
            delay: 0.2 + (N - i) * 0.08,
            focused: false,
            onFocus: () => {},
            onBlur: () => {},
          }]
        : []
    );
    const mobile = window.matchMedia("(max-width: 760px)");
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const K = 90;
    const C = 14;
    const LIFT = reduce ? 0 : 36;
    const SWEEP = reduce ? 0.25 : 0.5;
    let step = 90;
    let cw = 190;
    let sw = 0;
    let px = 0;
    let inside = false;
    let lastMove = 0;
    let prev = performance.now();
    const t0 = prev;
    let frameId = 0;

    function layout() {
      const rect = stage.getBoundingClientRect();
      sw = rect.width;
      cw = 190;
      cards.forEach((card) => {
        card.el.style.height = "";
      });
      const cardHeight = Math.max(...cards.map((card) => card.el.getBoundingClientRect().height));
      cards.forEach((card) => {
        card.el.style.height = `${cardHeight}px`;
      });
      if (mobile.matches) {
        stage.style.height = "";
      } else {
        stage.style.height = `${112 + cardHeight + 64}px`;
      }
      step = N > 1 ? Math.max(90, Math.min(150, (sw - cw - 48) / (N - 1))) : 0;
      const totalFanWidth = cw + (N - 1) * step;
      cards.forEach((card) => {
        card.base = (sw - totalFanWidth) / 2 + (N - 1 - card.i) * step;
      });
    }

    let disposed = false;
    function layoutWhenFontsReady() {
      if (!disposed) layout();
    }

    function handlePointerMove(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      const rect = stage.getBoundingClientRect();
      px = event.clientX - rect.left;
      inside = true;
      lastMove = performance.now();
    }

    function handlePointerLeave() {
      inside = false;
    }

    function indexAt(x: number) {
      for (let i = 0; i < N; i += 1) if (x >= cards[i].base) return i;
      return N - 1;
    }

    cards.forEach((card) => {
      card.onFocus = () => {
        card.focused = true;
        inside = true;
        lastMove = performance.now();
      };
      card.onBlur = () => {
        card.focused = false;
        inside = false;
      };
      card.el.addEventListener("focus", card.onFocus);
      card.el.addEventListener("blur", card.onBlur);
    });

    function frame(now: number) {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const t = (now - t0) / 1000;

      if (mobile.matches) {
        cards.forEach((card) => {
          card.el.style.opacity = "1";
          card.el.style.transform = "";
          card.el.style.zIndex = "";
        });
        frameId = requestAnimationFrame(frame);
        return;
      }

      let h = -99;
      const idle = !inside && now - lastMove > 4000;
      if (inside) {
        const focusedCard = cards.find((card) => card.focused);
        h = focusedCard ? focusedCard.i : indexAt(px);
      } else if (coarse || idle) {
        h = ((Math.sin(t * SWEEP) + 1) / 2) * (N - 3) + 1;
      }

      let top = -1;
      let best = 0;
      cards.forEach((card) => {
        const d = card.i - h;
        const infl = Math.exp(-(d * d) / (2 * 1.15 * 1.15));
        if (inside && infl > best) {
          best = infl;
          top = card.i;
        }

        const intro = t > card.delay ? 1 : 0;
        const targetY = intro ? -LIFT * infl : -150;
        const targetS = intro ? infl : 0;
        for (let k = 0; k < 4; k += 1) {
          const dh = dt / 4;
          card.v += ((targetY - card.y) * K - card.v * C) * dh;
          card.y += card.v * dh;
          card.vs += ((targetS - card.s) * K - card.vs * C) * dh;
          card.s += card.vs * dh;
        }
        card.el.style.opacity = intro ? "1" : "0";
        const fanOffset = inside && !reduce && card.i !== top
          ? (card.i < h ? 1 : -1) * 60 * Math.exp(-((card.i - h) ** 2) / (2 * 1.15 * 1.15))
          : 0;
        card.el.style.transform = `translate3d(${card.base + fanOffset}px,${card.y}px,0) rotateY(${-10 * card.s}deg)`;
        if (card.shade) {
          card.shade.style.opacity = String(Math.max(0, card.i * 0.045 - card.s * 0.35));
        }
      });
      cards.forEach((card) => {
        card.el.style.zIndex = inside && card.i === top ? "100" : String(N - card.i);
      });
      frameId = requestAnimationFrame(frame);
    }

    layout();
    stage.addEventListener("pointermove", handlePointerMove);
    stage.addEventListener("pointerleave", handlePointerLeave);
    stage.addEventListener("load", layout, true);
    window.addEventListener("resize", layout);
    document.fonts.ready.then(layoutWhenFontsReady);
    frameId = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      stage.removeEventListener("pointermove", handlePointerMove);
      stage.removeEventListener("pointerleave", handlePointerLeave);
      stage.removeEventListener("load", layout, true);
      window.removeEventListener("resize", layout);
      cards.forEach((card) => {
        card.el.removeEventListener("focus", card.onFocus);
        card.el.removeEventListener("blur", card.onBlur);
      });
    };
  }, [leaders]);

  if (leaders.length === 0) return null;

  return (
    <section id="directory" className={styles.section} aria-label="Alumni leaders">
      <div className={styles.inner}>
        <div className={styles.head}>
          <div>
            <h2 className={styles.title}>Alumni Leaders</h2>
            <p className="mt-1 text-[13px] text-[#5B6385]">
              Hover along the row to meet the people who made PPGIT proud.
            </p>
          </div>
          <Link href="/directory" className={styles.all}>
            View all →
          </Link>
        </div>
        <div ref={stageRef} className={styles.stage} role="group" aria-label="Featured alumni">
          {leaders.map((alum, index) => (
            <LeaderCard
              key={alum.id}
              alum={alum}
              index={index}
              setCardRef={(cardIndex, element) => {
                cardRefs.current[cardIndex] = element;
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
