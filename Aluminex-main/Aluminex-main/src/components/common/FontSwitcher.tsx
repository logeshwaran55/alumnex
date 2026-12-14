"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Type, Sparkles, Check } from "lucide-react";

type FontOption = "outfit" | "bricolage" | "syne";

export const FontSwitcher: React.FC = () => {
  const [activeFont, setActiveFont] = useState<FontOption>("outfit");
  const [isOpen, setIsOpen] = useState(false);

  const applyFont = (font: FontOption) => {
    setActiveFont(font);
    localStorage.setItem("alumnex-font", font);
    const root = document.documentElement;
    if (font === "outfit") {
      root.style.setProperty("--active-display-font", "var(--font-outfit)");
    } else if (font === "bricolage") {
      root.style.setProperty("--active-display-font", "var(--font-bricolage)");
    } else if (font === "syne") {
      root.style.setProperty("--active-display-font", "var(--font-syne)");
    }
  };

  useEffect(() => {
    // Check saved font preference
    const saved = localStorage.getItem("alumnex-font") as FontOption | null;
    if (saved && ["outfit", "bricolage", "syne"].includes(saved)) {
      applyFont(saved);
    } else {
      applyFont("outfit");
    }
  }, []);

  const fonts: { id: FontOption; name: string; tag: string; description: string }[] = [
    {
      id: "outfit",
      name: "Outfit Geometric",
      tag: "Recommended",
      description: "Punchy, ultra-crisp modern tech & executive curves",
    },
    {
      id: "bricolage",
      name: "Bricolage Grotesque",
      tag: "Quirky & Catchy",
      description: "Flared ink-traps, high personality & editorial swagger",
    },
    {
      id: "syne",
      name: "Syne Avant-Garde",
      tag: "Futuristic",
      description: "Wide geometric display with high impact presence",
    },
  ];

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <AnimatePresence>
        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-30"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 450, damping: 28 }}
              className="relative z-40 mb-3 w-72 rounded-2xl bg-[#0F172A] border border-emerald-500/30 p-3 shadow-2xl shadow-black/80 backdrop-blur-xl text-white"
            >
              <div className="flex items-center justify-between pb-2 border-b border-emerald-500/20 mb-2">
                <div className="flex items-center gap-2">
                  <Type className="w-4 h-4 text-[#F59E0B]" />
                  <span className="text-xs font-bold font-tech text-white uppercase tracking-wider">
                    Catchy Font Studio
                  </span>
                </div>
                <span className="text-[10px] text-emerald-300/70 font-mono">Live Toggle</span>
              </div>

              <div className="space-y-1.5">
                {fonts.map((f) => {
                  const isSelected = activeFont === f.id;
                  return (
                    <button
                      key={f.id}
                      onClick={() => applyFont(f.id)}
                      className={`w-full text-left p-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-between gap-2 border ${
                        isSelected
                          ? "bg-[#0F172A]/80 border-[#F59E0B] shadow-md shadow-amber-950/40"
                          : "bg-[#0F172A]/70 border-emerald-500/10 hover:bg-[#0F172A] hover:border-emerald-500/30"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs font-bold leading-none ${
                              f.id === "outfit"
                                ? "font-outfit"
                                : f.id === "bricolage"
                                ? "font-bricolage"
                                : "font-syne"
                            } ${isSelected ? "text-[#FBBF24]" : "text-white"}`}
                          >
                            {f.name}
                          </span>
                          <span
                            className={`text-[9px] font-semibold px-1.5 py-0.2 rounded ${
                              isSelected
                                ? "bg-[#78350F] text-[#FEF3C7] border border-[#F59E0B]/40"
                                : "bg-emerald-950/60 text-emerald-300"
                            }`}
                          >
                            {f.tag}
                          </span>
                        </div>
                        <p className="text-[10px] text-emerald-200/60 mt-1 line-clamp-1">
                          {f.description}
                        </p>
                      </div>

                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-[#F59E0B] flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3 text-[#0F172A] stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 pt-2 border-t border-emerald-500/15 text-[10px] text-emerald-300/60 text-center">
                Instant real-time preview across all headers & metrics
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Trigger Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#0F172A] hover:bg-[#0F172A] border border-emerald-500/30 hover:border-[#F59E0B]/50 shadow-xl shadow-black/50 text-white text-xs font-bold font-tech backdrop-blur-md cursor-pointer transition-all group"
      >
        <div className="w-5 h-5 rounded-full bg-[#F59E0B]/20 flex items-center justify-center text-[#FBBF24] group-hover:rotate-12 transition-transform">
          <Sparkles className="w-3 h-3 fill-[#FBBF24]" />
        </div>
        <span className="text-emerald-200/90 group-hover:text-white">
          Font: <strong className="text-[#FBBF24] capitalize font-bold">{activeFont}</strong>
        </span>
      </motion.button>
    </div>
  );
};
