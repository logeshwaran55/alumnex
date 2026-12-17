"use client";

import React, { useMemo, useState } from "react";
import { ArrowRight, Code2, Cog, Cpu, PenTool } from "lucide-react";
import { StaffTributePost } from "@/types/alumnex";
import { TributeDetailModal } from "@/components/modals/TributeDetailModal";

interface StaffTributeFeedProps {
  tributes: StaffTributePost[];
  selectedCollege: string;
  onOpenSubmitModal: () => void;
  onTributeUpdated: (updated: StaffTributePost) => void;
}

const getDepartmentPresentation = (department: string) => {
  const normalized = department.toLowerCase();

  if (normalized.includes("electronics") || normalized.includes("ece")) {
    return {
      label: "ECE",
      banner: "from-[#0B6E69] to-[#14213D]",
      accent: "border-[#0B6E69]",
      button: "bg-[#0B6E69] hover:bg-[#095A56]",
      Icon: Cpu,
    };
  }

  if (normalized.includes("computer science") || normalized.includes("cse")) {
    return {
      label: "Computer Science",
      banner: "from-[#1F5FBF] to-[#14213D]",
      accent: "border-[#1F5FBF]",
      button: "bg-[#1F5FBF] hover:bg-[#194D9C]",
      Icon: Code2,
    };
  }

  if (normalized.includes("mechanical") || normalized.includes("mechatronic")) {
    return {
      label: "Mechanical",
      banner: "from-[#9A4F08] to-[#14213D]",
      accent: "border-[#9A4F08]",
      button: "bg-[#9A4F08] hover:bg-[#7D4007]",
      Icon: Cog,
    };
  }

  return {
    label: department.replace(/^Department of\s*/i, "").split("&")[0].trim() || "Faculty",
    banner: "from-[#14213D] to-[#263B68]",
    accent: "border-[#14213D]",
    button: "bg-[#14213D] hover:bg-[#263B68]",
    Icon: Cpu,
  };
};

