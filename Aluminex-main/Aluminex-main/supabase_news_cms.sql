-- Alumnex News CMS: makes every news story fully editable from the Admin Portal.
-- Run once in the Supabase SQL editor. Safe to re-run.

-- Categories become free text so admins can create their own (was a fixed enum).
ALTER TABLE news_items ALTER COLUMN category TYPE TEXT USING category::TEXT;
ALTER TABLE news_items ALTER COLUMN category SET DEFAULT 'Placement';

ALTER TABLE news_items ADD COLUMN IF NOT EXISTS content TEXT;
ALTER TABLE news_items ADD COLUMN IF NOT EXISTS author TEXT;
ALTER TABLE news_items ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'published';          -- published | draft
ALTER TABLE news_items ADD COLUMN IF NOT EXISTS placement TEXT NOT NULL DEFAULT 'auto';             -- auto | main | editor | trending | none
ALTER TABLE news_items ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;
ALTER TABLE news_items ADD COLUMN IF NOT EXISTS show_in_ticker BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE news_items ADD COLUMN IF NOT EXISTS ticker_text TEXT;
ALTER TABLE news_items ALTER COLUMN title TYPE VARCHAR(500);

CREATE INDEX IF NOT EXISTS idx_news_sort ON news_items(sort_order);

-- Editable text + visibility for the News page blocks (headings, ticker label, banner, ...).
CREATE TABLE IF NOT EXISTS public.news_settings (
    id TEXT PRIMARY KEY DEFAULT 'default',
    data JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.news_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "news_settings public read" ON public.news_settings;
CREATE POLICY "news_settings public read" ON public.news_settings FOR SELECT USING (true);
