-- =====================================================================
-- PPGIT ALUMNEX - SUPABASE FRESH-PROJECT BOOTSTRAP
-- Version: 1.0.5 (Refuses existing application tables)
-- =====================================================================

-- This bootstrap is only for an empty project. Refuse to run if application tables
-- already exist; use the additive migration files for an existing database.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM pg_tables
        WHERE schemaname = 'public'
          AND tablename IN (
              'event_rsvps', 'events', 'job_referrals', 'staff_tributes', 'career_milestones',
              'college_endorsements', 'scorecards', 'alumni_profiles', 'news_items',
              'alumni_articles', 'platform_notifications', 'admin_security', 'footer', 'colleges',
              'event_attendance_requests', 'event_attendance_rewards'
          )
    ) THEN
        RAISE EXCEPTION 'Refusing destructive schema bootstrap on a non-empty project. Back up and use an additive migration.';
    END IF;
END $$;

-- Step 2: Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Step 3: Enums & Custom Types
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'alumni_domain_enum') THEN
        CREATE TYPE alumni_domain_enum AS ENUM (
            'DeepTech / AI',
            'Enterprise SaaS',
            'Core Engineering & Automotive',
            'FinTech',
            'Semiconductors',
            'Aerospace'
        );
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'event_type_enum') THEN
        CREATE TYPE event_type_enum AS ENUM (
            'Reunion',
            'Tech Talk / Webinar',
            'City Meet'
        );
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'news_category_enum') THEN
        CREATE TYPE news_category_enum AS ENUM (
            'Placement',
            'Endowment',
            'Accreditation',
            'Innovation',
            'Campus Life'
        );
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'job_type_enum') THEN
        CREATE TYPE job_type_enum AS ENUM (
            'Full-time',
            'Remote',
            'Hybrid'
        );
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'approval_status_enum') THEN
        CREATE TYPE approval_status_enum AS ENUM (
            'approved',
            'pending',
            'rejected'
        );
    END IF;
END $$;

