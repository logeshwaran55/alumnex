"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Zap,
  Building2,
  TrendingUp,
  Award,
  Calendar,
  GraduationCap,
  BookOpen,
  Sparkles,
  Compass,
} from "lucide-react";

interface SectionHeaderProps {
  label: string;
  title: string;
  summary?: string;
  linkLabel?: string;
  linkHref?: string;
  actions?: React.ReactNode;
  icon?: React.ReactNode;
}

function resolveSectionIcon(label: string, title: string) {
  const t = (label + " " + title).toLowerCase();
  if (t.includes("news") || t.includes("dispatch")) return <Zap className="w-3.5 h-3.5 text-[#3157A4] shrink-0" />;
  if (t.includes("directory") || t.includes("graduate") || t.includes("talent")) return <Building2 className="w-3.5 h-3.5 text-[#16A6A0] shrink-0" />;
  if (t.includes("career") || t.includes("referral") || t.includes("jobs")) return <TrendingUp className="w-3.5 h-3.5 text-[#16A6A0] shrink-0" />;
  if (t.includes("achievement") || t.includes("honor") || t.includes("spotlight")) return <Award className="w-3.5 h-3.5 text-[#3157A4] shrink-0" />;
  if (t.includes("event") || t.includes("meet") || t.includes("reunion")) return <Calendar className="w-3.5 h-3.5 text-[#16A6A0] shrink-0" />;
  if (t.includes("tribute") || t.includes("faculty") || t.includes("professor")) return <GraduationCap className="w-3.5 h-3.5 text-[#3157A4] shrink-0" />;
  if (t.includes("article") || t.includes("perspective") || t.includes("research")) return <BookOpen className="w-3.5 h-3.5 text-[#16A6A0] shrink-0" />;
  if (t.includes("timeline") || t.includes("legacy")) return <Compass className="w-3.5 h-3.5 text-[#3157A4] shrink-0" />;
  return <Sparkles className="w-3.5 h-3.5 text-[#16A6A0] shrink-0" />;
}

/**
 * Shared collegiate section header:
 * - Upper collegiate label with icon
 * - Elegant, high-contrast academic headline
 * - Helpful one-line summary
 * - Primary link with animated arrow
 */
export const SectionHeader: React.FC<SectionHeaderProps> = ({
  label,
  title,
  summary,
  linkLabel,
  linkHref,
  actions,
  icon,
}) => {
  const displayIcon = icon || resolveSectionIcon(label, title);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="w-full mb-6 pb-3 border-b border-slate-200"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 mb-1 text-xs font-semibold text-[#3157A4]">
            {displayIcon}
            <span>{label}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14213D] leading-tight">
            {title}
          </h2>
          {summary && (
            <p className="mt-1 text-xs sm:text-sm text-[#718096] max-w-2xl leading-relaxed">
              {summary}
            </p>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {actions && <div className="shrink-0">{actions}</div>}
          {linkLabel && linkHref && (
            <Link
              href={linkHref}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#3157A4] hover:text-[#16A6A0] transition-colors group shrink-0"
            >
              <span>{linkLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          )}
        </div>
      </div>
    </motion.div>
  );
};
