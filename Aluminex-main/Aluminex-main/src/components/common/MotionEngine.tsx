"use client";

/**
 * MotionEngine is disabled to prevent React 19 / Next.js Turbopack SSR-client
 * hydration attribute mismatches. All animations across Alumnex are handled
 * natively by Framer Motion and optimized CSS keyframes.
 */
export function MotionEngine() {
  return null;
}
