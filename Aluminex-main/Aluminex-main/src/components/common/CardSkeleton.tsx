import React from "react";

/**
 * Placeholder shown while live data loads, so a section never flashes empty / "no results" or sits blank.
 * Pure CSS (animate-pulse), no hooks, safe in server and client components. Sized like the real alumni cards
 * to keep layout shift at zero.
 */
export const CardSkeleton: React.FC<{ tall?: boolean }> = ({ tall = true }) => (
  <div
    aria-hidden="true"
    className="rounded-[28px] overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 animate-pulse"
  >
    <div className={`${tall ? "h-56 sm:h-64" : "h-40"} bg-slate-200 dark:bg-slate-800`} />
    <div className="p-4 sm:p-5 space-y-3">
      <div className="h-6 w-3/4 rounded-md bg-slate-200 dark:bg-slate-800" />
      <div className="h-4 w-1/2 rounded-md bg-slate-200 dark:bg-slate-800" />
      <div className="h-3 w-2/3 rounded-md bg-slate-100 dark:bg-slate-800/70" />
      <div className="h-3 w-3/5 rounded-md bg-slate-100 dark:bg-slate-800/70" />
      <div className="h-14 rounded-2xl bg-slate-100 dark:bg-slate-800/70" />
      <div className="h-11 rounded-full bg-slate-200 dark:bg-slate-800" />
    </div>
  </div>
);

export const CardSkeletonGrid: React.FC<{ count?: number; tall?: boolean; className?: string }> = ({
  count = 4,
  tall = true,
  className = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6",
}) => (
  <div className={className} role="status" aria-label="Loading">
    {Array.from({ length: count }).map((_, i) => (
      <CardSkeleton key={i} tall={tall} />
    ))}
  </div>
);
