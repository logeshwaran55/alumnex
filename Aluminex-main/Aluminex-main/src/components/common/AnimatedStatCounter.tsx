"use client";

import React, { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

interface AnimatedStatCounterProps {
  value: string;
  className?: string;
}

export const AnimatedStatCounter: React.FC<AnimatedStatCounterProps> = ({
  value,
  className = "",
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-20px" });
  const prefersReducedMotion = useReducedMotion();
  const [displayString, setDisplayString] = useState(value);

  useEffect(() => {
    // Parse prefix, numeric component, decimal count, and suffix
    const match = value.match(/^([^0-9.]*)([0-9,]+(?:\.[0-9]+)?)(.*)$/);
    if (!match) {
      setDisplayString(value);
      return;
    }

    const prefix = match[1] || "";
    const numStr = match[2].replace(/,/g, "");
    const targetNum = parseFloat(numStr);
    const decimals = numStr.includes(".") ? numStr.split(".")[1].length : 0;
    const suffix = match[3] || "";

    if (isNaN(targetNum) || prefersReducedMotion || !isInView) {
      setDisplayString(value);
      return;
    }

    // Krookle PRD 4.3.6: requestAnimationFrame count-up, 1500ms, exponential deceleration
    // currentVal = target * (1 - 2^(-10 * progress)); the exact target is shown at the end.
    const DURATION_MS = 1500;
    const start = performance.now();
    let frame = 0;
    const format = (n: number) =>
      `${prefix}${n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / DURATION_MS);
      if (progress >= 1) {
        setDisplayString(value);
        return;
      }
      const current = targetNum * (1 - Math.pow(2, -10 * progress));
      setDisplayString(format(decimals === 0 ? Math.round(current) : current));
      frame = requestAnimationFrame(tick);
    };
    setDisplayString(format(0));
    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [value, isInView, prefersReducedMotion]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {displayString}
    </span>
  );
};
