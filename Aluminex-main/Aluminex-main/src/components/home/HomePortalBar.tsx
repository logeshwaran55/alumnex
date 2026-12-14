"use client";

import React from "react";
import Link from "next/link";
import {
  Users,
  Calendar,
  GraduationCap,
  BookOpen,
  Newspaper,
  LayoutGrid,
  ChevronRight,
} from "lucide-react";

interface HomePortalBarProps {
  onOpenPagesMenu: () => void;
}

const QUICK_PAGE_LINKS = [
  { label: "Directory", href: "/directory", icon: Users },
  { label: "Events", href: "/events", icon: Calendar },
  { label: "Tributes", href: "/tributes", icon: GraduationCap },
  { label: "Articles", href: "/articles", icon: BookOpen },
  { label: "Campus News", href: "/news", icon: Newspaper },
];

/** Clean single-line institutional bar below the hero with quick page links and popup menu trigger. */
export const HomePortalBar: React.FC<HomePortalBarProps> = ({ onOpenPagesMenu }) => {
  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
        <div className="hidden md:flex items-center gap-2 text-xs text-gray-600 shrink-0">
          <span className="w-2 h-2 rounded-full bg-gray-900 shrink-0" />
          <span className="font-bold text-gray-900">Explore Portal</span>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        </div>

        <nav
          aria-label="Portal quick links"
          className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden py-0.5 flex-1 md:flex-initial"
        >
          {QUICK_PAGE_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-gray-700 bg-gray-50 hover:bg-gray-100 hover:text-gray-900 border border-gray-200 transition-colors whitespace-nowrap shrink-0"
              >
                <Icon className="w-3.5 h-3.5 text-gray-700 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onOpenPagesMenu}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-gray-900 hover:bg-gray-800 text-white border border-gray-900 transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
          <span>All Pages Menu</span>
        </button>
      </div>
    </div>
  );
};
