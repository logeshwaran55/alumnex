-- ====================================================================
-- PPGIT Alumnex - PostgreSQL / Supabase Schema for 'hero' Table
-- Execute this in the Supabase SQL Editor: https://supabase.com/dashboard/project/bvzpofufzswehhfzzohs/sql
-- ====================================================================

CREATE TABLE IF NOT EXISTS public.hero (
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
    slides JSONB DEFAULT '[]'::jsonb,
    metric_cards JSONB DEFAULT '[]'::jsonb,
    leadership_title TEXT,
    leadership_subtitle TEXT,
    leadership_cta_text TEXT,
    institution_name TEXT,
    institution_badge TEXT,
    institution_subtext TEXT,
    institution_tag_1 TEXT,
    institution_tag_2 TEXT,
    timeline JSONB DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.hero ENABLE ROW LEVEL SECURITY;

-- Allow public read access (Anon + Authenticated)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'hero' AND policyname = 'Allow public read access to hero'
    ) THEN
        CREATE POLICY "Allow public read access to hero" 
        ON public.hero FOR SELECT USING (true);
    END IF;
END $$;

-- Allow full write access for service role and admin operations
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'hero' AND policyname = 'Allow service and anon write to hero'
    ) THEN
        CREATE POLICY "Allow service and anon write to hero" 
        ON public.hero FOR ALL USING (true) WITH CHECK (true);
    END IF;
END $$;

-- Seed initial default record if not present
INSERT INTO public.hero (
    id,
    top_badge_text,
    top_badge_icon,
    heading_line_1,
    heading_line_2,
    heading_highlight,
    description,
    primary_cta_label,
    primary_cta_href,
    primary_cta_icon,
    secondary_cta_label,
    secondary_cta_href,
    secondary_cta_icon,
    tertiary_cta_label,
    tertiary_cta_href,
    tertiary_cta_icon,
    slides,
    metric_cards,
    leadership_title,
    leadership_subtitle,
    leadership_cta_text,
    institution_name,
    institution_badge,
    institution_subtext,
    institution_tag_1,
    institution_tag_2
) VALUES (
    'default',
    'Executive Collegiate Alumni Ledger • 256-Bit Authenticated',
    'ShieldCheck',
    'Where Campus Legacy',
    'Sparks Lifelong',
    'Institutional Networks',
    'Bridge the gap between worldwide graduates and current students. Request 1-on-1 mentorship, explore senior research papers, verify employment referrals, and celebrate 10-star reunions.',
    'Explore 6x4 Alumni Directory',
    '#showcase',
    'Compass',
    'Top Rated Mentors',
    '#careers',
    'Zap',
    'Rate Events (10.0 ★) →',
    '#events',
    'Star',
    '[
        {
            "id": "home-grad-toss",
            "url": "/images/home-grad-toss.jpg",
            "title": "PPG Convocation Skyward Cap Toss",
            "subtitle": "Graduating Batch Celebrating Milestone Achievement",
            "collegeTag": "PPG Institute of Technology",
            "accentBadge": "Alumni Convocation",
            "alt": "Graduates cheering and tossing graduation caps into the sky"
        },
        {
            "id": "home-grad-caps",
            "url": "/images/home-grad-caps.jpg",
            "title": "PPG Grand Commencement Assembly",
            "subtitle": "Honoring Graduating Batches & Distinguished Scholars",
            "collegeTag": "PPG Institute of Technology",
            "accentBadge": "Commencement Hall",
            "alt": "Graduates in commencement robes and mortarboard caps"
        }
    ]'::jsonb,
    '[
        {
            "id": "metric-1",
            "icon": "Users",
            "badge": "Live",
            "badgeColor": "emerald",
            "value": "12,501+",
            "label": "Verified PPG Alumni",
            "supportingText": "Top 5",
            "supportingIcon": "TrendingUp",
            "showAvatars": true
        },
        {
            "id": "metric-2",
            "icon": "Building2",
            "badge": "Anna Univ.",
            "badgeColor": "amber",
            "value": "8 Departments",
            "label": "PPG Institute of Technology (PPGIT)",
            "supportingText": "CSE • AI&DS • ECE • Mech • BME • IT",
            "supportingIcon": "Building2",
            "showAvatars": false
        },
        {
            "id": "metric-3",
            "icon": "Briefcase",
            "badge": "Verified",
            "badgeColor": "emerald",
            "value": "4+",
            "label": "PPG Referrals Generated",
            "supportingText": "NVIDIA • Google • Siemens",
            "supportingIcon": "Briefcase",
            "showAvatars": false
        },
        {
            "id": "metric-4",
            "icon": "Sparkles",
            "badge": "Endowed",
            "badgeColor": "amber",
            "value": "₹85 Lakh+",
            "label": "Student Grants & Mentorship",
            "supportingText": "PPG Innovation Fund",
            "supportingIcon": "Award",
            "showAvatars": false
        }
    ]'::jsonb,
    'Verified PPG Alumni Leadership',
    'Click any avatar to inspect verified credentials, institutional scorecards & research grants',
    'Explore All PPG Alumni',
    'PPG Institute of Technology (PPGIT)',
    'Official Alumni Portal',
    'Approved by AICTE New Delhi • Affiliated to Anna University, Chennai • Saravanampatti, Coimbatore',
    '12,500+ Verified Engineers',
    'Est. 2008'
) ON CONFLICT (id) DO NOTHING;
