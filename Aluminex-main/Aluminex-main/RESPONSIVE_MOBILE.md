# Product Requirements Document (PRD): Mobile App UI & Omniscreen Responsive Architecture
**Project:** PPGIT Alumnex (Alumni Digital Platform)  
**Document Version:** 1.0.0  
**Status:** Approved / Engineering Baseline  
**Scope:** Mobile-First UX/UI, Omniscreen Adaptation (320px to 4K Displays), Touch Ergonomics & PWA Readiness  
**Target Audience:** UI/UX Designers, Frontend Engineers, Mobile Developers, QA & Product Leads  
**Last Updated:** September 2026  

---

## 1. Executive Summary & Product Vision

### 1.1 Objective
The **PPGIT Alumnex** platform is designed with a **Mobile-First, Omniscreen-Adaptive Philosophy**. Over 68% of alumni access collegiate portals, career referrals, and event notifications via mobile smartphones (iOS & Android). This document defines the engineering and design specifications required to ensure that every page, card, modal, navigation bar, and admin control adapts fluidly across all screen sizes without horizontal scroll leaks, touch-target clipping, or performance degradation.

### 1.2 Core Pillars
- **Zero Breakage Across Form Factors:** Flawless rendering from 320px (compact smartphones) to 3840px (4K ultra-wide monitors).
- **Thumb-Zone Ergonomics:** Critical navigation and interactive triggers positioned in natural one-handed thumb-reach zones.
- **Fluid Layouts Over Rigid Pixels:** Modern CSS container queries, clamp-based typography (`clamp()`), and dynamic viewport units (`100dvh`).
- **App-Like Feel (PWA Ready):** Native mobile gestures, bottom-sheet drawers, swipeable carousels, and installability on iOS and Android home screens.

---

## 2. Screen Resolution & Device Matrix

| Device Class | Viewport Width | Typical Hardware Devices | Layout Strategy |
| :--- | :--- | :--- | :--- |
| **Micro Mobile (`xs`)** | `< 375px` | iPhone SE (1st gen), Galaxy A-series, JioPhone Next | 1-Column, condensed badges, stacked CTA buttons |
| **Standard Mobile (`sm`)** | `375px – 639px` | iPhone 13/14/15/16, Pixel 8/9, Galaxy S23/S24 | 1-Column, sticky header + bottom nav, swipe cards |
| **Phablet & Folded (`md`)** | `640px – 767px` | iPhone Pro Max, Galaxy Z Fold (outer), Pixel Fold | 1 or 2-Column flexible grid, expanded margins |
| **Tablet (`lg`)** | `768px – 1023px` | iPad 10.2", iPad Air, Galaxy Tab S9, Surface Go | 2-Column grid, hybrid sidebar/topbar navigation |
| **Laptop / Tablet Pro (`xl`)** | `1024px – 1279px`| MacBook Air 13", iPad Pro 12.9", Surface Pro | 3-Column grid, full desktop horizontal header |
| **Desktop (`2xl`)** | `1280px – 1535px`| 1080p Monitors, MacBook Pro 16", iMac 24" | 4-Column showcase grid, max-width bounded container |
| **Ultra-Wide (`3xl+`)** | `1536px – 3840px`| 1440p QHD, 4K UHD, 34" Curved Monitors | Centered container (`max-w-7xl`), ambient glows |

---

## 3. Visual Breakpoint & Device Mapping

```
 320px          375px          640px          768px          1024px         1280px         1536px+
   |──────────────|──────────────|──────────────|──────────────|──────────────|──────────────|
   xs (Compact)     sm (Mobile)    md (Phablet)   lg (Tablet)    xl (Laptop)    2xl (Desktop)  3xl (Ultra)
   [---- 1-Column Mobile UI ----]  [-- 2-Col --]  [--- 3-Col Grid ---]  [---- 4-Col Grid ----]
   (Bottom Nav + Slide Drawer)                    (Horizontal Mega Header + Expanded Dashboard)
```

---

## 4. Mobile Ergonomics: Thumb-Zone Architecture

Mobile interaction relies on one-handed thumb interaction. The screen is segmented into three ergonomic reach tiers:

