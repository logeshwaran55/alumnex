"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { scrollToPageTop } from "@/lib/scrollUtils";

/**
 * ENVY DESIGN BTT-001 Pattern: Icon-only Back-to-Top Floating Button
 * https://envydesign.jp/patterns/en/back-to-top-icon/#demo
 *
 * Features:
 * - Appears only after scrolling past threshold (~1 screen or 280px).
 * - Sits at bottom right and stays anchored once shown.
 * - Sized appropriately (52px on desktop, 44px on mobile) with generous tap target.
 * - Floats above mobile bottom navigation to prevent accidental obstruction.
 * - Glides back smoothly with easeInOutCubic physics.
 * - Moves keyboard focus to #page-top on completion for accessibility.
 * - Announces completion to screen readers via aria-live polite status.
 * - Desktop hover tooltip label ("Back to top").
 */
export const BackToTopButton: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const isScrollingRef = useRef(false);

  useEffect(() => {
    let ticking = false;

    const checkScroll = () => {
      const scrollY =
        window.scrollY ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0;

      // Threshold: 0.75 of viewport height or 280px minimum
      const threshold = Math.min(400, Math.max(260, window.innerHeight * 0.75));
      setIsVisible(scrollY > threshold);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(checkScroll);
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", checkScroll, { passive: true });
    checkScroll();

    // Listen for screen-reader announcement events
    const handleSrAnnounce = (e: Event) => {
      const customEvent = e as CustomEvent<{ message: string }>;
      if (customEvent.detail?.message) {
        setAnnouncement(customEvent.detail.message);
        setTimeout(() => setAnnouncement(""), 1200);
      }
    };

    window.addEventListener("alumnex_sr_announce", handleSrAnnounce);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", checkScroll);
      window.removeEventListener("alumnex_sr_announce", handleSrAnnounce);
    };
  }, []);

  const handleClick = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (isScrollingRef.current) return;
    isScrollingRef.current = true;

    scrollToPageTop(() => {
      isScrollingRef.current = false;
    });
  }, []);

  return (
    <>
      {/* Screen Reader Live Region */}
      <div className="sr-only" aria-live="polite" role="status">
        {announcement}
      </div>

      {/* Floating Back to Top Button */}
      <button
        type="button"
        id="btt-floating"
        onClick={handleClick}
        aria-label="Back to top"
        tabIndex={isVisible ? 0 : -1}
        className={`group fixed z-40 right-4 sm:right-6 bottom-[calc(env(safe-area-inset-bottom,0px)+4.75rem)] sm:bottom-6 w-11 h-11 sm:w-[52px] sm:h-[52px] rounded-full inline-flex items-center justify-center cursor-pointer select-none touch-manipulation transition-all duration-200 outline-none focus-visible:outline-3 focus-visible:outline-slate-900 dark:focus-visible:outline-white focus-visible:outline-offset-2 bg-[var(--primary-accent,#892C30)] hover:bg-[#6E1E22] text-white shadow-[0_6px_16px_rgba(0,0,0,0.22),0_2px_6px_rgba(0,0,0,0.12)] hover:shadow-[0_8px_22px_rgba(110,30,34,0.35)] active:scale-95 ${
          isVisible
            ? "opacity-100 visible translate-y-0 pointer-events-auto"
            : "opacity-0 invisible translate-y-3 pointer-events-none"
        }`}
      >
        {/* ENVY DESIGN SVG Up Chevron */}
        <svg
          viewBox="0 0 24 24"
          className="w-5 h-5 sm:w-[22px] sm:h-[22px] transition-transform group-hover:-translate-y-0.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 14.5l6-6 6 6" />
        </svg>

        {/* Hover Tooltip Label (Desktop only, ENVY DESIGN .lbl) */}
        <span
          className="absolute right-[calc(100%+10px)] top-1/2 -translate-y-1/2 hidden sm:block px-2.5 py-1.5 rounded-md bg-slate-900/95 dark:bg-slate-800 text-white text-xs font-medium whitespace-nowrap shadow-lg opacity-0 pointer-events-none translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-150"
          aria-hidden="true"
        >
          Back to top
        </span>
      </button>
    </>
  );
};

