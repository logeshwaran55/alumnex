# Product Requirements Document (PRD): Alumnex Digital Portfolio & Institutional Platform
**Project:** PPGIT Alumnex (Alumni Digital Platform & Portfolio)  
**Document Version:** 1.0.0  
**Status:** Approved / Specification Baseline  
**Scope:** Core Platform Architecture, Alumni Directory, Faculty Tributes, Career Referral Exchange, Event Ledger, Admin Portal & Security  
**Target Audience:** Product Managers, Frontend & Backend Engineers, UI/UX Designers, College Leadership & QA Leads  
**Last Updated:** October 2026  

---

## 1. Executive Summary & Product Vision

### 1.1 Mission & Overview
**PPGIT Alumnex** is the official digital alumni ledger and career acceleration platform dedicated exclusively to **PPG Institute of Technology (PPGIT)**, Saravanampatti, Coimbatore (Approved by AICTE, New Delhi & Affiliated to Anna University, Chennai). 

The platform bridges graduated alumni across global technology corridors (Silicon Valley, Singapore, Bengaluru, London, UAE) with current undergraduate students, distinguished faculty members, and institutional management. Alumnex is engineered as a hybrid platform that functions simultaneously as a showcase portfolio of graduate achievement, a verified alumni network, a career opportunity exchange, and an administrative record system.

### 1.2 Core Value Propositions
1. **Verified Institutional Ledger:** Zero unverified claims. Every alumnus profile is mapped to graduation batches, engineering departments (CSE, ECE, Mechanical, BME, Agricultural, Mechatronics, AI&DS), and verified achievements.
2. **Faculty Recognition & Nostalgic Tributes:** A dedicated digital sanctuary for alumni to submit emotional and professional tributes, throwback photographs, and heartfelt memories honoring beloved professors.
3. **Internal Career Referral Exchange:** A closed-loop career gateway where alumni at Tier-1 MNCs and high-growth startups post direct referrals and mentorship slots for fellow PPGIT graduates.
4. **Omniscreen & Native Ergonomics:** A responsive, PWA-ready web application engineered to perform seamlessly on compact smartphones, tablets, laptops, and ultra-wide 4K workstations.
5. **Real-Time Synchronous Admin Governance:** Instant reactive state synchronization between the public portal and the administrative governance panel, backed by resilient local storage and Supabase cloud synchronization.

---

## 2. User Personas & Core Journeys

### 2.1 Persona Matrix

| Persona | Role / Description | Primary Motivations | Key Platform Interactions |
| :--- | :--- | :--- | :--- |
| **Alumnus (Global Tech Leader)** | Graduated 2012–2022; Software Architect / VP in tech corridor | Reconnecting with batchmates, hiring PPGIT talent, honoring professors | Browsing directory, posting referral jobs, submitting faculty tributes, updating profile |
| **Current Student / Fresh Graduate** | Final-year engineering student at PPGIT | Seeking verified job referrals, career mentorship, industry insight | Searching alumni directory, applying for referrals, reading alumni articles |
| **Faculty Member / Department Head** | Professor or HoD at PPGIT campus | Celebrating student achievements, reading student tributes, tracking placements | Reading tributes feed, attending homecoming conclaves |
| **Institutional Administrator** | College management, placement cell, principal's office | Managing alumni roster, moderating submissions, editing hero banners, updating footer | Accessing password-protected `/admin` portal, reviewing pending articles, updating records |

---

## 3. System Architecture & Feature Modules

### 3.1 Platform Topology
The application is structured into seven tightly integrated functional pillars:

```
┌────────────────────────────────────────────────────────────────────────┐
│                   PPGIT ALUMNEX MASTER ARCHITECTURE                     │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │
      ┌────────────────────────────┼────────────────────────────┐
      ▼                            ▼                            ▼
┌───────────────┐          ┌───────────────┐          ┌──────────────────┐
│ Alumni Roster │          │ Tributes Feed │          │ Career Referrals │
│ - 100-pt rank │          │ - Professor   │          │ - MNC postings   │
│ - 10-star bar │          │   throwbacks  │          │ - 1-click apply  │
│ - Batch filter│          │ - Celebration │          │ - Direct contact │
└───────────────┘          └───────────────┘          └──────────────────┘
      │                            │                            │
      ├────────────────────────────┼────────────────────────────┤
      ▼                            ▼                            ▼
┌───────────────┐          ┌───────────────┐          ┌──────────────────┐
│ Campus Events │          │ Articles/News │          │ Admin Governance │
│ - Decennial   │          │ - Thought     │          │ - Password gate  │
│   homecoming  │          │   leadership  │          │ - CRUD controls  │
│ - RSVPs       │          │ - Approvals   │          │ - Real-time sync │
└───────────────┘          └───────────────┘          └──────────────────┘
```

