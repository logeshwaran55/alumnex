"use client";

import React, { useState, useEffect } from "react";
import { AlumnexLogo } from "@/components/common/AlumnexLogo";
import {
  MapPin,
  Heart,
  Award,
  Building2,
  Mail,
  Phone,
  Calendar,
  ShieldCheck,
  Sparkles,
  ArrowUp,
  ArrowRight,
  Users,
  Briefcase,
  CalendarDays,
  Globe,
  Home,
  Trophy,
  FileText,
  Newspaper,
  History,
} from "lucide-react";
import { FooterData } from "@/types/alumnex";
import { getStoredFooter, saveStoredFooter, DATA_SYNC_EVENT, DEFAULT_PPGIT_FOOTER } from "@/lib/adminDataStore";
import { fetchFooterFromSupabase, subscribeToTableUpdates } from "@/services/supabaseSync";
import { withBasePath } from "@/lib/basePath";
import { scrollToPageTop } from "@/lib/scrollUtils";

function renderInitiativeIcon(name?: string) {
  const key = (name || "").toLowerCase();
  switch (key) {
    case "heart":
      return <Heart className="w-3.5 h-3.5 text-[#D97706] shrink-0" />;
    case "award":
      return <Award className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />;
    case "building":
    case "building2":
      return <Building2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
    case "calendar":
      return <Calendar className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
    case "shield":
    case "shieldcheck":
      return <ShieldCheck className="w-3.5 h-3.5 text-[#F15E2F] shrink-0" />;
    default:
      return <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
  }
}


// Replace these with the real profile URLs.
const SOCIAL_LINKS = [
  { label: "LinkedIn", glyph: "in", href: "https://www.linkedin.com/" },
  { label: "Instagram", glyph: "ig", href: "https://www.instagram.com/" },
  { label: "YouTube", glyph: "▶", href: "https://www.youtube.com/" },
  { label: "X", glyph: "X", href: "https://x.com/" },
  { label: "Facebook", glyph: "f", href: "https://www.facebook.com/" },
];

const FOOTER_STATS = [
  { icon: Users, value: "12,521+", label: "Verified Alumni" },
  { icon: Briefcase, value: "250+", label: "Industry Mentors" },
  { icon: CalendarDays, value: "50+", label: "Events Conducted" },
  { icon: Globe, value: "38+", label: "Countries" },
];

const QUICK_LINKS = [
  { icon: Home, label: "Home", href: "/" },
  { icon: Users, label: "Directory", href: "/directory" },
  { icon: Briefcase, label: "Careers", href: "/#careers" },
  { icon: CalendarDays, label: "Events", href: "/events" },
  { icon: Trophy, label: "Tributes", href: "/tributes" },
  { icon: FileText, label: "Articles", href: "/articles" },
  { icon: Newspaper, label: "News", href: "/news" },
  { icon: History, label: "Our Legacy", href: "/#legacy" },
];


const FooterHeading: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div>
    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 font-mono">{children}</h4>
    <span className="mt-1.5 block h-0.5 w-6 bg-gray-900" />
  </div>
);