-- Step 4: Core Tables Creation
CREATE TABLE colleges (
    id VARCHAR(32) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    short_name VARCHAR(64) NOT NULL,
    founded INT NOT NULL,
    campus TEXT NOT NULL,
    badge_bg VARCHAR(64) DEFAULT 'bg-[#67B99A]/15',
    badge_border VARCHAR(64) DEFAULT 'border-[#4F9D80]/30',
    badge_text VARCHAR(64) DEFAULT 'text-[#356F5A]',
    alumni_count VARCHAR(32) DEFAULT '12,500+',
    verified_rankings INT DEFAULT 48,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE alumni_profiles (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    rank INT NOT NULL DEFAULT 999,
    name VARCHAR(120) NOT NULL,
    avatar_url TEXT NOT NULL,
    fallback_initials VARCHAR(4) NOT NULL,
    college_id VARCHAR(32) NOT NULL REFERENCES colleges(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    college_name VARCHAR(120) NOT NULL DEFAULT 'PPG Institute of Technology',
    college_short VARCHAR(64) DEFAULT 'PPGIT',
    degree VARCHAR(120) NOT NULL,
    batch_year VARCHAR(32) NOT NULL,
    "current_role" VARCHAR(120) NOT NULL,
    company VARCHAR(120) NOT NULL,
    location VARCHAR(120) DEFAULT 'India',
    domain VARCHAR(64) NOT NULL,
    email VARCHAR(160),
    original_rating NUMERIC(3, 1) NOT NULL DEFAULT 7.0 CHECK (original_rating >= 0 AND original_rating <= 10.0),
    overall_score NUMERIC(5, 2) NOT NULL DEFAULT 0.00 CHECK (overall_score >= 0 AND overall_score <= 100),
    star_rating NUMERIC(3, 1) NOT NULL DEFAULT 7.0 CHECK (star_rating >= 0 AND star_rating <= 10.0),
    participated_events JSONB NOT NULL DEFAULT '[]'::jsonb,
    bio TEXT,
    mentorship_available BOOLEAN DEFAULT TRUE,
    mentorship_areas TEXT[] DEFAULT '{}',
    featured BOOLEAN DEFAULT FALSE,
    linkedin_url TEXT,
    approval_status approval_status_enum DEFAULT 'approved',
    submitted_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE scorecards (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    alumni_id TEXT NOT NULL UNIQUE REFERENCES alumni_profiles(id) ON DELETE CASCADE,
    leadership_innovation INT NOT NULL DEFAULT 0 CHECK (leadership_innovation BETWEEN 0 AND 30),
    mentorship_contribution INT NOT NULL DEFAULT 0 CHECK (mentorship_contribution BETWEEN 0 AND 25),
    industry_impact INT NOT NULL DEFAULT 0 CHECK (industry_impact BETWEEN 0 AND 25),
    alma_mater_support INT NOT NULL DEFAULT 0 CHECK (alma_mater_support BETWEEN 0 AND 20),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE college_endorsements (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    alumni_id TEXT NOT NULL UNIQUE REFERENCES alumni_profiles(id) ON DELETE CASCADE,
    quote TEXT NOT NULL,
    endorsed_by VARCHAR(120) NOT NULL,
    designation VARCHAR(120) NOT NULL,
    date VARCHAR(64) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE career_milestones (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    alumni_id TEXT NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
    year VARCHAR(32) NOT NULL,
    title VARCHAR(160) NOT NULL,
    company VARCHAR(120) NOT NULL,
    description TEXT,
    order_index INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE staff_tributes (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    professor_name VARCHAR(120) NOT NULL,
    professor_title VARCHAR(120),
    department VARCHAR(120) NOT NULL,
    college_id VARCHAR(32) NOT NULL REFERENCES colleges(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    college_name VARCHAR(120) DEFAULT 'PPG Institute of Technology',
    author_name VARCHAR(120) NOT NULL,
    author_batch VARCHAR(32) NOT NULL,
    author_degree VARCHAR(120),
    author_company VARCHAR(120),
    author_avatar TEXT,
    author_initials VARCHAR(4),
    tribute_story TEXT NOT NULL CHECK (char_length(tribute_story) >= 20),
    throwback_photo_url TEXT,
    celebration_count INT DEFAULT 0,
    tags TEXT[] DEFAULT '{}',
    approval_status approval_status_enum DEFAULT 'approved',
    submitted_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    date VARCHAR(64) NOT NULL DEFAULT 'Today',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE job_referrals (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    title VARCHAR(160) NOT NULL,
    company VARCHAR(120) NOT NULL,
    location VARCHAR(120) NOT NULL,
    experience VARCHAR(64) NOT NULL,
    alumni_name VARCHAR(120) NOT NULL,
    alumni_college VARCHAR(64) DEFAULT 'PPGIT',
    alumni_batch VARCHAR(32),
    alumni_role VARCHAR(120),
    domain VARCHAR(64) NOT NULL,
    type job_type_enum NOT NULL DEFAULT 'Full-time',
    posted_date VARCHAR(64) NOT NULL DEFAULT 'Today',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE events (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    title VARCHAR(200) NOT NULL,
    type event_type_enum NOT NULL DEFAULT 'Reunion',
    event_date VARCHAR(64) NOT NULL,
    time VARCHAR(64) NOT NULL,
    location VARCHAR(200) NOT NULL,
    organizer VARCHAR(120) DEFAULT 'PPG Alumni Council',
    attendees_count INT DEFAULT 0,
    featured_guest VARCHAR(200),
    description TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE event_rsvps (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    alumni_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL,
    batch_year VARCHAR(32),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE news_items (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    title VARCHAR(250) NOT NULL,
    category news_category_enum NOT NULL DEFAULT 'Placement',
    date VARCHAR(64) NOT NULL,
    summary TEXT NOT NULL,
    image_url TEXT NOT NULL,
    featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE alumni_articles (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    title VARCHAR(220) NOT NULL,
    abstract TEXT NOT NULL,
    content TEXT,
    author_name VARCHAR(120) NOT NULL,
    author_role VARCHAR(120) NOT NULL,
    author_batch VARCHAR(32) NOT NULL,
    author_avatar TEXT NOT NULL,
    domain VARCHAR(64) NOT NULL,
    published_date VARCHAR(64) NOT NULL,
    read_time VARCHAR(32) DEFAULT '5 min read',
    downloads_count INT DEFAULT 0,
    tags TEXT[] DEFAULT '{}',
    approval_status approval_status_enum DEFAULT 'approved',
    submitted_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE platform_notifications (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    time VARCHAR(64) NOT NULL,
    read BOOLEAN DEFAULT FALSE,
    type VARCHAR(32) NOT NULL CHECK (type IN ('tribute', 'referral', 'event', 'ranking')),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE admin_security (
    id VARCHAR(64) PRIMARY KEY DEFAULT 'primary_config',
    master_password_hash TEXT NOT NULL DEFAULT '$2a$10$wN8u7y6z5x4c3v2b1a0e9u',
    last_login_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE footer (
    id TEXT PRIMARY KEY DEFAULT 'default',
    heritage_note TEXT,
    verification_badge TEXT,
    corridor_note TEXT,
    brand_title VARCHAR(120),
    brand_description TEXT,
    logo_text VARCHAR(120),
    logo_subtext VARCHAR(120),
    logo_image_url TEXT,
    campus_address TEXT,
    email VARCHAR(160),
    phone VARCHAR(64),
    departments JSONB DEFAULT '[]'::jsonb,
    chapters JSONB DEFAULT '[]'::jsonb,
    initiatives JSONB DEFAULT '[]'::jsonb,
    legal_links JSONB DEFAULT '[]'::jsonb,
    copyright_text TEXT,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE event_attendance_requests (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL,
    college_name VARCHAR(160) NOT NULL DEFAULT 'PPG Institute of Technology',
    event_name VARCHAR(200) NOT NULL,
    event_date VARCHAR(64) NOT NULL,
    event_time VARCHAR(64) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
    alumni_id TEXT REFERENCES alumni_profiles(id) ON DELETE SET NULL,
    match_status VARCHAR(32) NOT NULL DEFAULT 'unmatched' CHECK (match_status IN ('matched', 'unmatched', 'manually_linked')),
    admin_notes TEXT,
    reviewed_by VARCHAR(120),
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE event_attendance_rewards (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    alumni_id TEXT NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
    request_id TEXT REFERENCES event_attendance_requests(id) ON DELETE SET NULL,
    event_name VARCHAR(200) NOT NULL,
    event_name_normalized VARCHAR(200) NOT NULL,
    star_bonus NUMERIC(3, 1) NOT NULL DEFAULT 0.5,
    approved_by VARCHAR(120) NOT NULL DEFAULT 'Admin',
    approved_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_alumni_event_reward UNIQUE (alumni_id, event_name_normalized)
);


-- Step 5: Indexes
CREATE INDEX idx_alumni_college ON alumni_profiles(college_id);
CREATE INDEX idx_alumni_domain ON alumni_profiles(domain);
CREATE INDEX idx_alumni_rank ON alumni_profiles(rank ASC);
CREATE INDEX idx_alumni_score ON alumni_profiles(overall_score DESC);
CREATE INDEX idx_alumni_approval ON alumni_profiles(approval_status);

CREATE INDEX idx_scorecards_alumni ON scorecards(alumni_id);
CREATE INDEX idx_endorsements_alumni ON college_endorsements(alumni_id);
CREATE INDEX idx_milestones_alumni ON career_milestones(alumni_id);

CREATE INDEX idx_tributes_college ON staff_tributes(college_id);
CREATE INDEX idx_tributes_approval ON staff_tributes(approval_status);
CREATE INDEX idx_tributes_celebration ON staff_tributes(celebration_count DESC);

CREATE INDEX idx_jobs_domain ON job_referrals(domain);
CREATE INDEX idx_jobs_type ON job_referrals(type);

CREATE INDEX idx_events_type ON events(type);
CREATE INDEX idx_news_category ON news_items(category);
CREATE INDEX idx_articles_approval ON alumni_articles(approval_status);

CREATE INDEX idx_attendance_req_status ON event_attendance_requests(status);
CREATE INDEX idx_attendance_req_email ON event_attendance_requests(email);
CREATE INDEX idx_attendance_req_alumni ON event_attendance_requests(alumni_id);
CREATE INDEX idx_attendance_rewards_alumni ON event_attendance_rewards(alumni_id);
CREATE INDEX idx_attendance_rewards_norm ON event_attendance_rewards(alumni_id, event_name_normalized);

-- Step 6: Stored Procedures & Functions
CREATE OR REPLACE FUNCTION celebrate_tribute(tribute_id TEXT, increment_val INT DEFAULT 1)
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    new_count INT;
BEGIN
    UPDATE staff_tributes
    SET celebration_count = GREATEST(0, celebration_count + increment_val),
        updated_at = CURRENT_TIMESTAMP
    WHERE id = tribute_id
    RETURNING celebration_count INTO new_count;
    
    RETURN new_count;
END;
$$;

CREATE OR REPLACE FUNCTION rsvp_event(
    p_event_id TEXT,
    p_name VARCHAR(120),
    p_email VARCHAR(160),
    p_batch VARCHAR(32) DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_rsvp_id TEXT;
    v_attendees INT;
BEGIN
    INSERT INTO event_rsvps (event_id, alumni_name, email, batch_year)
    VALUES (p_event_id, p_name, p_email, p_batch)
    RETURNING id INTO v_rsvp_id;

    UPDATE events
    SET attendees_count = attendees_count + 1,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = p_event_id
    RETURNING attendees_count INTO v_attendees;

    RETURN jsonb_build_object(
        'success', true,
        'rsvpId', v_rsvp_id,
        'attendeesCount', v_attendees
    );
END;
$$;

CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_timestamp_alumni ON alumni_profiles;
CREATE TRIGGER set_timestamp_alumni BEFORE UPDATE ON alumni_profiles FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();

DROP TRIGGER IF EXISTS set_timestamp_tributes ON staff_tributes;
CREATE TRIGGER set_timestamp_tributes BEFORE UPDATE ON staff_tributes FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();

DROP TRIGGER IF EXISTS set_timestamp_events ON events;
CREATE TRIGGER set_timestamp_events BEFORE UPDATE ON events FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();

-- Step 7: Row Level Security (RLS) & Policies
ALTER TABLE colleges ENABLE ROW LEVEL SECURITY;
ALTER TABLE alumni_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE scorecards ENABLE ROW LEVEL SECURITY;
ALTER TABLE college_endorsements ENABLE ROW LEVEL SECURITY;
ALTER TABLE career_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_tributes ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE alumni_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_security ENABLE ROW LEVEL SECURITY;
ALTER TABLE footer ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_attendance_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_attendance_rewards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read colleges" ON colleges FOR SELECT USING (true);
CREATE POLICY "Public read approved alumni" ON alumni_profiles FOR SELECT USING (approval_status = 'approved');
CREATE POLICY "Public read scorecards" ON scorecards FOR SELECT USING (true);
CREATE POLICY "Public read endorsements" ON college_endorsements FOR SELECT USING (true);
CREATE POLICY "Public read milestones" ON career_milestones FOR SELECT USING (true);
CREATE POLICY "Public read approved tributes" ON staff_tributes FOR SELECT USING (approval_status = 'approved');
CREATE POLICY "Public read jobs" ON job_referrals FOR SELECT USING (true);
CREATE POLICY "Public read events" ON events FOR SELECT USING (true);
CREATE POLICY "Public read news" ON news_items FOR SELECT USING (true);
CREATE POLICY "Public read approved articles" ON alumni_articles FOR SELECT USING (approval_status = 'approved');
CREATE POLICY "Public read notifications" ON platform_notifications FOR SELECT USING (true);
CREATE POLICY "Public read footer" ON footer FOR SELECT USING (true);

CREATE POLICY "Public submit tribute" ON staff_tributes FOR INSERT WITH CHECK (true);
CREATE POLICY "Public submit alumni" ON alumni_profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "Public submit job" ON job_referrals FOR INSERT WITH CHECK (true);
CREATE POLICY "Public submit article" ON alumni_articles FOR INSERT WITH CHECK (true);
CREATE POLICY "Public submit rsvp" ON event_rsvps FOR INSERT WITH CHECK (true);
CREATE POLICY "Public submit attendance request" ON event_attendance_requests FOR INSERT WITH CHECK (status = 'Pending');
CREATE POLICY "Public read attendance requests" ON event_attendance_requests FOR SELECT USING (true);
CREATE POLICY "Public read attendance rewards" ON event_attendance_rewards FOR SELECT USING (true);

CREATE POLICY "Admin full access colleges" ON colleges FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admin full access alumni" ON alumni_profiles FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admin full access scorecards" ON scorecards FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admin full access endorsements" ON college_endorsements FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admin full access milestones" ON career_milestones FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admin full access tributes" ON staff_tributes FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admin full access jobs" ON job_referrals FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admin full access events" ON events FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admin full access rsvps" ON event_rsvps FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admin full access news" ON news_items FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admin full access articles" ON alumni_articles FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admin full access notifications" ON platform_notifications FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admin full access security" ON admin_security FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admin full access footer" ON footer FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admin full access attendance requests" ON event_attendance_requests FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');
CREATE POLICY "Admin full access attendance rewards" ON event_attendance_rewards FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');

-- Step 8: Supabase Realtime Replication
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE staff_tributes, job_referrals, events, alumni_profiles, news_items, footer;
    END IF;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- Step 9: Seed Initial PPGIT Records
INSERT INTO colleges (id, name, short_name, founded, campus, badge_bg, badge_border, badge_text, alumni_count, verified_rankings)
VALUES
    ('all', 'PPG Institute of Technology', 'PPG Institute of Technology', 2008, 'NH-209, Sathy Road, Saravanampatti, Coimbatore', 'bg-[#67B99A]/15', 'border-[#4F9D80]/30', 'text-[#356F5A]', '12,500+', 48),
    ('ppgit', 'PPG Institute of Technology', 'PPGIT (Engineering)', 2008, 'NH-209, Sathy Road, Saravanampatti, Coimbatore', 'bg-[#67B99A]/15', 'border-[#4F9D80]/30', 'text-[#356F5A]', '12,500+', 48)
ON CONFLICT (id) DO NOTHING;

INSERT INTO admin_security (id, master_password_hash)
VALUES ('primary_config', '$2a$10$wN8u7y6z5x4c3v2b1a0e9u')
ON CONFLICT (id) DO NOTHING;

INSERT INTO footer (
    id,
    heritage_note,
    verification_badge,
    corridor_note,
    brand_title,
    brand_description,
    logo_text,
    logo_subtext,
    campus_address,
    email,
    phone,
    departments,
    chapters,
    initiatives,
    legal_links,
    copyright_text
) VALUES (
    'default',
    'Dedicated exclusively to PPG Institute of Technology (PPGIT)''s legacy of engineering innovation, AI, robotics, and research excellence in Saravanampatti, Coimbatore.',
    'Verified PPG Academic Network',
    'Saravanampatti IT Corridor',
    'Alumnex — PPG Edition',
    'Alumnex — PPG Edition bridges generations of graduates from PPG Institute of Technology, PPG College of Arts & Science, and Allied Institutions. Built to foster mentorship, honor beloved faculty, and empower global alumni fellowship.',
    'PPGIT ALUMNEX',
    'Decennial Heritage • Est. 2008',
    'Campus: NH-209, Sathy Road, Saravanampatti, Coimbatore 641035',
    'alumni@ppg.edu.in',
    '+91 422 236 9900',
    '[
        {"id":"dept-1","label":"Computer Science & Engineering (CSE)","href":"#showcase"},
        {"id":"dept-2","label":"Artificial Intelligence & Data Science (AI&DS)","href":"#showcase"},
        {"id":"dept-3","label":"Electronics & Communication (ECE)","href":"#showcase"},
        {"id":"dept-4","label":"Mechanical & Mechatronics Engineering","href":"#showcase"},
        {"id":"dept-5","label":"Biomedical Engineering (BME)","href":"#showcase"},
        {"id":"dept-6","label":"Information Technology (IT)","href":"#showcase"}
    ]'::jsonb,
    '[
        {"id":"chap-1","label":"PPG Saravanampatti Campus","href":"#city-chapters","badge":"HQ"},
        {"id":"chap-2","label":"Chennai & OMR Chapter","href":"#city-chapters"},
        {"id":"chap-3","label":"Bengaluru Tech Circle","href":"#city-chapters"},
        {"id":"chap-4","label":"Singapore & ASEAN Circle","href":"#city-chapters"},
        {"id":"chap-5","label":"San Jose & Bay Area, CA","href":"#city-chapters"},
        {"id":"chap-6","label":"London & Europe Network","href":"#city-chapters"}
    ]'::jsonb,
    '[
        {"id":"init-1","label":"Staff Tributes Blog","href":"#tributes","iconName":"Heart"},
        {"id":"init-2","label":"Top Ranked PPG Alumni","href":"#showcase","iconName":"Award"},
        {"id":"init-3","label":"PPG Referral Board","href":"#careers","iconName":"Building2"},
        {"id":"init-4","label":"PPG Annual Homecoming","href":"#events","iconName":"Calendar"},
        {"id":"init-5","label":"Alumni Privacy Protection","href":"#privacy","iconName":"ShieldCheck"}
    ]'::jsonb,
    '[
        {"id":"leg-1","label":"Privacy Charter","href":"#privacy"},
        {"id":"leg-2","label":"Verification Standards","href":"#verification"},
        {"id":"leg-3","label":"Terms of Service","href":"#terms"}
    ]'::jsonb,
    '© {year} Alumnex — PPG Institute of Technology (PPGIT). All rights reserved.'
) ON CONFLICT (id) DO NOTHING;

