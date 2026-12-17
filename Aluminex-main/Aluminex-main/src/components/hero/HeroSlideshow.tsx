"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";

const HERO_SLIDES = [
  { src: "/hero/hero-1.webp", position: "center 52%" },
  { src: "/hero/hero-2.webp", position: "center 72%" },
  { src: "/hero/hero-3.webp", position: "center 62%" },
  { src: "/hero/hero-4.webp", position: "center 68%" },
];

export const HeroSlideshow: React.FC = () => {
  const slideshowRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const slideshow = slideshowRef.current;
    if (!slideshow) return;

    let isIntersecting = false;
    const updatePlayback = () => {
      setIsPlaying(document.visibilityState === "visible" && isIntersecting);
    };

    const observer = new IntersectionObserver(([entry]) => {
      isIntersecting = entry.isIntersecting;
      updatePlayback();
    }, { threshold: 0.1 });

    observer.observe(slideshow);
    document.addEventListener("visibilitychange", updatePlayback);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updatePlayback);
    };
  }, []);

  return (
    <div
      ref={slideshowRef}
      aria-hidden="true"
      className="hero-slideshow"
      data-paused={!isPlaying}
    >
      {HERO_SLIDES.map((slide, index) => (
        <Image
          key={slide.src}
          src={slide.src}
          alt=""
          aria-hidden="true"
          fill
          priority={index === 0}
          loading={index === 0 ? undefined : "lazy"}
          sizes="(max-width: 1152px) 100vw, 1152px"
          className={`hero-slideshow__image hero-slideshow__image--${index + 1}`}
          style={{ objectPosition: slide.position }}
        />
      ))}
    </div>
  );
};