```
┌────────────────────────────────────────┐  ▲
│  [Logo]                 [Search] [☰]  │  │  Hard-to-Reach Zone (Top 20%)
│                                        │  │  - Reserved for passive headers, status
├────────────────────────────────────────┤  ▼
│                                        │  ▲
│         Active Content Area            │  │  Natural Viewing Zone (Mid 45%)
│     - Alumni Profile Showcase          │  │  - Reading text, cards, photos
│     - Event Details & News Stories     │  │  - Vertical scroll container
│                                        │  │
├────────────────────────────────────────┤  ▼
│                                        │  ▲
│     Natural Thumb Reach Area           │  │  Prime Interactive Zone (Bottom 35%)
│  [ Unlock / Submit CTA Buttons ]       │  │  - Primary actions (Apply, Tribute, Unlock)
│  ┌──────────────────────────────────┐  │  │  - Bottom navigation bar
│  │ Home  Directory  Events  Admin  │  │  │  - Filter triggers & swipe sheets
│  └──────────────────────────────────┘  │  │
└────────────────────────────────────────┘  ▼
```

### 4.1 Touch Targets & Interaction Rules
1. **Minimum Touch Target Size:** Every button, icon, link, and toggle must occupy at least **`44px × 44px`** (Apple Human Interface Guidelines) and **`48px × 48px`** (Google Material Design).
2. **Spacing Between Targets:** Minimum `8px` tap clearance to prevent accidental mis-taps.
3. **No Unwanted iOS Zoom:** All `<input>` fields must use `font-size: 16px` (`text-base` or minimum `1rem`) on screens `< 768px` to disable Safari's auto-zoom behavior on focus.
4. **Active State Feedback:** Instant micro-animations (`whileTap={{ scale: 0.97 }}`) or active class highlights (`active:scale-[0.98]`).

---

## 5. Component-by-Component Adaptation Specs

### 5.1 Global Header & Navigation

| Feature | Mobile View (`< 768px`) | Desktop View (`>= 1024px`) |
| :--- | :--- | :--- |
| **Brand Logo** | Compact Icon + "Alumnex" (`w-8 h-8` badge, hidden sub-tagline) | Full Logo + Subtitle + "PPG" College Badge |
| **Navigation Links** | Hidden behind Animated Drawer Hamburger (`Menu` icon) | Full horizontal menu bar with icons & badges |
| **Search Trigger** | Search icon button with instant modal launch | Full search pill with `Ctrl + K` badge indicator |
| **Quick Action** | Compact "+ Tribute" or user avatar icon | Dual CTAs: "+ Write Tribute" & "Admin Portal" |
| **Backdrop Drawer** | Slide-in from right with dark overlay (`framer-motion`) | Not applicable (inline desktop links) |
| **Bottom Navigation** | Persistent glassmorphic bottom bar (`Home`, `Directory`, `Events`, `Admin`) | Hidden (desktop uses top header) |

---

### 5.2 Hero Section (`HeroSection.tsx`)

| Screen Tier | Layout Behavior | Typography & Visuals |
| :--- | :--- | :--- |
| **Mobile (`< 640px`)** | Single column vertical stack. Primary CTA button full-width (`w-full`). | Headline: `text-3xl font-black`. Metric badges arranged in a 2x2 grid. |
| **Tablet (`640px – 1023px`)** | Centered 1-column layout with side-by-side CTA buttons (`flex-row justify-center`). | Headline: `text-4xl sm:text-5xl`. Ambient glow behind title. |
| **Desktop (`>= 1024px`)** | Asymmetric 2-column hero: Left text copy, right interactive glass card preview. | Headline: `text-5xl lg:text-6xl`. Full 4-stat metric ledger banner. |

---

### 5.3 Alumni Profile Directory & Cards (`AlumniCard.tsx`)

- **Mobile View (`< 640px`):**
  - Grid: `grid-cols-1` (single vertical column).
  - Avatar: Positioned at top-left with score pill at top-right.
  - Bio: Truncated to 2 lines (`line-clamp-2`) with "View Full Profile" modal trigger.
  - Touch Actions: Full-width tap card opens slide-up bottom sheet with complete career milestones and endorsement quote.
