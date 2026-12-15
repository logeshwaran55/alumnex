"use client";

import React from "react";

export const Footer: React.FC = () => {
  return (
    <footer
      suppressHydrationWarning
      className="w-full bg-[#14213D] text-[#D5DBE8] py-7 px-4 sm:px-6 text-sm leading-relaxed"
    >
      <div className="max-w-[1152px] mx-auto">
        NH-209, Sathy Road, Saravanampatti, Coimbatore 641035
        <br />
        alumni@ppg.edu.in · +91 422 236 9900
        <br />© {new Date().getFullYear()} Alumnex, PPGIT
      </div>
    </footer>
  );
};
