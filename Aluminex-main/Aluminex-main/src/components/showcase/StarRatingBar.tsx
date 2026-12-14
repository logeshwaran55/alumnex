import React from "react";
import { Star } from "lucide-react";

interface StarRatingBarProps {
  rating: number; // e.g., 9.8 out of 10
  maxStars?: number; // default 10
  size?: "sm" | "md";
  showNumeric?: boolean;
}

export const StarRatingBar: React.FC<StarRatingBarProps> = ({
  rating,
  maxStars = 10,
  size = "md",
  showNumeric = true,
}) => {
  const iconSize = size === "sm" ? 14 : 16;

  // Render 10 stars with partial filling for fractional points
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <div className="flex items-center gap-0.5 max-sm:leading-none">
        {Array.from({ length: maxStars }).map((_, index) => {
          const fillPercentage = Math.min(
            100,
            Math.max(0, (rating - index) * 100)
          );

          return (
            <div key={index} className="relative inline-block" title={`${rating} / 10`}>
              {/* Background empty star (charcoal/slate tint) */}
              <Star
                size={iconSize}
                className="text-slate-200 fill-slate-200 max-sm:block"
              />

              {/* Foreground filled star with clip-path for exact fraction (e.g. 80% for 9.8 on the 10th star) */}
              {fillPercentage > 0 && (
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: `${fillPercentage}%` }}
                >
                  <Star
                    size={iconSize}
                    className="max-sm:block text-[#D97706] fill-[#F59E0B] drop-shadow-[0_1px_2px_rgba(217,119,6,0.4)]"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showNumeric && (
        <span className="inline-flex items-center justify-center self-center leading-none px-2 py-1 rounded-md text-xs font-bold font-mono tabular-nums whitespace-nowrap bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
          {rating.toFixed(1)}/10.0
        </span>
      )}
    </div>
  );
};