- **Tablet (`640px – 1023px`):**
  - Grid: `grid-cols-2 gap-4`.
  - Balanced card height with flex-grow layout.
- **Desktop (`>= 1024px`):**
  - Grid: `grid-cols-3 xl:grid-cols-4 gap-6`.
  - Hover elevation with 3D tilt micro-interactions.

---

### 5.4 Faculty Tributes Feed (`StaffTributeFeed.tsx`)

- **Mobile Adaptation:**
  - Nostalgic throwback photo displayed full width (`aspect-video` or `aspect-[4/3]`) above the story.
  - Celebrate / Applause button anchored at card bottom with bold counter.
  - Write Tribute Floating Action Button (FAB) anchored at bottom-right (`fixed bottom-20 right-4 z-40`).
- **Desktop Adaptation:**
  - Multi-column masonry layout (`columns-1 md:columns-2 lg:columns-3`).
  - Side-by-side author details and professor endorsement badge.

---

### 5.5 Events & Meets Section (`EventsSection.tsx`)

- **Mobile Adaptation:**
  - Horizontal swipe carousel (`overflow-x-auto snap-x snap-mandatory flex gap-4 pb-4`) allowing users to swipe through upcoming summits.
  - Prominent "Register / RSVP" bottom sheet button.
- **Desktop Adaptation:**
  - Standard 3-column event card grid with hover glow effects and date badge chips.

---

### 5.6 Admin Portal & Password Login Gate (`/admin`)

#### Password Login Gate (`AdminLoginGate.tsx`):
- **Mobile (`< 640px`):**
  - Card width: `w-full max-w-sm px-4 mx-auto`.
  - Input field: `text-base` (16px) with large eye toggle button (`w-10 h-10` touch target).
  - Submit button: Full-width `py-3.5` finger-friendly trigger.
  - Safe-area bottom padding: `pb-8` to clear mobile gesture home-bars (iPhone notch/bar).
- **Desktop (`>= 1024px`):**
  - Floating centered glassmorphic card with ambient mesh blur background.

#### Admin Management Dashboard:
- **Mobile (`< 768px`):**
  - Top navigation bar collapses secondary links into icon buttons.
  - KPI counter cards arranged in a scrollable horizontal deck (`grid-cols-2` with compact text).
  - Tab selector (`Alumni`, `Events`, `News`, `Articles`, `Tributes`, `Jobs`) turns into a horizontal scroll pill bar (`overflow-x-auto no-scrollbar`).
  - Table / Records transform from tabular rows into **stacked mobile card view**.
- **Desktop (`>= 768px`):**
  - Standard 6-card KPI grid (`lg:grid-cols-6`), full data tables with inline edit/delete action bars.

---

### 5.7 Modals & Overlays (Submit Tribute, Change Password, Search)

```
   Desktop Experience                        Mobile Experience
┌────────────────────────────┐            ┌────────────────────────────┐
│      Centered Modal        │            │                            │
│  ┌──────────────────────┐  │            │                            │
│  │   Modal Dialog       │  │  =======>  ├────────────────────────────┤
│  │   [Form Fields]      │  │            │  ▲ [Drag Pill Indicator]   │
│  │   [Cancel]  [Save]   │  │            │  │ Slide-up Bottom Sheet   │
│  └──────────────────────┘  │            │  │ [Touch Friendly Form]   │
│                            │            │  │ [Full Width Buttons]    │
└────────────────────────────┘            └────────────────────────────┘
```

- **Mobile View:** Modals automatically convert to **Slide-up Bottom Sheets**:
  - Drag handle pill (`w-12 h-1.5 bg-slate-300 rounded-full mx-auto mb-3`) indicating swipeability.
  - Rounded top corners (`rounded-t-3xl`).
  - Swipe down gesture to dismiss.
  - Anchored to bottom edge with `pb-[env(safe-area-inset-bottom,16px)]`.
- **Desktop View:** Centered overlay dialog with backdrop blur and escape key handler.

---

## 6. CSS & Tailwind Utility Guidelines

### 6.1 Safe Area Inset Support
Ensure content avoids being occluded by mobile device notches, camera punch-holes, and system home bars:

