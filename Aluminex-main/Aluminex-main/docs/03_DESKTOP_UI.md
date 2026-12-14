# Product Requirements Document (PRD): Desktop UI & Omniscreen Architecture
**Project:** PPGIT Alumnex (Alumni Digital Platform)  
**Document Version:** 1.0.0  
**Status:** Approved / Specification Baseline  
**Scope:** Desktop & Large Viewport UX/UI, Mega-Nav Headers, Multi-Column Grids, Ultra-Wide 4K Scaling, Hover States & Desktop Ergonomics  
**Target Audience:** Frontend Engineers, UI/UX Designers, Accessibility Specialists & QA Leads  
**Last Updated:** October 2026  

---

## 1. Executive Summary & Desktop Vision

### 1.1 Purpose
While over 65% of casual browsing takes place on smartphones, **high-intent professional actions**—such as administrative profile curation, deep technical article authoring, 100-point alumni scorecard audits, and comprehensive alumni roster browsing—overwhelmingly occur on desktop workstations and high-resolution laptop displays.

This document defines the engineering and design specifications for the **PPGIT Alumnex Desktop User Interface (1024px to 3840px)**.

### 1.2 Core Desktop Objectives
- **Information Density Without Clutter:** High visual fidelity with spacious 3-to-4 column data displays, taking full advantage of widescreen real estate.
- **Micro-Interactions & Hover Dynamics:** Delicate 3D tilt perspective cards, spring-animated nav indicators, and interactive confetti burst physics.
- **Ultra-Wide 4K Bounded Canvas:** Bounding main containers with `max-w-7xl` or `max-w-[1440px]` to prevent horizontal text stretching on 34" curved monitors and 4K screens.
- **Academic Cursor Theming:** Seamless desktop cursor enhancement (`grad-cap-cursor-32.png`) providing distinctive institutional delight on pointer interactions.

---

## 2. Desktop Viewport & Breakpoint Matrix

| Viewport Tier | Resolution Range | Primary Device Targets | Layout Behavior |
| :--- | :--- | :--- | :--- |
| **Laptop (`xl`)** | `1024px – 1279px` | MacBook Air 13", iPad Pro 12.9" (landscape) | Full horizontal header, 3-column alumni grid, side-by-side metric tiles |
| **Desktop (`2xl`)** | `1280px – 1535px` | 1080p FHD Monitors, MacBook Pro 16", iMac 24" | 3/4-column alumni grid, side-by-side search & filter controls, expanded cards |
| **Widescreen QHD (`3xl`)**| `1536px – 2559px` | 1440p QHD Monitors, 27" 4K Displays | Bounded centered layout (`max-w-7xl`), expanded ambient radial glows |
| **Ultra-Wide / 4K (`4xl`)**| `2560px – 3840px` | 34" 21:9 Curved Monitors, 32" 4K Pro Displays | Centered container, ambient dark emerald margins, fixed viewport centering |

---

## 3. Desktop Navigation & Global Mega-Header

### 3.1 Architecture (`Header.tsx`)
1. **Glassmorphic Fixed Bar:** `fixed top-0 inset-x-0 h-20` with `bg-white/75 backdrop-blur-xl` transitioning on scroll (`> 15px`) to `bg-white/92 backdrop-blur-2xl shadow-sm border-b border-slate-200/80`.
2. **Structural Zero-Overlap Spacer:** Sibling spacer `h-20` ensuring content below never gets occluded by the fixed header.
3. **Animated Session Pill Indicator:** Utilizes Framer Motion's `layoutId="navbar-session-shade"` with a physical spring (`stiffness: 450, damping: 32`) sliding smoothly beneath links on hover and route changes.
4. **Desktop Utility Stack:**
   - Global Search Command Palette Trigger (`Ctrl + K` badge).
   - Real-time Notifications Bell with interactive dropdown.
   - Quick Action "+ Post to Directory" pill with active scale dynamics.
   - User Profile Avatar with dropdown drawer (My Profile, Drafts, Saved Referrals, Account Settings, Logout).

---

## 4. Section-by-Section Desktop Layout Specifications

### 4.1 Hero Section (`HeroSection.tsx`)
- **Headline Scaling:** Dynamic typographic scale using Erode Serif (`text-5xl lg:text-6xl`) with high-contrast emerald text gradients.
- **Campus Slideshow Carousel:** Centered visual showcase cycling every 5 seconds with animated active dot progress indicators.
- **4-Column Metric Ledger:** 4 balanced KPI cards (`grid-cols-2 lg:grid-cols-4`) displaying verified alumni totals, placement records, and referral opportunities.

### 4.2 Top Ranked Alumni Showcase (`TopAlumniShowcase.tsx`)
- **Multi-Column Grid:** `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`.
- **Desktop Cards:** Full 128px profile photo, 10-star rating bar, company badge, and management quote snippet.
- **Hover Physics:** Y-axis lift (`-4px`) and subtle emerald border glow (`rgba(103, 185, 154, 0.45)`).

### 4.3 Faculty Tributes Masonry Feed (`HomeTributesSection.tsx`)
- **Multi-Column Grid:** Dynamic 3-column card arrangement highlighting throwback polaroid photography alongside student tributes.
- **Applause Reactions:** Interactive celebration button with live counter increments and confetti triggers.

### 4.4 Desktop Modal Dialogs (`AlumniDetailModal.tsx`, `GlobalSearchModal.tsx`)
- **Positioning:** Centered overlay dialog with backdrop blur (`backdrop-blur-sm`).
- **Scale:** `max-w-3xl` or `max-w-2xl` with spring scale transition (`scale: 0.94 -> 1.0`).
- **Keyboard Access:** Dismissal on `Escape` key, focus trapping, and keyboard navigation.

### 4.5 Admin Control Center (`/admin`)
- **Dual-Pane Layout:** Persistent 270px dark emerald sidebar (`adm-sidebar`) with grouped navigation links (`Alumni`, `Events`, `Articles`, `News`, `Tributes`, `Jobs`, `Footer`, `Settings`).
- **Sticky Top Bar:** Action header with live counter badges, quick "Add New Record" triggers, and search filtering.
- **Desktop Data Tables:** High-density table view with sortable columns, inline status badges, action icon buttons (Edit, Delete, Preview), and multi-select actions.

---

## 5. Desktop Interaction & Accessibility Standards

1. **Hover & Focus Parity:** Every hover state (`:hover`) is accompanied by a discernible focus-visible state (`:focus-visible`) for keyboard accessibility.
2. **Hardware Acceleration:** All card transitions utilize CSS `transform` and `opacity` properties to ensure smooth 60fps / 120fps rendering on high-refresh ProMotion and gaming displays.
3. **Cursor Grace:** Academic mortarboard cursor applies across all interactive tags while gracefully resetting to system `text` cursor on inputs and textareas.
