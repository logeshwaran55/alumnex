"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  PenTool,
  MessageSquareHeart,
  ArrowRight,
  Sparkles
} from "lucide-react";
import { StaffTributePost } from "@/types/alumnex";
import { CardFolderTribute } from "@/components/tributes/CardFolderTribute";
import { TributeDetailModal } from "@/components/modals/TributeDetailModal";

interface StaffTributeFeedProps {
  tributes: StaffTributePost[];
  selectedCollege: string;
  onSelectCollege?: (collegeId: string) => void;
  onOpenSubmitModal: () => void;
  onTributeUpdated: (updated: StaffTributePost) => void;
}

export const StaffTributeFeed: React.FC<StaffTributeFeedProps> = ({
  tributes,
  selectedCollege,
  onSelectCollege: _onSelectCollege,
  onOpenSubmitModal,
  onTributeUpdated,
}) => {
  const [selectedTribute, setSelectedTribute] = useState<StaffTributePost | null>(null);

  const filteredTributes = useMemo(() => {
    const approved = tributes.filter((t) => !t.approvalStatus || t.approvalStatus === "approved");
    if (!selectedCollege || selectedCollege === "all") {
      return approved;
    }
    return approved.filter((t) => t.collegeId === selectedCollege);
  }, [tributes, selectedCollege]);

  const handleModalTributeUpdated = (updated: StaffTributePost) => {
    setSelectedTribute(updated);
    onTributeUpdated(updated);
  };

  return (
    <section id="tributes" className="py-16 sm:py-24 bg-[#F8FAFC] text-slate-900 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200/80 text-xs font-bold font-mono uppercase tracking-wider mb-3">
              <Heart className="w-3.5 h-3.5 fill-[#D97706] text-[#D97706]" />
              Campus Chronicles & Professor Tributes
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#0F172A] tracking-tight">
              Honoring the Titans of Coimbatore Academia
            </h2>

            <p className="mt-3 text-sm sm:text-base text-[#475569] max-w-2xl leading-relaxed">
              Memories, gratitude letters, and timeless classroom lessons penned by alumni to the legendary professors and staff who forged PPG&apos;s finest engineering and arts minds.
            </p>
          </div>

          {/* Call-to-action button */}
          <motion.button
            whileHover={{ y: -3, scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            onClick={onOpenSubmitModal}
            className="px-6 py-3.5 rounded-2xl font-bold font-sans text-xs sm:text-sm text-white bg-[#892C30] hover:bg-[#6E1E22] hover:shadow-lg shadow-md transition-all flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <PenTool className="w-4 h-4 text-white" />
            <span>Write a Staff Tribute Story</span>
          </motion.button>
        </div>

        {/* PPGIT Tribute Tag */}
        <div className="mt-6 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-[#F2D5D6] text-xs font-semibold text-[#0F172A]">
          <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
          <span>Honoring the Esteemed Engineering Professors & Lab Mentors of PPG Institute of Technology</span>
        </div>

        {/* Dynamic Animated Tributes Feed (Folder Grid with Zero Overlap) */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Submit Tribute Callout Folder Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            whileHover={{ y: -6, transition: { duration: 0.25 } }}
            className="relative w-full h-[520px] rounded-[30px] overflow-hidden cursor-pointer border-[8px] sm:border-[10px] border-[#0E0E14] dark:border-slate-800 shadow-2xl transition-all duration-300 select-none flex flex-col justify-between bg-gradient-to-br from-[#1E1114] via-[#0E0E14] to-[#0A0A0E] text-white p-6 sm:p-7 group"
            onClick={onOpenSubmitModal}
          >
            {/* Top Folder Index Pill */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded border border-amber-400/25">
                ALUMNI CALLOUT
              </span>
              <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20 text-amber-400">
                <MessageSquareHeart className="w-5 h-5" />
              </div>
            </div>

            {/* Middle Content */}
            <div className="my-auto">
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold leading-snug text-white">
                Remember a Professor who changed your life?
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-3 leading-relaxed">
                Whether it was late hours in the machine shop, a life-altering recommendation letter, or words of encouragement during campus placement — pen your tribute today and place it in the campus archive.
              </p>
            </div>

            {/* Bottom Folder Button */}
            <div className="pt-4 border-t border-white/15">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenSubmitModal();
                }}
                className="w-full py-3.5 px-4 rounded-xl text-xs sm:text-sm font-bold font-sans text-white bg-gradient-to-r from-[#892C30] via-[#BA382C] to-[#F15E2F] hover:from-[#6E1E22] hover:to-[#D4471B] shadow-lg shadow-rose-950/40 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <PenTool className="w-4 h-4 text-white" />
                <span>Submit Your Tribute Now</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>
            </div>
          </motion.div>

          {/* Dynamic Card Folder Tributes */}
          <AnimatePresence mode="popLayout">
            {filteredTributes.map((tribute, idx) => (
              <CardFolderTribute
                key={tribute.id}
                tribute={tribute}
                index={idx}
                onSelect={(trib) => setSelectedTribute(trib)}
                onTributeUpdated={onTributeUpdated}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Complete Tribute Story Reader Modal */}
        <TributeDetailModal
          tribute={selectedTribute}
          isOpen={Boolean(selectedTribute)}
          onClose={() => setSelectedTribute(null)}
          onTributeUpdated={handleModalTributeUpdated}
          onOpenWriteTribute={onOpenSubmitModal}
        />

      </div>
    </section>
  );
};
