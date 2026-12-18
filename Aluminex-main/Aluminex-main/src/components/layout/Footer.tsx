"use client";

import React from "react";
import Link from "next/link";
import {
  BriefcaseBusiness,
  Camera,
  CirclePlay,
  Mail,
  MapPin,
  Phone,
  Users,
} from "lucide-react";

const quickLinks = [
  { label: "Alumni Directory", href: "/directory" },
  { label: "Events & Reunions", href: "/events" },
  { label: "Faculty Tributes", href: "/tributes" },
  { label: "Alumni Articles", href: "/articles" },
  { label: "Campus News", href: "/news" },
  { label: "Placement Cell", href: "https://ppg.edu.in", external: true },
  { label: "Contact Us", href: "mailto:alumni@ppg.edu.in", external: true },
];

const socialLinks = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/ppgitincbe/",
    Icon: Users,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/ppg_i_tech/",
    Icon: Camera,
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/channel/UCQerSn-cOyFMji_kGrsTeSw",
    Icon: CirclePlay,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/school/ppg-institute-of-technology/?originalSubdomain=in",
    Icon: BriefcaseBusiness,
  },
];

const accreditationBadges = [
  "AICTE Approved",
  "Anna University",
  "NAAC A Grade",
  "NIRF Ranked",
];

export const Footer: React.FC = () => (
  <footer className="site-footer">
    <div className="site-footer__inner">
      <div className="site-footer__top">
        <Link href="/" className="site-footer__brand" aria-label="Alumnex home">
          <span className="site-footer__wordmark">
            Alum<span>nex</span>
          </span>
          <span className="site-footer__tagline">
            PPG Institute of Technology · Where journeys connect
          </span>
        </Link>
        <nav aria-label="Footer quick links">
          <ul className="site-footer__links">
            {quickLinks.map(({ label, href, external }) => (
              <li key={label}>
                {external ? (
                  <a
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  >
                    {label}
                  </a>
                ) : (
                  <Link href={href}>{label}</Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="site-footer__middle">
        <div className="site-footer__contacts">
          <a className="site-footer__contact" href="mailto:alumni@ppg.edu.in">
            <Mail aria-hidden="true" />
            <span>alumni@ppg.edu.in</span>
          </a>
          <a className="site-footer__contact" href="tel:+914222369900">
            <Phone aria-hidden="true" />
            <span>+91 422 236 9900</span>
          </a>
          <span className="site-footer__contact">
            <MapPin aria-hidden="true" />
            <span>NH-209, Sathy Road, Saravanampatti, Coimbatore 641035</span>
          </span>
        </div>
        <nav className="site-footer__socials" aria-label="PPG Institute social media">
          {socialLinks.map(({ label, href, Icon }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
              <Icon aria-hidden="true" />
            </a>
          ))}
        </nav>
      </div>

      <div className="site-footer__badges" aria-label="Institutional accreditations">
        {accreditationBadges.map((badge) => (
          <span key={badge}>{badge}</span>
        ))}
      </div>

      <div className="site-footer__bottom">
        <p>© 2026 Alumnex, PPG Institute of Technology</p>
        <nav aria-label="Footer legal links">
          <Link href="#">Privacy Policy</Link>
          <span aria-hidden="true">·</span>
          <Link href="#">Terms</Link>
          <span aria-hidden="true">·</span>
          <Link href="#">Mandatory Disclosure</Link>
        </nav>
        <a href="https://ppg.edu.in" target="_blank" rel="noopener noreferrer">
          PPGIT website ↗
        </a>
      </div>
    </div>
  </footer>
);
