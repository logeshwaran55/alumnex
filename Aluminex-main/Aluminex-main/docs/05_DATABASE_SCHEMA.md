# Product Requirements Document (PRD): Data & Schema Architecture
**Project:** PPGIT Alumnex (Alumni Engagement & Administration Platform)  
**Document Version:** 1.0.0  
**Status:** Approved / Specification Baseline  
**Author:** Engineering & Product Architecture Team  
**Last Updated:** September 2026  

---

## 1. Executive Summary & Product Vision

### 1.1 Purpose
This document defines the comprehensive **Data & Schema Requirements** for **PPGIT Alumnex**, the official digital alumni engagement, career referral, faculty tribute, and real-time administration portal for PPG Institute of Technology.

### 1.2 Core Objectives
- **Single Source of Truth:** Establish standardized data definitions for all core platform entities (Alumni Profiles, Faculty Tributes, Job Referrals, Campus Events, Institutional News, Technical Articles, and Administrative Authentication).
- **Scalability & Hybrid Storage:** Support the current instant client-side reactive store (`localStorage` + cross-tab event synchronization) while delivering a production-ready relational schema (PostgreSQL / Supabase / Prisma) for cloud migration.
- **Data Integrity & Scoring Precision:** Standardize the proprietary 100-point Alumni Scorecard Breakdown algorithm and audit trail.
- **Secure Administrative Governance:** Regulate administrative access using password-gated authorization sessions.

---

## 2. System Architecture & Data Topology

```
┌────────────────────────────────────────────────────────────────────────┐
│                          Next.js Frontend                              │
│   (App Router + TailwindCSS + Framer Motion + React 19 Client Tree)    │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │
                    ┌──────────────┴──────────────┐
                    ▼                             ▼
┌──────────────────────────────────────┐  ┌──────────────────────────────┐
│       Client-Side Storage Engine      │  │    Future Cloud Backend      │
│  - localStorage (Persistent Seed)    │  │    - PostgreSQL / Supabase   │
│  - sessionStorage (Auth Token)       │  │    - REST / tRPC / GraphQL    │
│  - CustomEvent (DATA_SYNC_EVENT)     │  │    - Prisma ORM Data Layer   │
└──────────────────────────────────────┘  └──────────────────────────────┘
```

### 2.1 Storage Strategies
1. **Client Tier (Current Active Implementation):**
   - **Persistence:** High-performance browser `localStorage` with seed recovery.
   - **Cross-Tab Synchronization:** Managed through the `storage` event and custom `alumnex_data_sync` event bus.
   - **Session Security:** Temporary `sessionStorage` token key (`ppgit_admin_auth_status`).
2. **Database Tier (Target Cloud Relational Schema):**
   - **RDBMS:** PostgreSQL 16+
   - **Primary Keys:** UUID v4 for distributed writes without ID collisions.
   - **Integrity:** Strict Foreign Key constraints, enum typing, and audit timestamps.

---

