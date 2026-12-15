-- =====================================================================
-- PPGIT ALUMNEX - EVENT ATTENDANCE REWARDS SYSTEM SCHEMA & MIGRATION
-- Version: 1.0.0
-- =====================================================================

-- Step 1: Ensure alumni_profiles has original_rating and email columns
ALTER TABLE public.alumni_profiles
  ADD COLUMN IF NOT EXISTS email VARCHAR(160),
  ADD COLUMN IF NOT EXISTS original_rating NUMERIC(3, 1) DEFAULT 7.0,
  ADD COLUMN IF NOT EXISTS participated_events JSONB NOT NULL DEFAULT '[]'::jsonb;

-- Backfill original_rating to 7.0 for any existing records where it is NULL
UPDATE public.alumni_profiles
SET original_rating = 7.0
WHERE original_rating IS NULL;

-- Step 2: Create Event Attendance Requests Table
CREATE TABLE IF NOT EXISTS public.event_attendance_requests (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL,
    college_name VARCHAR(160) NOT NULL DEFAULT 'PPG Institute of Technology',
    event_name VARCHAR(200) NOT NULL,
    event_date VARCHAR(64) NOT NULL,
    event_time VARCHAR(64) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
    alumni_id TEXT REFERENCES public.alumni_profiles(id) ON DELETE SET NULL,
    match_status VARCHAR(32) NOT NULL DEFAULT 'unmatched' CHECK (match_status IN ('matched', 'unmatched', 'manually_linked')),
    admin_notes TEXT,
    reviewed_by VARCHAR(120),
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Step 3: Create Event Attendance Rewards Ledger Table
-- Prevents duplicate rewards for the same alumnus and event via database unique constraint
CREATE TABLE IF NOT EXISTS public.event_attendance_rewards (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    alumni_id TEXT NOT NULL REFERENCES public.alumni_profiles(id) ON DELETE CASCADE,
    request_id TEXT REFERENCES public.event_attendance_requests(id) ON DELETE SET NULL,
    event_name VARCHAR(200) NOT NULL,
    event_name_normalized VARCHAR(200) NOT NULL,
    star_bonus NUMERIC(3, 1) NOT NULL DEFAULT 0.5,
    approved_by VARCHAR(120) NOT NULL DEFAULT 'Admin',
    approved_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMPTZ,
    CONSTRAINT uq_alumni_event_reward UNIQUE (alumni_id, event_name_normalized)
);

ALTER TABLE public.event_attendance_rewards
  ADD COLUMN IF NOT EXISTS revoked_at TIMESTAMPTZ;

-- Step 4: Create Performance & Lookup Indexes
CREATE INDEX IF NOT EXISTS idx_attendance_req_status ON public.event_attendance_requests(status);
CREATE INDEX IF NOT EXISTS idx_attendance_req_email ON public.event_attendance_requests(lower(trim(email)));
CREATE INDEX IF NOT EXISTS idx_attendance_req_alumni ON public.event_attendance_requests(alumni_id);
CREATE INDEX IF NOT EXISTS idx_attendance_req_created ON public.event_attendance_requests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_alumni_profiles_email ON public.alumni_profiles(lower(trim(email)));
CREATE INDEX IF NOT EXISTS idx_attendance_rewards_alumni ON public.event_attendance_rewards(alumni_id);
CREATE INDEX IF NOT EXISTS idx_attendance_rewards_norm_event ON public.event_attendance_rewards(alumni_id, event_name_normalized);

-- Step 5: Configure Row Level Security (RLS)
ALTER TABLE public.event_attendance_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_attendance_rewards ENABLE ROW LEVEL SECURITY;

-- Drop prior policies to avoid conflicts
DROP POLICY IF EXISTS "Public submit attendance request" ON public.event_attendance_requests;
DROP POLICY IF EXISTS "Public read attendance requests" ON public.event_attendance_requests;
DROP POLICY IF EXISTS "Admin full access attendance requests" ON public.event_attendance_requests;
DROP POLICY IF EXISTS "Admin full access attendance rewards" ON public.event_attendance_rewards;
DROP POLICY IF EXISTS "Public read attendance rewards" ON public.event_attendance_rewards;

-- Public can submit attendance request (must start as Pending)
CREATE POLICY "Public submit attendance request"
  ON public.event_attendance_requests
  FOR INSERT
  WITH CHECK (status = 'Pending');

-- Public can read attendance requests
CREATE POLICY "Public read attendance requests"
  ON public.event_attendance_requests
  FOR SELECT
  USING (true);

-- Admin & Service Role full access on requests
CREATE POLICY "Admin full access attendance requests"
  ON public.event_attendance_requests
  FOR ALL
  USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');

-- Admin & Service Role full access on rewards ledger
CREATE POLICY "Admin full access attendance rewards"
  ON public.event_attendance_rewards
  FOR ALL
  USING (auth.role() = 'service_role' OR auth.role() = 'authenticated');

-- Public read on rewards ledger
CREATE POLICY "Public read attendance rewards"
  ON public.event_attendance_rewards
  FOR SELECT
  USING (true);

-- Step 6: Atomic PostgreSQL Approval Transaction Function
CREATE OR REPLACE FUNCTION public.process_event_attendance_approval(
    p_request_id TEXT,
    p_admin_id VARCHAR(120),
    p_override_alumni_id TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_req RECORD;
    v_target_alumni_id TEXT;
    v_norm_event VARCHAR(200);
    v_base_rating NUMERIC(3, 1);
    v_unique_rewards_count INT;
    v_new_rating NUMERIC(3, 1);
    v_new_score INT;
    v_reward_inserted BOOLEAN := false;
    v_event_entry JSONB;
BEGIN
    -- 1. Fetch request with row lock to prevent race conditions
    SELECT * INTO v_req
    FROM public.event_attendance_requests
    WHERE id = p_request_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Attendance request not found');
    END IF;

    -- Resolve target alumni ID
    v_target_alumni_id := COALESCE(p_override_alumni_id, v_req.alumni_id);

    IF v_target_alumni_id IS NULL THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'No alumni profile associated with this request. Please link an alumni profile before approving.'
        );
    END IF;

    -- Normalize event name
    v_norm_event := lower(trim(regexp_replace(v_req.event_name, '\s+', ' ', 'g')));

    -- 2. Try inserting into rewards ledger (idempotent via ON CONFLICT)
    INSERT INTO public.event_attendance_rewards (
        alumni_id, request_id, event_name, event_name_normalized, star_bonus, approved_by, approved_at
    )
    VALUES (
        v_target_alumni_id, v_req.id, v_req.event_name, v_norm_event, 0.5, p_admin_id, CURRENT_TIMESTAMP
    )
    ON CONFLICT (alumni_id, event_name_normalized) DO NOTHING;

    GET DIAGNOSTICS v_reward_inserted = ROW_COUNT;

    -- 3. Calculate new rating: Original Rating + (Approved Unique Events Count * 0.5)
    SELECT COALESCE(original_rating, 7.0) INTO v_base_rating
    FROM public.alumni_profiles
    WHERE id = v_target_alumni_id;

    IF v_base_rating IS NULL THEN
        v_base_rating := 7.0;
    END IF;

    SELECT COUNT(*) INTO v_unique_rewards_count
    FROM public.event_attendance_rewards
    WHERE alumni_id = v_target_alumni_id;

    v_new_rating := LEAST(10.0, GREATEST(0.0, v_base_rating + (v_unique_rewards_count * 0.5)));
    v_new_score := ROUND(v_new_rating * 10);

    -- 4. Append to participated_events if newly awarded
    v_event_entry := jsonb_build_object(
        'id', 'rew-' || extract(epoch from now())::text || '-' || substr(md5(random()::text), 1, 6),
        'eventId', 'evt-' || substr(md5(v_norm_event), 1, 8),
        'eventTitle', v_req.event_name,
        'eventDate', v_req.event_date,
        'eventType', 'Attendance Reward',
        'role', 'Attendee',
        'starBonus', 0.5,
        'verifiedAt', CURRENT_TIMESTAMP::text
    );

    UPDATE public.alumni_profiles
    SET star_rating = v_new_rating,
        overall_score = v_new_score,
        featured = (featured OR v_new_rating >= 10.0),
        participated_events = CASE
            WHEN v_reward_inserted THEN COALESCE(participated_events, '[]'::jsonb) || jsonb_build_array(v_event_entry)
            ELSE participated_events
        END,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = v_target_alumni_id;

    -- 5. Mark request as Approved
    UPDATE public.event_attendance_requests
    SET status = 'Approved',
        alumni_id = v_target_alumni_id,
        match_status = CASE WHEN p_override_alumni_id IS NOT NULL THEN 'manually_linked' ELSE match_status END,
        reviewed_by = p_admin_id,
        reviewed_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = p_request_id;

    RETURN jsonb_build_object(
        'success', true,
        'status', 'Approved',
        'rewardAwarded', v_reward_inserted,
        'starBonus', 0.5,
        'newRating', v_new_rating,
        'baseRating', v_base_rating,
        'uniqueApprovedEvents', v_unique_rewards_count,
        'alumniId', v_target_alumni_id
    );
END;
$$;

-- Enable Realtime Replication if publication exists
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE event_attendance_requests, event_attendance_rewards;
    END IF;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;