export const Footer: React.FC = () => {
  const [footerData, setFooterData] = useState<FooterData>(DEFAULT_PPGIT_FOOTER);
  const [subscribeEmail, setSubscribeEmail] = useState("");

  const handleScrollToTop = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    scrollToPageTop();
  };

  useEffect(() => {
    // 1. Initial cached state after client mount to prevent hydration mismatch
    const cached = getStoredFooter();
    if (cached) setFooterData(cached);

    // 2. Fetch live data from Database / API
    const loadLiveFooter = async () => {
      try {
        const live = await fetchFooterFromSupabase();
        if (live && live.id) {
          setFooterData(live);
          saveStoredFooter(live);
        }
      } catch (err) {
        console.warn("Footer live fetch error:", err);
      }
    };

    loadLiveFooter();

    // 3. Realtime subscription to 'footer' table in Supabase
    const unsub = subscribeToTableUpdates("footer", () => {
      loadLiveFooter();
    });

    // 4. Local storage and cross-tab/admin sync events
    const handleSync = () => {
      setFooterData(getStoredFooter());
    };

    window.addEventListener("alumnex_footer_sync", handleSync);
    window.addEventListener(DATA_SYNC_EVENT, handleSync);
    window.addEventListener("storage", handleSync);

    return () => {
      unsub();
      window.removeEventListener("alumnex_footer_sync", handleSync);
      window.removeEventListener(DATA_SYNC_EVENT, handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  const copyrightFormatted = (footerData.copyrightText || DEFAULT_PPGIT_FOOTER.copyrightText)
    .replace("{year}", new Date().getFullYear().toString());

  return (
    <footer suppressHydrationWarning className="relative overflow-hidden bg-gradient-to-b from-white via-gray-50 to-gray-100 text-gray-800 border-t border-gray-200">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">

          {/* Col 1: Brand & Socials */}
          <div className="space-y-3">
            {footerData.logoImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={withBasePath(footerData.logoImageUrl)}
                alt={footerData.brandTitle || "Alumnex Logo"}
                className="h-9 w-auto object-contain grayscale contrast-125"
              />
            ) : (
              <div className="grayscale contrast-125">
                <AlumnexLogo size="md" showTagline={true} isLightOnDark={false} />
              </div>
            )}
            <p className="text-xs text-gray-600 leading-relaxed max-w-xs">
              {footerData.brandDescription}
            </p>

            <div className="flex items-center gap-2 pt-1">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="w-7 h-7 rounded-full border border-gray-300 bg-white text-gray-800 flex items-center justify-center text-xs font-bold hover:bg-gray-900 hover:text-white hover:border-gray-900 transition-all shadow-2xs"
                >
                  {s.glyph}
                </a>
              ))}
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <FooterHeading>Quick Links</FooterHeading>
            <ul className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              {QUICK_LINKS.map(({ icon: Icon, label, href }) => (
                <li key={label}>
                  <a
                    href={withBasePath(href)}
                    className="group flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    <Icon className="w-3.5 h-3.5 text-gray-700 shrink-0" />
                    <span className="group-hover:translate-x-0.5 transition-transform">{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Contact & Campus */}
          <div>
            <FooterHeading>Contact Us</FooterHeading>
            <div className="mt-3.5 space-y-2 text-xs text-gray-600">
              {footerData.email && (
                <div className="flex items-center gap-2.5">
                  <Mail className="w-3.5 h-3.5 text-gray-700 shrink-0" />
                  <a href={`mailto:${footerData.email}`} className="hover:text-gray-900 transition-colors break-all">
                    {footerData.email}
                  </a>
                </div>
              )}
              {footerData.phone && (
                <div className="flex items-center gap-2.5">
                  <Phone className="w-3.5 h-3.5 text-gray-700 shrink-0" />
                  <a href={`tel:${footerData.phone.replace(/\s+/g, "")}`} className="hover:text-gray-900 transition-colors">
                    {footerData.phone}
                  </a>
                </div>
              )}
              {footerData.campusAddress && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-3.5 h-3.5 mt-0.5 text-gray-700 shrink-0" />
                  <span className="leading-snug">{footerData.campusAddress}</span>
                </div>
              )}
            </div>
          </div>

          {/* Col 4: Stay Connected & Accreditation */}
          <div>
            <FooterHeading>Stay Connected</FooterHeading>
            <p className="mt-3.5 text-xs text-gray-500">
              Get the latest events, alumni dispatches, and reunion updates.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const value = subscribeEmail.trim();
                if (!value) return;
                const to = footerData.email || "";
                window.location.href = `mailto:${to}?subject=${encodeURIComponent("Subscribe me to Alumnex updates")}&body=${encodeURIComponent(`Please add ${value} to the Alumnex updates list.`)}`;
                setSubscribeEmail("");
              }}
              className="mt-2.5 flex items-center rounded-lg border border-gray-300 bg-white pl-2.5 pr-1 py-1"
            >
              <Mail className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <input
                type="email"
                required
                value={subscribeEmail}
                onChange={(e) => setSubscribeEmail(e.target.value)}
                placeholder="Enter email address"
                aria-label="Email address"
                className="min-w-0 flex-1 bg-transparent px-2 text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 inline-flex items-center gap-1 rounded-md bg-gray-900 hover:bg-gray-800 px-2.5 py-1 text-[11px] font-bold text-white transition-colors cursor-pointer"
              >
                Join <ArrowRight className="w-3 h-3" />
              </button>
            </form>
            <div className="mt-3 flex items-center gap-2 text-[11px] text-gray-500">
              <ShieldCheck className="w-3.5 h-3.5 text-gray-700 shrink-0" />
              <span>AICTE Approved · Anna University Affiliated</span>
            </div>
          </div>

        </div>
      </div>

      {/* Standard Slim Bottom Bar */}
      <div className="border-t border-gray-200 bg-gray-900 text-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <p className="text-center sm:text-left">{copyrightFormatted}</p>
          <div className="flex items-center flex-wrap justify-center gap-x-3 gap-y-1">
            {footerData.legalLinks && footerData.legalLinks
              .filter((item) => item.label !== "Verification Standards")
              .sort((a, b) => Number(b.label === "Terms of Service") - Number(a.label === "Terms of Service"))
              .map((item, idx) => (
                <React.Fragment key={item.id}>
                  {idx > 0 && <span className="text-white/30 select-none">|</span>}
                  <a href={withBasePath(item.href || "#")} className="hover:text-white transition-colors">
                    {item.label}
                  </a>
                </React.Fragment>
              ))}
            <span className="text-white/30 select-none">|</span>
            <span>Developed by TechKeyMonk</span>
          </div>
          <button
            type="button"
            onClick={handleScrollToTop}
            aria-label="Back to Top"
            className="group inline-flex items-center gap-1.5 py-1 px-2.5 rounded-lg text-xs font-semibold text-white/90 hover:text-white hover:bg-white/10 active:scale-95 cursor-pointer transition-all touch-manipulation select-none"
          >
            <span>Back to Top</span>
            <ArrowUp className="w-3.5 h-3.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </footer>
  );
};