## 3. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    COLLEGE ||--o{ ALUMNI_PROFILE : graduates
    COLLEGE ||--o{ STAFF_TRIBUTE_POST : maintains_faculty
    ALUMNI_PROFILE ||--o| SCORECARD_BREAKDOWN : possesses
    ALUMNI_PROFILE ||--o| COLLEGE_ENDORSEMENT : endorsed_with
    ALUMNI_PROFILE ||--o{ CAREER_MILESTONE : tracks
    ALUMNI_PROFILE ||--o{ JOB_REFERRAL : posts_referral
    ALUMNI_PROFILE ||--o{ ALUMNI_ARTICLE : authors
    STAFF_TRIBUTE_POST ||--o{ TRIBUTE_TAG : categorizes
    EVENT_ITEM ||--o{ EVENT_REGISTRATION : records
    ADMIN_SESSION ||--|| ADMIN_CREDENTIAL : authenticates

    COLLEGE {
        string id PK
        string name
        string shortName
        int founded
        string campus
        string alumniCount
        int verifiedRankings
    }

    ALUMNI_PROFILE {
        uuid id PK
        int rank
        string name
        string avatarUrl
        string collegeId FK
        string degree
        string batchYear
        string currentRole
        string company
        string location
        enum domain
        float overallScore
        float starRating
        boolean mentorshipAvailable
        boolean featured
        string linkedinUrl
    }

    SCORECARD_BREAKDOWN {
        uuid id PK
        uuid alumniId FK
        int leadershipInnovation
        int mentorshipContribution
        int industryImpact
        int almaMaterSupport
    }

    STAFF_TRIBUTE_POST {
        uuid id PK
        string professorName
        string department
        string authorName
        string authorBatch
        string authorCompany
        text tributeStory
        string throwbackPhotoUrl
        int celebrationCount
        timestamp createdAt
    }

    JOB_REFERRAL {
        uuid id PK
        string title
        string company
        string location
        string experience
        string alumniName
        string domain
        enum type
        date postedDate
    }

    EVENT_ITEM {
        uuid id PK
        string title
        enum type
        date eventDate
        string time
        string location
        string organizer
        int attendeesCount
        string featuredGuest
        text description
    }

    ALUMNI_ARTICLE {
        uuid id PK
        string title
        text abstract
        string authorName
        string authorRole
        string domain
        date publishedDate
        int downloadsCount
    }
```

---

## 4. Detailed Entity Specifications

### 4.1 `AlumniProfile` Entity
Represents distinguished and registered alumni of PPG Institute of Technology.

| Field Name | Type | Nullable | Constraints / Defaults | Description |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `VARCHAR(64)` / `UUID` | No | Primary Key | Unique alumni record identifier |
| `rank` | `INTEGER` | No | Default: `999` | Relative platform ranking |
| `name` | `VARCHAR(120)` | No | Min length 2 | Full legal or preferred name |
| `avatarUrl` | `TEXT` | No | Valid image URL | Profile photo URL |
| `fallbackInitials` | `VARCHAR(4)` | No | Auto-derived | Initials for placeholder avatar |
| `collegeId` | `VARCHAR(32)` | No | Default: `'ppgit'` | Reference to college affiliation |
| `collegeName` | `VARCHAR(120)`| No | Default: `'PPGIT'` | Full institution name |
| `degree` | `VARCHAR(120)`| No | Required | Degree obtained (e.g. B.E. CSE) |
| `batchYear` | `VARCHAR(16)` | No | e.g. `'2022'` | Graduation year |
| `currentRole` | `VARCHAR(120)`| No | Required | Current employment designation |
| `company` | `VARCHAR(120)`| No | Required | Current company / employer |
| `location` | `VARCHAR(120)`| No | Default: `'India'` | City, State / Country |
| `domain` | `ENUM` | No | Restricted list | Technology / Industry vertical |
| `overallScore` | `FLOAT` | No | `0 <= score <= 100` | Composite scorecard score |
| `starRating` | `FLOAT` | No | `0 <= rating <= 10.0`| Rating derived from peer/faculty |
| `scorecard` | `JSONB` / `Relation` | No | Sub-schema | 4-tier rubric evaluation |
| `endorsement` | `JSONB` / `Relation` | No | Sub-schema | Institutional endorsement quote |
| `careerMilestones` | `JSONB` / `Array`| No | Default: `[]` | Chronological career steps |
| `mentorshipAvailable`| `BOOLEAN`| No | Default: `true` | Open for student mentoring |
| `mentorshipAreas` | `TEXT[]` | No | Default: `[]` | List of advisory specializations |
| `featured` | `BOOLEAN` | No | Default: `false` | Promoted on home hero showcase |
| `linkedinUrl` | `TEXT` | Yes | Valid URL | Verified LinkedIn profile |

#### Domain ENUM Values:
* `"DeepTech / AI"`
* `"Enterprise SaaS"`
* `"Core Engineering & Automotive"`
* `"FinTech"`
* `"Semiconductors"`
* `"Aerospace"`

---

### 4.2 `ScorecardBreakdown` (Sub-Schema)
Standardized formula for computing the 100-point total score:
$$\text{OverallScore} = \text{Leadership} + \text{Mentorship} + \text{IndustryImpact} + \text{AlmaMaterSupport}$$

| Metric | Type | Range | Evaluation Weight | Criteria |
| :--- | :--- | :--- | :---: | :--- |
| `leadershipInnovation` | `INT` | 0 – 30 | 30% | Patents, startup founding, executive rank |
| `mentorshipContribution`| `INT` | 0 – 25 | 25% | Mock interviews, campus guest lectures |
| `industryImpact` | `INT` | 0 – 25 | 25% | Scaled systems, publications, global impact |
| `almaMaterSupport` | `INT` | 0 – 20 | 20% | Endowments, placement hiring, MoU drives |

---

### 4.3 `StaffTributePost` (Faculty Tributes)
Enables alumni to share reflections and honor professors who shaped their careers.

| Field Name | Type | Nullable | Constraints / Defaults | Description |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `VARCHAR(64)` | No | Primary Key | Unique tribute identifier |
| `professorName` | `VARCHAR(120)` | No | Required | Name of revered faculty member |
| `professorTitle`| `VARCHAR(120)` | Yes| Optional | e.g. Professor & HoD |
| `department` | `VARCHAR(120)` | No | Required | Academic Department |
| `collegeId` | `VARCHAR(32)` | No | Default: `'ppgit'` | Affiliated college |
| `authorName` | `VARCHAR(120)` | No | Required | Submitting alumni author |
| `authorBatch` | `VARCHAR(32)` | No | Required | Class batch (e.g. `'2018'`) |
| `authorDegree` | `VARCHAR(120)` | Yes| Optional | Author's degree |
| `authorCompany` | `VARCHAR(120)` | Yes| Optional | Author's current company |
| `tributeStory` | `TEXT` | No | Min 20 chars | Written tribute retrospective |
| `throwbackPhotoUrl` | `TEXT` | Yes| Valid URL | Nostalgic archive photograph |
| `celebrationCount` | `INTEGER` | No | Default: `0` | Upvote / applause tally |
| `userCelebrated` | `BOOLEAN` | Yes| Default: `false` | Client-session interaction status |
| `date` | `VARCHAR(64)` | No | Display date | Human-formatted or ISO date |
| `tags` | `TEXT[]` | No | Default: `[]` | Hashtags (e.g. `#PPGITPride`) |

---

### 4.4 `JobReferral` (Alumni Career Hub)
Direct internal job referrals posted by verified alumni across top engineering firms.

| Field Name | Type | Nullable | Constraints / Defaults | Description |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `VARCHAR(64)` | No | Primary Key | Unique posting identifier |
| `title` | `VARCHAR(160)` | No | Required | Position title |
| `company` | `VARCHAR(120)` | No | Required | Employer name |
| `location` | `VARCHAR(120)` | No | Required | Office location / Remote status |
| `experience` | `VARCHAR(64)` | No | Required | Required years of experience |
| `alumniName` | `VARCHAR(120)` | No | Required | Name of referee alumnus |
| `alumniCollege`| `VARCHAR(64)` | No | Default: `'PPGIT'`| Institution of referee |
| `alumniRole` | `VARCHAR(120)` | Yes| Optional | Designation of referring alumnus |
| `domain` | `VARCHAR(64)` | No | Required | Technical domain |
| `type` | `ENUM` | No | `'Full-time' \| 'Remote' \| 'Hybrid'` | Employment model |
| `postedDate` | `VARCHAR(64)` | No | e.g. `'Today'` | Timestamp of posting |

---

### 4.5 `EventItem` (Campus & Alumni Meets)
Official summits, chapter reunions, and technical webinars organized by the institution.

| Field Name | Type | Nullable | Constraints / Defaults | Description |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `VARCHAR(64)` | No | Primary Key | Unique event ID |
| `title` | `VARCHAR(200)` | No | Required | Title of the gathering |
| `type` | `ENUM` | No | `'Reunion' \| 'Tech Talk / Webinar' \| 'City Meet'` | Category |
| `date` | `VARCHAR(64)` | No | Required | Event calendar date |
| `time` | `VARCHAR(64)` | No | Required | Start time + Timezone |
| `location` | `VARCHAR(200)` | No | Required | Physical venue or virtual studio |
| `organizer` | `VARCHAR(120)` | No | Default: `'PPG Alumni Council'` | Host body |
| `attendeesCount`| `INTEGER` | No | Default: `0` | Confirmed registrations |
| `featuredGuest`| `VARCHAR(200)` | Yes| Optional | Chief guests & keynote speakers |
| `description` | `TEXT` | No | Required | Detailed itinerary summary |

---

### 4.6 `NewsItem` (Institutional Press & Placement Bulletins)

| Field Name | Type | Nullable | Constraints / Defaults | Description |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `VARCHAR(64)` | No | Primary Key | Unique news release identifier |
| `title` | `VARCHAR(250)` | No | Required | Headline |
| `category` | `ENUM` | No | `'Placement' \| 'Endowment' \| 'Accreditation' \| 'Innovation' \| 'Campus Life'` | News classification |
| `date` | `VARCHAR(64)` | No | Required | Publication date |
| `summary` | `TEXT` | No | Required | Executive brief |
| `imageUrl` | `TEXT` | No | Valid image URL | Cover photograph |
| `featured` | `BOOLEAN` | No | Default: `false` | Top hero placement flag |

---

### 4.7 `AlumniArticle` (Thought Leadership & Research Papers)

| Field Name | Type | Nullable | Constraints / Defaults | Description |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `VARCHAR(64)` | No | Primary Key | Article ID |
| `title` | `VARCHAR(220)` | No | Required | Article / Paper headline |
| `abstract` | `TEXT` | No | Required | Summary / synopsis |
| `authorName` | `VARCHAR(120)` | No | Required | Author name |
| `authorRole` | `VARCHAR(120)` | No | Required | Author profession |
| `authorBatch` | `VARCHAR(32)` | No | Required | Batch year |
| `authorAvatar` | `TEXT` | No | Image URL | Author profile image |
| `domain` | `VARCHAR(64)` | No | Required | Sector |
| `publishedDate`| `VARCHAR(64)` | No | Required | Date published |
| `readTime` | `VARCHAR(32)` | No | Default: `'5 min read'` | Reading duration estimate |
| `downloadsCount`| `INTEGER` | No | Default: `0` | Paper download metrics |
| `tags` | `TEXT[]` | No | Default: `[]` | Topical tags |

---

### 4.8 `AdminSecurity` Schema
Controls password-gated access to the Admin Management Console (`/admin`).

| Storage Key | Layer | Default Value | Description |
| :--- | :--- | :--- | :--- |
| `ppgit_admin_auth_status` | `sessionStorage` | `"false"` | Session authentication flag |
| `ppgit_admin_custom_password`| `localStorage` | `"alumni2026"` | Custom admin master password |
| Active Master Fallback | Constant | `"alumni2026"` | Standard recovery key |

---

## 5. Relational PostgreSQL DDL Implementation

For future backend migration to PostgreSQL or Supabase, the following DDL script establishes all tables, enums, indexes, and referential constraints:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Create Enums
CREATE TYPE alumni_domain AS ENUM (
    'DeepTech / AI',
    'Enterprise SaaS',
    'Core Engineering & Automotive',
    'FinTech',
    'Semiconductors',
    'Aerospace'
);

CREATE TYPE event_type AS ENUM (
    'Reunion',
    'Tech Talk / Webinar',
    'City Meet'
);

CREATE TYPE news_category AS ENUM (
    'Placement',
    'Endowment',
    'Accreditation',
    'Innovation',
    'Campus Life'
);

CREATE TYPE job_type AS ENUM (
    'Full-time',
    'Remote',
    'Hybrid'
);

-- 2. Colleges Table
CREATE TABLE colleges (
    id VARCHAR(32) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    short_name VARCHAR(64) NOT NULL,
    founded INT NOT NULL,
    campus TEXT NOT NULL,
    alumni_count VARCHAR(32) DEFAULT '10,000+',
    verified_rankings INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Alumni Profiles Table
CREATE TABLE alumni_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rank INT NOT NULL DEFAULT 999,
    name VARCHAR(120) NOT NULL,
    avatar_url TEXT NOT NULL,
    fallback_initials VARCHAR(4) NOT NULL,
    college_id VARCHAR(32) NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
    degree VARCHAR(120) NOT NULL,
    batch_year VARCHAR(16) NOT NULL,
    current_role VARCHAR(120) NOT NULL,
    company VARCHAR(120) NOT NULL,
    location VARCHAR(120) DEFAULT 'India',
    domain alumni_domain NOT NULL,
    overall_score NUMERIC(5, 2) NOT NULL CHECK (overall_score >= 0 AND overall_score <= 100),
    star_rating NUMERIC(3, 1) NOT NULL CHECK (star_rating >= 0 AND star_rating <= 10.0),
    bio TEXT,
    mentorship_available BOOLEAN DEFAULT TRUE,
    mentorship_areas TEXT[] DEFAULT '{}',
    featured BOOLEAN DEFAULT FALSE,
    linkedin_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Scorecard Breakdown Table
CREATE TABLE scorecards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    alumni_id UUID NOT NULL UNIQUE REFERENCES alumni_profiles(id) ON DELETE CASCADE,
    leadership_innovation INT NOT NULL CHECK (leadership_innovation BETWEEN 0 AND 30),
    mentorship_contribution INT NOT NULL CHECK (mentorship_contribution BETWEEN 0 AND 25),
    industry_impact INT NOT NULL CHECK (industry_impact BETWEEN 0 AND 25),
    alma_mater_support INT NOT NULL CHECK (alma_mater_support BETWEEN 0 AND 20)
);

-- 5. Staff Tribute Posts Table
CREATE TABLE staff_tributes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    professor_name VARCHAR(120) NOT NULL,
    professor_title VARCHAR(120),
    department VARCHAR(120) NOT NULL,
    college_id VARCHAR(32) NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
    author_name VARCHAR(120) NOT NULL,
    author_batch VARCHAR(32) NOT NULL,
    author_degree VARCHAR(120),
    author_company VARCHAR(120),
    author_avatar TEXT,
    author_initials VARCHAR(4),
    tribute_story TEXT NOT NULL,
    throwback_photo_url TEXT,
    celebration_count INT DEFAULT 0,
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Job Referrals Table
CREATE TABLE job_referrals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(160) NOT NULL,
    company VARCHAR(120) NOT NULL,
    location VARCHAR(120) NOT NULL,
    experience VARCHAR(64) NOT NULL,
    alumni_name VARCHAR(120) NOT NULL,
    alumni_college VARCHAR(64) DEFAULT 'PPGIT',
    alumni_role VARCHAR(120),
    domain VARCHAR(64) NOT NULL,
    type job_type NOT NULL DEFAULT 'Full-time',
    posted_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Events Table
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    type event_type NOT NULL,
    event_date VARCHAR(64) NOT NULL,
    time VARCHAR(64) NOT NULL,
    location VARCHAR(200) NOT NULL,
    organizer VARCHAR(120) DEFAULT 'PPG Alumni Council',
    attendees_count INT DEFAULT 0,
    featured_guest VARCHAR(200),
    description TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Campus News Table
CREATE TABLE news_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(250) NOT NULL,
    category news_category NOT NULL,
    publication_date VARCHAR(64) NOT NULL,
    summary TEXT NOT NULL,
    image_url TEXT NOT NULL,
    featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. Performance Indexes
CREATE INDEX idx_alumni_college ON alumni_profiles(college_id);
CREATE INDEX idx_alumni_domain ON alumni_profiles(domain);
CREATE INDEX idx_alumni_score ON alumni_profiles(overall_score DESC);
CREATE INDEX idx_tributes_college ON staff_tributes(college_id);
CREATE INDEX idx_jobs_domain ON job_referrals(domain);
CREATE INDEX idx_news_category ON news_items(category);
```

---

## 6. Business Validation Rules

1. **Scorecard Bounds:**
   - Total `overallScore` cannot exceed 100 or drop below 0.
   - Sum of scorecard breakdown components must match `overallScore`.
2. **Batch Year Format:**
   - Valid values: 4-digit year (e.g. `'2022'`) or institutional short form (e.g. `'PPGIT 18'`).
3. **Faculty Tribute Moderation:**
   - Minimum length: 20 characters.
   - Professor and Author names must be non-empty strings.
4. **Admin Authentication Protocol:**
   - Session tokens must be stored strictly in memory or `sessionStorage` (preventing persistent vulnerability across shared workstation reboots).
   - Minimum custom password length: 3 characters.

---

## 7. Delivery & Acceptance Criteria

- [x] Full TypeScript definitions aligned across client components (`/src/types/alumnex.ts` and `/src/lib/adminDataStore.ts`).
- [x] Client synchronization bus (`DATA_SYNC_EVENT`) maintains consistency across multi-tab administrative updates.
- [x] Password protection enforced on `/admin` using the master password (`alumni2026`).
- [x] Relational DDL specifications verified for future PostgreSQL migration.
