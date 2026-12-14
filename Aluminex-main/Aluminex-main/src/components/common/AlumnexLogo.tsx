import React from "react";
import Image from "next/image";
import { withBasePath } from "@/lib/basePath";

interface AlumnexLogoProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  isLightOnDark?: boolean;
  className?: string;
}

export const AlumnexLogo: React.FC<AlumnexLogoProps> = ({
  size = "md",
  showTagline = false,
  isLightOnDark = false,
  className = "",
}) => {
  const imageSizes = {
    sm: "h-9 w-auto",
    md: "h-12 sm:h-13 w-auto",
    lg: "h-14 sm:h-16 w-auto",
  };

  if (isLightOnDark) {
    return (
      <div className={`flex items-center select-none ${className}`}>
        <div className="bg-white/95 px-3 py-1.5 rounded-2xl shadow-sm border border-emerald-400/30 flex items-center group-hover:scale-102 transition-transform">
          <Image
            src={withBasePath("/images/alumnex-logo-brand.png")}
            alt="Alumnex - Where Journeys Connect"
            width={138}
            height={100}
            priority={size === "md" || size === "lg"}
            className={`${imageSizes[size]} object-contain`}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center select-none ${className}`}>
      <div className="relative flex items-center group-hover:scale-102 transition-transform">
        <Image
          src={withBasePath("/images/alumnex-logo-brand.png")}
          alt="Alumnex - Where Journeys Connect"
          width={138}
          height={100}
          priority
          className={`${imageSizes[size]} object-contain drop-shadow-2xs`}
        />
      </div>
    </div>
  );
};