const getProfessorInitials = (name: string) => {
  const parts = name.replace(/^Dr\.?\s*/i, "").replace(/\./g, "").trim().split(/\s+/);
  if (parts.length < 2) return parts[0]?.slice(0, 2).toUpperCase() || "PP";
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const StaffTributeFeed: React.FC<StaffTributeFeedProps> = ({
  tributes,
  selectedCollege,
  onOpenSubmitModal,
  onTributeUpdated,
}) => {
  const [selectedDepartment, setSelectedDepartment] = useState("All departments");
  const [selectedTribute, setSelectedTribute] = useState<StaffTributePost | null>(null);

  const collegeTributes = useMemo(
    () =>
      tributes.filter(
        (tribute) =>
          (!tribute.approvalStatus || tribute.approvalStatus === "approved") &&
          (!selectedCollege || selectedCollege === "all" || tribute.collegeId === selectedCollege)
      ),
    [tributes, selectedCollege]
  );

  const departments = useMemo(
    () =>
      Array.from(
        new Set(collegeTributes.map((tribute) => getDepartmentPresentation(tribute.department).label))
      ),
    [collegeTributes]
  );

  const filteredTributes = useMemo(
    () =>
      selectedDepartment === "All departments"
        ? collegeTributes
        : collegeTributes.filter(
            (tribute) => getDepartmentPresentation(tribute.department).label === selectedDepartment
          ),
    [collegeTributes, selectedDepartment]
  );
  const emptySlotCount = Math.max(0, 16 - filteredTributes.length);

  const handleTributeUpdated = (updated: StaffTributePost) => {
    setSelectedTribute(updated);
    onTributeUpdated(updated);
  };

  return (
    <section id="tributes" className="px-4 pb-8 pt-4 sm:px-6 sm:pb-10 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div>
          <h2 className="font-display text-xl font-bold leading-tight text-[#14213D] sm:text-2xl">
            Honoring the Titans of Coimbatore Academia
          </h2>
          <p className="mt-1 text-[11px] leading-4 text-[#4A5568] sm:text-xs">
            Heartfelt gratitude letters from graduates to the faculty who shaped their engineering journey.
          </p>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Filter tributes by department">
          {["All departments", ...departments].map((department) => {
            const isSelected = selectedDepartment === department;
            return (
              <button
                key={department}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedDepartment(department)}
                className={`min-h-8 rounded-full border px-3 text-[10px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCA311] focus-visible:ring-offset-2 ${
                  isSelected
                    ? "border-[#14213D] bg-[#14213D] text-white"
                    : "border-[#CBD5E1] bg-white text-[#14213D] hover:bg-[#F1F4F8]"
                }`}
              >
                {department}
              </button>
            );
          })}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 min-[1280px]:grid-cols-4 sm:gap-4">
          {filteredTributes.map((tribute) => {
            const presentation = getDepartmentPresentation(tribute.department);
            const DepartmentIcon = presentation.Icon;

            return (
              <button
                key={tribute.id}
                type="button"
                onClick={() => setSelectedTribute(tribute)}
                aria-label={`Read tribute for ${tribute.professorName}, shared by ${tribute.authorName}`}
                className="group flex min-h-[232px] w-full flex-col overflow-hidden rounded-xl border border-[#DDE2EA] bg-white text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#AAB6C7] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3157A4] focus-visible:ring-offset-2"
              >
                <div className={`relative h-[84px] w-full shrink-0 overflow-hidden bg-gradient-to-br ${presentation.banner}`}>
                  <div
                    className="absolute inset-0 opacity-20"
                    aria-hidden="true"
                    style={{
                      backgroundImage:
                        "linear-gradient(to right, #ffffff35 1px, transparent 1px), linear-gradient(to bottom, #ffffff35 1px, transparent 1px)",
                      backgroundSize: "22px 22px",
                    }}
                  />
                  <span className="absolute left-2.5 top-2.5 rounded bg-white px-2 py-1 text-[8px] font-extrabold uppercase tracking-wide text-[#14213D]">
                    {presentation.label}
                  </span>
                  <DepartmentIcon
                    className="absolute right-4 top-1/2 h-12 w-12 -translate-y-1/2 text-white/30"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                </div>

                <div className="flex flex-1 flex-col px-3 pb-3">
                  <span className="relative -mt-6 flex h-12 w-12 items-center justify-center rounded-full border-4 border-white bg-white text-sm font-bold text-[#0B6E69] shadow-sm">
                    {getProfessorInitials(tribute.professorName)}
                  </span>

                  <h3 className="mt-1.5 truncate text-[13px] font-bold leading-4 text-[#14213D]">
                    {tribute.professorName}
                  </h3>
                  <p className="mt-0.5 truncate text-[10px] leading-4 text-[#4A5568]">
                    {tribute.professorTitle}
                  </p>

                  <div className={`mt-2 rounded-r-md border-l-2 ${presentation.accent} bg-[#F5F6F8] px-2.5 py-2`}>
                    <p className="line-clamp-2 text-[10px] leading-[1.45] text-[#4A5568]">
                      {tribute.tributeStory}
                    </p>
                  </div>

                  <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                    <div className="min-w-0">
                      <p className="truncate text-[9px] font-bold leading-3 text-[#14213D]">
                        {tribute.authorName}
                      </p>
                      <p className="truncate text-[9px] leading-3 text-[#4A5568]">
                        {tribute.authorBatch}
                      </p>
                    </div>
                    <span
                      className={`inline-flex min-h-7 shrink-0 items-center gap-1 rounded-md px-2 text-[9px] font-bold text-white transition-colors ${presentation.button}`}
                    >
                      Read tribute <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}

          {Array.from({ length: emptySlotCount }, (_, index) => (
            <div
              key={`empty-tribute-slot-${index}`}
              aria-hidden="true"
              className="flex min-h-[232px] flex-col overflow-hidden rounded-xl border border-dashed border-[#CBD5E1] bg-white"
            >
              <div className="h-[84px] shrink-0 bg-gradient-to-br from-[#F1F4F8] to-[#E8EDF4]" />
              <div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 text-center">
                <div className="h-9 w-9 rounded-full border border-[#DDE2EA] bg-[#F7F9FC]" />
                <span className="text-[10px] font-medium text-[#4A5568]">
                  More tributes coming soon
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-xl bg-[#14213D] p-5 text-white sm:flex-row sm:items-center sm:px-6">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#FCA311]">
              Alumni campaign
            </p>
            <h3 className="mt-1 font-display text-base font-bold leading-tight sm:text-lg">
              Remember a professor who changed your life?
            </h3>
            <p className="mt-1 max-w-xl text-[11px] leading-4 text-[#D5DBE8]">
              Share a few lines about the teacher who shaped your journey. Your tribute will appear
              here for the whole community to read.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSubmitModal}
            className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-md bg-[#FCA311] px-4 text-xs font-bold text-[#14213D] transition-colors hover:bg-[#FFB32C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#14213D]"
          >
            <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
            Submit your tribute
          </button>
        </div>
      </div>

      <TributeDetailModal
        tribute={selectedTribute}
        isOpen={Boolean(selectedTribute)}
        onClose={() => setSelectedTribute(null)}
        onTributeUpdated={handleTributeUpdated}
        onOpenWriteTribute={onOpenSubmitModal}
      />
    </section>
  );
};
