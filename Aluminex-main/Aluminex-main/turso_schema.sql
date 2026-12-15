PRAGMA foreign_keys = ON;

-- 1. Colleges Table
CREATE TABLE IF NOT EXISTS colleges (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    short_name TEXT NOT NULL,
    founded INTEGER NOT NULL,
    campus TEXT NOT NULL,
    badge_bg TEXT DEFAULT 'bg-[#67B99A]/15',
    badge_border TEXT DEFAULT 'border-[#4F9D80]/30',
    badge_text TEXT DEFAULT 'text-[#356F5A]',
    alumni_count TEXT DEFAULT '12,500+',
    verified_rankings INTEGER DEFAULT 48,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- 2. Alumni Profiles
CREATE TABLE IF NOT EXISTS alumni_profiles (
    id TEXT PRIMARY KEY,
    rank INTEGER NOT NULL DEFAULT 999,
    name TEXT NOT NULL,
    avatar_url TEXT NOT NULL,
    fallback_initials TEXT NOT NULL,
    college_id TEXT NOT NULL REFERENCES colleges(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    college_name TEXT NOT NULL DEFAULT 'PPG Institute of Technology',
    college_short TEXT DEFAULT 'PPGIT',
    college_roll_number TEXT,
    degree TEXT NOT NULL,
    batch_year TEXT NOT NULL,
    current_role TEXT NOT NULL,
    company TEXT NOT NULL,
    location TEXT DEFAULT 'India',
    domain TEXT NOT NULL,
    email TEXT,
    original_rating REAL NOT NULL DEFAULT 7.0,
    overall_score REAL NOT NULL DEFAULT 0.00,
    star_rating REAL NOT NULL DEFAULT 7.0,
    participated_events TEXT NOT NULL DEFAULT '[]', -- JSON string
    bio TEXT,
    mentorship_available INTEGER DEFAULT 1,         -- 1 = true, 0 = false
    mentorship_areas TEXT DEFAULT '[]',            -- JSON string
    featured INTEGER DEFAULT 0,
    linkedin_url TEXT,
    approval_status TEXT DEFAULT 'approved',
    owner_id TEXT,
    submitted_at TEXT DEFAULT (datetime('now')),
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- 3. Sub-Entities (Scorecards, Endorsements, Milestones)
CREATE TABLE IF NOT EXISTS scorecards (
    id TEXT PRIMARY KEY,
    alumni_id TEXT NOT NULL UNIQUE REFERENCES alumni_profiles(id) ON DELETE CASCADE,
    leadership_innovation INTEGER NOT NULL DEFAULT 0,
    mentorship_contribution INTEGER NOT NULL DEFAULT 0,
    industry_impact INTEGER NOT NULL DEFAULT 0,
    alma_mater_support INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS college_endorsements (
    id TEXT PRIMARY KEY,
    alumni_id TEXT NOT NULL UNIQUE REFERENCES alumni_profiles(id) ON DELETE CASCADE,
    quote TEXT NOT NULL,
    endorsed_by TEXT NOT NULL,
    designation TEXT NOT NULL,
    date TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS career_milestones (
    id TEXT PRIMARY KEY,
    alumni_id TEXT NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
    year TEXT NOT NULL,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    description TEXT,
    order_index INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
);

-- 4. Faculty Tributes
CREATE TABLE IF NOT EXISTS staff_tributes (
    id TEXT PRIMARY KEY,
    professor_name TEXT NOT NULL,
    professor_title TEXT,
    department TEXT NOT NULL,
    college_id TEXT NOT NULL REFERENCES colleges(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    college_name TEXT DEFAULT 'PPG Institute of Technology',
    author_name TEXT NOT NULL,
    author_batch TEXT NOT NULL,
    author_degree TEXT,
    author_company TEXT,
    author_avatar TEXT,
    author_initials TEXT,
    tribute_story TEXT NOT NULL,
    throwback_photo_url TEXT,
    celebration_count INTEGER DEFAULT 0,
    tags TEXT DEFAULT '[]', -- JSON string
    approval_status TEXT DEFAULT 'approved',
    owner_id TEXT,
    submitted_at TEXT DEFAULT (datetime('now')),
    date TEXT NOT NULL DEFAULT 'Today',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- 5. Job Referrals (matches Supabase schema)
CREATE TABLE IF NOT EXISTS job_referrals (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    location TEXT NOT NULL,
    experience TEXT NOT NULL,
    alumni_name TEXT NOT NULL,
    alumni_college TEXT DEFAULT 'PPGIT',
    alumni_batch TEXT,
    alumni_role TEXT,
    alumni_avatar TEXT,
    domain TEXT,
    type TEXT DEFAULT 'Full-time',
    description TEXT,
    referral_email TEXT,
    tags TEXT DEFAULT '[]',
    posted_date TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- 6. Events & Meets (matches Supabase schema)
CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    type TEXT NOT NULL,
    event_date TEXT NOT NULL,
    date TEXT,
    time TEXT NOT NULL,
    location TEXT NOT NULL,
    organizer TEXT NOT NULL,
    attendees_count INTEGER DEFAULT 0,
    featured_guest TEXT,
    description TEXT NOT NULL,
    approval_status TEXT DEFAULT 'approved',
    owner_id TEXT,
    submitted_at TEXT DEFAULT (datetime('now')),
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- 7. News Items (matches Supabase schema)
CREATE TABLE IF NOT EXISTS news_items (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    date TEXT NOT NULL,
    summary TEXT NOT NULL,
    image_url TEXT NOT NULL,
    featured INTEGER DEFAULT 0,
    approval_status TEXT DEFAULT 'approved',
    owner_id TEXT,
    submitted_at TEXT DEFAULT (datetime('now')),
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- 8. Alumni Articles (matches Supabase schema)
CREATE TABLE IF NOT EXISTS alumni_articles (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    abstract TEXT,
    content TEXT NOT NULL,
    read_time TEXT NOT NULL,
    published_date TEXT,
    date TEXT,
    cover_image TEXT,
    author_name TEXT NOT NULL,
    author_role TEXT,
    author_batch TEXT,
    author_avatar TEXT,
    domain TEXT,
    downloads_count INTEGER DEFAULT 0,
    excerpt TEXT,
    tags TEXT DEFAULT '[]',
    approval_status TEXT DEFAULT 'approved',
    owner_id TEXT,
    submitted_at TEXT DEFAULT (datetime('now')),
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- 9. Singletons: Hero & Footer
CREATE TABLE IF NOT EXISTS hero (
    id TEXT PRIMARY KEY DEFAULT 'default',
    top_badge_text TEXT,
    top_badge_icon TEXT DEFAULT 'ShieldCheck',
    heading_line_1 TEXT,
    heading_line_2 TEXT,
    heading_highlight TEXT,
    description TEXT,
    primary_cta_label TEXT,
    primary_cta_href TEXT,
    primary_cta_icon TEXT,
    secondary_cta_label TEXT,
    secondary_cta_href TEXT,
    secondary_cta_icon TEXT,
    tertiary_cta_label TEXT,
    tertiary_cta_href TEXT,
    tertiary_cta_icon TEXT,
    slides TEXT DEFAULT '[]',       -- JSON string
    metric_cards TEXT DEFAULT '[]', -- JSON string
    leadership_title TEXT,
    leadership_subtitle TEXT,
    leadership_cta_text TEXT,
    institution_name TEXT,
    institution_badge TEXT,
    institution_subtext TEXT,
    institution_tag_1 TEXT,
    institution_tag_2 TEXT,
    timeline TEXT DEFAULT '[]',     -- JSON string (Legacy Timeline)
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS footer (
    id TEXT PRIMARY KEY DEFAULT 'default',
    heritage_note TEXT,
    verification_badge TEXT,
    corridor_note TEXT,
    brand_title TEXT,
    brand_description TEXT,
    logo_text TEXT,
    logo_subtext TEXT,
    logo_image_url TEXT,
    campus_address TEXT,
    email TEXT,
    phone TEXT,
    departments TEXT DEFAULT '[]',
    chapters TEXT DEFAULT '[]',
    initiatives TEXT DEFAULT '[]',
    legal_links TEXT DEFAULT '[]',
    copyright_text TEXT,
    updated_at TEXT DEFAULT (datetime('now'))
);

-- 10. User Accounts (Alumni Authentication)
CREATE TABLE IF NOT EXISTS alumnex_users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    username TEXT NOT NULL UNIQUE,
    batch TEXT DEFAULT '',
    password_hash TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    created_at TEXT DEFAULT (datetime('now')),
    last_login_at TEXT,
    login_count INTEGER NOT NULL DEFAULT 0
);

-- 11. Event Attendance Requests & Star Rewards Ledger
CREATE TABLE IF NOT EXISTS event_attendance_requests (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    college_name TEXT NOT NULL DEFAULT 'PPG Institute of Technology',
    event_name TEXT NOT NULL,
    event_date TEXT NOT NULL,
    event_time TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
    alumni_id TEXT REFERENCES alumni_profiles(id) ON DELETE SET NULL,
    match_status TEXT NOT NULL DEFAULT 'unmatched' CHECK (match_status IN ('matched', 'unmatched', 'manually_linked')),
    admin_notes TEXT,
    reviewed_by TEXT,
    reviewed_at TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS event_attendance_rewards (
    id TEXT PRIMARY KEY,
    alumni_id TEXT NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
    request_id TEXT REFERENCES event_attendance_requests(id) ON DELETE SET NULL,
    event_name TEXT NOT NULL,
    event_name_normalized TEXT NOT NULL,
    star_bonus REAL NOT NULL DEFAULT 0.5,
    approved_by TEXT NOT NULL DEFAULT 'Admin',
    approved_at TEXT DEFAULT (datetime('now')),
    revoked_at TEXT,
    CONSTRAINT uq_alumni_event_reward UNIQUE (alumni_id, event_name_normalized)
);

-- Indexes for lightning-fast queries
CREATE INDEX IF NOT EXISTS idx_alumni_rank ON alumni_profiles(rank);
CREATE INDEX IF NOT EXISTS idx_alumni_college ON alumni_profiles(college_id);
CREATE INDEX IF NOT EXISTS idx_alumni_email ON alumni_profiles(email);
CREATE INDEX IF NOT EXISTS idx_alumni_approval ON alumni_profiles(approval_status);
CREATE INDEX IF NOT EXISTS idx_attendance_req_status ON event_attendance_requests(status);

CREATE TABLE IF NOT EXISTS site_settings (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    updated_at TEXT DEFAULT (datetime('now'))
);

-- News CMS columns (applied additively at runtime by ensureTursoSchema)
-- ALTER TABLE news_items ADD COLUMN content TEXT; author TEXT; status TEXT DEFAULT 'published'; placement TEXT DEFAULT 'auto';
-- sort_order INTEGER DEFAULT 0; show_in_ticker INTEGER DEFAULT 1; ticker_text TEXT