```css
/* Custom safe area utilities */
.safe-top {
  padding-top: env(safe-area-inset-top, 0px);
}
.safe-bottom {
  padding-bottom: env(safe-area-inset-bottom, 16px);
}
.min-h-screen-dynamic {
  min-height: 100dvh; /* Handles dynamic browser address bars */
}
```

### 6.2 Responsive Typography Scale (`clamp`)

| Element | CSS Clamp Rule | Mobile (375px) | Tablet (768px) | Desktop (1280px+) |
| :--- | :--- | :---: | :---: | :---: |
| **Hero Title (`h1`)** | `clamp(2rem, 5vw + 1rem, 3.75rem)` | 32px (`2rem`) | 44px (`2.75rem`) | 60px (`3.75rem`) |
| **Section Title (`h2`)** | `clamp(1.5rem, 3vw + 0.75rem, 2.5rem)` | 24px (`1.5rem`) | 32px (`2rem`) | 40px (`2.5rem`) |
| **Card Title (`h3`)** | `clamp(1.125rem, 1.5vw + 0.5rem, 1.5rem)`| 18px (`1.125rem`)| 20px (`1.25rem`) | 24px (`1.5rem`) |
| **Body Text (`p`)** | `clamp(0.875rem, 0.5vw + 0.75rem, 1rem)` | 14px (`0.875rem`)| 15px (`0.938rem`)| 16px (`1rem`) |
| **Badges / Footers** | `clamp(0.688rem, 0.3vw + 0.6rem, 0.75rem)`| 11px | 11.5px | 12px |

---

## 7. Progressive Web App (PWA) & Native Readiness

### 7.1 Web App Manifest Specification (`manifest.json`)
```json
{
  "name": "PPGIT Alumnex — Alumni Platform",
  "short_name": "PPGIT Alumnex",
  "description": "Official Alumni Portal of PPG Institute of Technology",
  "start_url": "/",
  "display": "standalone",
  "orientation": "portrait",
  "background_color": "#07130E",
  "theme_color": "#0E382B",
  "icons": [
    {
      "src": "/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

### 7.2 Native App Shell Features
1. **Standalone Windowing:** When launched from home screen, browser navigation chrome (URL bar, bottom toolbar) is hidden for a full native app immersion.
2. **Pull to Refresh:** Mobile feeds (Directory, News, Tributes) support native or custom touch pull-to-refresh.
3. **Smooth Scroll Physics:** Enabled via `-webkit-overflow-scrolling: touch` and CSS `scroll-smooth`.

---

## 8. Performance & Asset Delivery on Mobile Networks

1. **Next.js Image Optimization (`next/image`):**
   - Must provide responsive `sizes` attribute:
     ```tsx
     <Image
       src={photoUrl}
       alt="Alumnus"
       fill
       sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
       className="object-cover"
       priority={isHero}
     />
     ```
   - Automated conversion to AVIF and WebP for 60%+ smaller mobile payloads.
2. **Animation Throttling:**
   - Detect low-power or slow devices using `window.matchMedia('(prefers-reduced-motion: reduce)')`.
   - Reduce heavy background particle effects and complex blur filters on low-end mobile devices.
3. **Lazy Loading:** All non-hero images and heavy modals rendered dynamically via code-splitting.

---

## 9. QA & Device Verification Checklist

- [ ] **Viewport Metatag:** Verified `viewport="width=device-width, initial-scale=1, viewport-fit=cover"` present in HTML `<head>`.
- [ ] **No Horizontal Overflow:** Zero horizontal scrollbar on any page at `320px`, `375px`, `414px`, `768px`, and `1024px`.
- [ ] **Input Zoom Verification:** Tapping password or form inputs on iOS Safari does NOT trigger unwanted screen auto-zooming.
- [ ] **Touch Target Sizing:** All buttons and interactive icons pass minimum 44px tap bounding box audits.
- [ ] **Bottom Navigation Safe Margins:** Bottom navigation and floating action buttons do not overlap with iPhone home indicator bar.
- [ ] **Admin Portal Responsiveness:** Admin password gate and management dashboard successfully operate and edit records on smartphone screens.
- [ ] **Modal to Bottom-Sheet Transition:** Forms render cleanly without being clipped by the virtual software keyboard.
