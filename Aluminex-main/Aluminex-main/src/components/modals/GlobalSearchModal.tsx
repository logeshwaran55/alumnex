"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  X,
  Award,
  Heart,
  ArrowRight,
  Sparkles
} from "lucide-react";
import { AlumniProfile } from "@/types/alumnex";
import { searchAlumnexDirectory, SearchResults } from "@/services/alumnexService";

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAlumni: (alumni: AlumniProfile) => void;
  onSelectCollege?: (collegeId: string) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectAlumni,
  onSelectCollege: _onSelectCollege,
}) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults>({
    alumni: [],
    tributes: [],
  });
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery("");
      setResults({ alumni: [], tributes: [] });
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleSearchChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    if (val.trim()) {
      const res = await searchAlumnexDirectory(val);
      setResults(res);
    } else {
      setResults({ alumni: [], tributes: [] });
    }
  };

  const hasResults =
    results.alumni.length > 0 ||
    results.tributes.length > 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center pt-2 sm:pt-24 p-2 sm:p-4 pb-[calc(env(safe-area-inset-bottom,0px)+1rem)]">
          
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
          />

          {/* Command Palette Dialog */}
          <motion.div
            initial={{ scale: 0.94, y: -20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: -15, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="relative w-full max-w-2xl bg-white text-slate-900 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10"
          >
            {/* Search Input Bar */}
            <div className="relative px-4 sm:px-5 py-3.5 sm:py-4 bg-white border-b border-slate-200 flex items-center gap-2.5 sm:gap-3">
              <Search className="w-5 h-5 text-[#14213D] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={handleSearchChange}
                placeholder="Search PPGIT alumni by name, company, department (CSE, ECE, Mech, BME...), professor, or skill..."
                className="w-full text-base sm:text-sm font-medium font-sans text-slate-900 placeholder-slate-400 focus:outline-none bg-transparent"
              />
              {query && (
                <button
                  onClick={() => {
                    setQuery("");
                    setResults({ alumni: [], tributes: [] });
                  }}
                  className="p-1 rounded-full text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={onClose}
                aria-label="Close search"
                title="Close"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 bg-slate-100 border border-slate-200 cursor-pointer flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Results Container */}
            <div className="max-h-[65vh] overflow-y-auto p-4 space-y-4">
              
              {query.trim() === "" ? (
                <div className="py-8 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#3157A4] border border-emerald-100 flex items-center justify-center mx-auto mb-3">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold font-sans text-slate-800">
                    Quick Search Across PPG Institute of Technology
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1 max-w-xs mx-auto">
                    Type an alumni name, company like NVIDIA or Siemens, or an engineering department like CSE or Mechatronics.
                  </p>

                  {/* Quick Department Suggestion Chips */}
                  <div className="mt-4 flex flex-wrap justify-center gap-2 max-w-md mx-auto">
                    {["CSE & AI", "ECE & VLSI", "Mech & Robotics", "Biomedical Engg", "IT & Cloud"].map((dept) => (
                      <motion.button
                        key={dept}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          setQuery(dept.split(" ")[0]);
                          handleSearchChange({ target: { value: dept.split(" ")[0] } } as any);
                        }}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold font-tech bg-slate-100 text-slate-700 hover:text-[#3157A4] hover:bg-emerald-50 border border-slate-200 cursor-pointer transition-colors"
                      >
                        {dept}
                      </motion.button>
                    ))}
                  </div>
                </div>
              ) : !hasResults ? (
                <div className="py-8 text-center text-slate-400">
                  <Search className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p className="text-xs font-bold font-sans text-slate-600">No matching records found for &ldquo;{query}&rdquo;</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Try searching for &ldquo;PPGIT&rdquo;, &ldquo;NVIDIA&rdquo;, &ldquo;CSE&rdquo;, or &ldquo;Robotics&rdquo;</p>
                </div>
              ) : (
                <div className="space-y-4">
                  
                  {/* Alumni Results */}
                  {results.alumni.length > 0 && (
                    <div>
                      <span className="text-[11px] font-bold font-tech uppercase tracking-wider text-[#3157A4] flex items-center gap-1.5 mb-2">
                        <Award className="w-3.5 h-3.5 text-[#14213D]" />
                        Ranked Alumni ({results.alumni.length})
                      </span>
                      <div className="space-y-1.5">
                        {results.alumni.map((alum) => (
                          <motion.div
                            key={alum.id}
                            whileHover={{ x: 4 }}
                            onClick={() => {
                              onSelectAlumni(alum);
                              onClose();
                            }}
                            className="p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50/70 border border-slate-200/80 hover:border-emerald-300 transition-colors flex items-center justify-between cursor-pointer group"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-[#F7F9FC] text-[#3157A4] flex items-center justify-center font-bold font-tech text-xs">
                                {alum.fallbackInitials}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <h4 className="text-xs font-bold font-sans text-slate-900 group-hover:text-[#3157A4]">
                                    {alum.name}
                                  </h4>
                                  <span className="text-[10px] font-bold font-tech text-amber-900 bg-amber-100 px-1.5 py-0.2 rounded border border-amber-200">
                                    Rank #{alum.rank}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-500 font-sans">
                                  {alum.currentRole} at {alum.company} • {alum.collegeShort} ({alum.batchYear})
                                </p>
                              </div>
                            </div>
                            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#14213D] group-hover:translate-x-0.5 transition-all" />
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Staff Tribute Results */}
                  {results.tributes.length > 0 && (
                    <div>
                      <span className="text-[11px] font-bold font-tech uppercase tracking-wider text-amber-800 flex items-center gap-1.5 mb-2">
                        <Heart className="w-3.5 h-3.5 text-[#D97706]" />
                        Staff Tributes ({results.tributes.length})
                      </span>
                      <div className="space-y-1.5">
                        {results.tributes.map((trib) => (
                          <motion.div
                            key={trib.id}
                            whileHover={{ x: 4 }}
                            onClick={() => {
                              onClose();
                              const el = document.getElementById("tributes");
                              el?.scrollIntoView({ behavior: "smooth" });
                            }}
                            className="p-3 rounded-2xl bg-slate-50 hover:bg-amber-50/70 border border-slate-200/80 hover:border-amber-300 transition-colors flex items-center justify-between cursor-pointer group"
                          >
                            <div>
                              <h4 className="text-xs font-bold font-sans text-slate-900 group-hover:text-amber-900">
                                {trib.professorName} ({trib.collegeName})
                              </h4>
                              <p className="text-[11px] text-slate-600 line-clamp-1 italic">
                                &ldquo;{trib.tributeStory}&rdquo;
                              </p>
                              <span className="text-[10px] text-[#3157A4] font-sans font-medium">
                                By {trib.authorName} ({trib.authorBatch})
                              </span>
                            </div>
                            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-800 transition-transform" />
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              )}

            </div>

            {/* Search Footer info */}
            <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-tech">
              <span>Tip: Press <kbd className="font-mono bg-white px-1 py-0.5 rounded border border-slate-200 text-slate-600">Esc</kbd> anytime to dismiss</span>
              <span className="font-medium text-[#3157A4]">Alumnex Unified PPG Index</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
