"use client";

import React from "react";
import Link from "next/link";

interface FooterLinkItem {
  label: string;
  href: string;
}

const linkGroups: { heading: string; links: FooterLinkItem[] }[] = [
  {
    heading: "ALUMNEX",
    links: [
      { label: "Alumni Directory", href: "/directory" },
      { label: "Events & Reunions", href: "/events" },
      { label: "Faculty Tributes", href: "/tributes" },
      { label: "Alumni Articles", href: "/articles" },
      { label: "Campus News", href: "/news" },
    ],
  },
  {
    heading: "INSTITUTE",
    links: [
      { label: "About PPGIT", href: "#" },
      { label: "Admissions", href: "#" },
      { label: "Placement Cell", href: "#" },
      { label: "Announcements", href: "/news" },
      { label: "Contact Us", href: "mailto:alumni@ppg.edu.in" },
    ],
  },
  {
    heading: "GET INVOLVED",
    links: [
      { label: "Join the directory", href: "/directory/create" },
      { label: "Submit an article", href: "/articles" },
      { label: "Write a tribute", href: "/tributes" },
      { label: "Become a mentor", href: "/directory/create" },
    ],
  },
];

const policyLinks: FooterLinkItem[] = [
  { label: "Privacy Policy", href: "#" },
  { label: "Terms & Conditions", href: "#" },
  { label: "Mandatory Disclosure", href: "#" },
];

const footerLinkClassName =
  "text-sm leading-5 text-[#4A5568] transition-colors hover:text-[#A8570A] hover:underline underline-offset-4 focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3157A4]";

const FooterLink: React.FC<FooterLinkItem> = ({ href, label }) => {
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={footerLinkClassName}>
        {label}
      </Link>
    );
  }

  return (
    <a href={href} className={footerLinkClassName}>
      {label}
    </a>
  );
};

const columnHeadingClassName =
  "text-xs font-bold tracking-[0.08em] text-[#A8570A]";

export const Footer: React.FC = () => {
  return (
    <footer
      suppressHydrationWarning
      className="w-full bg-[#14213D] px-[5%] pb-6 pt-10 text-[#D5DBE8]"
    >
      <div className="mx-auto flex max-w-[1152px] flex-col gap-5">
        <div className="rounded-2xl bg-white p-6 text-[#4A5568] sm:p-9">
          <div className="grid grid-cols-2 gap-x-8 gap-y-7 sm:grid-cols-[repeat(auto-fit,minmax(170px,1fr))]">
            <div className="col-span-2 sm:col-span-2">
              <Link
                href="/"
                className="inline-block font-display text-[28px] font-bold leading-none text-[#14213D] focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3157A4]"
                aria-label="Alumnex home"
              >
                Alum<span className="text-[#A8570A]">nex</span>
              </Link>
              <p className="mt-3 text-xs font-bold tracking-[0.1em] text-[#4A5568]">
                PPG INSTITUTE OF TECHNOLOGY
              </p>
              <p className="mt-3 max-w-[450px] text-sm leading-[1.65] text-[#4A5568]">
                The official alumni network of PPG Institute of Technology. Find classmates,
                mentors and opportunities, and stay connected with the campus that shaped you.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {["AICTE Approved", "Anna University", "NAAC A Grade", "NIRF Ranked"].map(
                  (badge) => (
                    <span
                      key={badge}
                      className="rounded-full border border-[#DDE2EA] px-3 py-1 text-xs font-bold leading-4 text-[#A8570A]"
                    >
                      {badge}
                    </span>
                  )
                )}
              </div>
            </div>

            {linkGroups.map((group) => (
              <nav
                key={group.heading}
                aria-label={`Footer ${group.heading.toLowerCase()} links`}
              >
                <h2 className={columnHeadingClassName}>{group.heading}</h2>
                <ul className="mt-3 space-y-2.5">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <FooterLink {...link} />
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          <div className="mt-7 grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-x-8 gap-y-5 border-t border-[#DDE2EA] pt-6">
            <div>
              <h2 className={columnHeadingClassName}>EMAIL</h2>
              <a className={`${footerLinkClassName} mt-2 inline-block`} href="mailto:alumni@ppg.edu.in">
                alumni@ppg.edu.in
              </a>
            </div>
            <div>
              <h2 className={columnHeadingClassName}>PHONE</h2>
              <a className={`${footerLinkClassName} mt-2 inline-block`} href="tel:+914222369900">
                +91 422 236 9900
              </a>
            </div>
            <div>
              <h2 className={columnHeadingClassName}>ADDRESS</h2>
              <p className="mt-2 text-sm leading-5 text-[#4A5568]">
                NH-209, Sathy Road, Saravanampatti, Coimbatore 641035
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#DDE2EA] pt-[18px]">
            <nav aria-label="Footer policies">
              <ul className="flex flex-wrap gap-x-6 gap-y-3">
                {policyLinks.map((link) => (
                  <li key={link.label}>
                    <FooterLink {...link} />
                  </li>
                ))}
              </ul>
            </nav>
            <a
              href="https://ppg.edu.in"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-bold text-[#14213D] underline-offset-4 transition-colors hover:text-[#A8570A] hover:underline focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3157A4] sm:ml-auto"
            >
              PPGIT website ↗
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-2 text-[13px] leading-5 text-[#D5DBE8] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ALUMNEX, PPG INSTITUTE OF TECHNOLOGY. All rights reserved.</p>
          <p>Empowering Future Engineers.</p>
        </div>
      </div>
    </footer>
  );
};