### 3.2 Feature Specification Details

#### Module 1: Alumni Profile Showcase & Directory (`/directory`)
- **Profile Cards:** Avatar with fallback monogram, department badge, current employer, global location, verified badge, 10-star rating bar, and management endorsement quote.
- **Micro-Interactions:** Micro-pop celebration burst on tap for rising alumni (< 7.0 stars), 3D tilt elevation on desktop hover.
- **Directory Search & Filters:** Instant real-time filtering by name, department, graduation year, employment domain, and college affiliation.
- **Detailed Modal / Slide Sheet:** Comprehensive career timeline, verified certifications, mentorship availability, and direct executive relay contact form.

#### Module 2: Faculty Tributes & Nostalgia Sanctuary (`/tributes`)
- **Tribute Cards:** Throwback retro photography with polaroid aesthetic, professor name, department designation, student memory narrative, and celebratory reaction counter.
- **Interactive Submission Flow:** Modal drawer with photo upload, image cropping, professor selection, and heartfelt message submission.

#### Module 3: Career Referrals & Opportunities (`#careers`)
- **Referral Exchange:** Direct alumni postings for software engineering, VLSI design, data engineering, and automation roles.
- **Quick Actions:** "Request Referral", "Save Opportunity", and direct email/LinkedIn connection.

#### Module 4: Events, Reunions & Global Meets (`/events`)
- **Event Types:** Annual Homecomings, Decennial Reconnects, International Webinars, Alumni Sports Galas.
- **RSVP Handling:** Instant attendance registration and calendar integration.

#### Module 5: Technical Articles & Campus News (`/articles`, `/news`)
- **Knowledge Sharing:** Long-form engineering articles and research insights authored by PPGIT alumni.
- **Moderation Workflow:** Multi-stage draft and approval pipeline (Draft -> Pending Review -> Approved & Live).

#### Module 6: Administrative Control Center (`/admin`)
- **Security:** Password-gated entry with session storage authorization and URL token pass-through for trusted container launch.
- **Dashboard Records:** Live management of Alumni Profiles, Hero Carousel Slides, Metric KPI Cards, Footer Configurations, Tributes, Events, Articles, and News.

---

## 4. UI/UX Design System & Brand Identity

### 4.1 Aesthetic Tokens
- **Primary Color:** Collegiate Deep Emerald Forest (`#0E382B`, `#134E39`, `#1D6B50`).
- **Accent Color:** Sage Mint (`#67B99A`, `#10B981`) and Academic Heritage Gold (`#D97706`, `#F59E0B`, `#FBBF24`).
- **Canvas / Background:** Crisp light academic alabaster (`#F8FAFC`, `#F4F8F5`, `#EDF5F1`).
- **Typography:**
  - Headlines & Brand: **Erode** (Display Serif) & **Cinzel Decorative**.
  - Body & UI: **Plus Jakarta Sans** (Ultra-readable sans-serif).
  - Metric Numbers & Badges: **Space Grotesk** (Monospace/Technical).
- **Custom Cursor:** Graduation cap interactive academic pointer across desktop viewports.

---

## 5. Non-Functional Requirements & Compliance

1. **Accessibility (WCAG 2.1 AA):** High contrast ratios on all text elements (minimum 4.5:1), semantic landmark tags (`<header>`, `<main>`, `<nav>`, `<footer>`), and complete keyboard navigability.
2. **Performance SLAs:** Sub-second LCP (< 1.2s), Cumulative Layout Shift < 0.02, Interaction to Next Paint < 45ms.
3. **Data Resilience:** Dual-mode persistence combining optimistic client-side storage with Supabase cloud PostgreSQL replication and automated rollback fallbacks.
4. **Security:** Zero plaintext credentials in client code, sanitized rich-text submissions, and strict origin validation for administrative messaging.
