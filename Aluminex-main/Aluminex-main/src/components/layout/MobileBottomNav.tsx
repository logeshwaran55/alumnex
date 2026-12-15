"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Home,
  Users,
  Calendar,
  GraduationCap,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const BOTTOM_NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/", icon: Home },
  { label: "Directory", href: "/directory", icon: Users },
  { label: "Events", href: "/events", icon: Calendar },
  { label: "Tributes", href: "/tributes", icon: GraduationCap },
];

export const MobileBottomNav: React.FC = () => {
  const pathname = usePathname();

  // If in admin page, keep the bottom nav but show Home / Exit option
  const isAdminPath = pathname.startsWith("/admin") || pathname.startsWith("/alumnex/admin");

  return (
    <aside
      aria-label="Mobile Bottom Navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-2xl border-t border-slate-200/80 shadow-[0_-4px_25px_rgba(0,0,0,0.08)] pb-[calc(env(safe-area-inset-bottom,0px)+0.4rem)] pt-1.5 px-2 transition-all duration-300"
    >
      <nav className="max-w-md mx-auto flex items-center justify-around">
        {BOTTOM_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/" || pathname === "/alumnex"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center justify-center min-w-[56px] min-h-[48px] py-1 px-2 rounded-2xl transition-all duration-200 cursor-pointer ${
                isActive
                  ? "text-[#14213D] font-bold"
                  : "text-slate-500 hover:text-slate-900 active:scale-95"
              }`}
            >
              {/* Active pill background */}
              {isActive && (
                <motion.div
                  layoutId="mobileBottomNavActive"
                  className="absolute inset-0 bg-[#F7F9FC] rounded-2xl -z-10 border border-[#CBD5E1]"
                  transition={{ type: "spring", stiffness: 450, damping: 32 }}
                />
              )}

              <div className="relative">
                <Icon
                  className={`w-5 h-5 transition-transform duration-200 ${
                    isActive ? "scale-110 text-[#14213D]" : "text-slate-500"
                  }`}
                />
                {isActive && (
                  <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-[#14213D]" />
                )}
              </div>

              <span
                className={`text-[10px] mt-1 tracking-tight leading-none transition-all ${
                  isActive ? "font-bold text-[#202938]" : "font-medium text-slate-500"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};
