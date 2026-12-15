-- =====================================================================
-- ALUMNEX — EVENT ATTENDANCE SYSTEM: ONE-STEP MIGRATION (idempotent, safe to re-run)
--
-- Run once in the Supabase SQL editor. It replaces running supabase_event_attendance_rewards.sql,
-- supabase_alumni_email.sql and supabase_event_attendance.sql separately.
--
-- Security model: every table below has Row Level Security ENABLED and NO policies for anon/authenticated
-- users. Only the server (service_role key, which bypasses RLS) can read or write them, so attendee names and
-- emails are never readable with the public anon key. The reward logic runs in the Next.js API (ledger + optimistic
-- update), so no SECURITY DEFINER function is exposed.
-- =====================================================================

-- 1. alumni_profiles: email (unique, case-insensitive), base rating and the approved-events history
alter table public.alumni_profiles
  add column if not exists email varchar(160),
  add column if not exists original_rating numeric(3, 1) default 7.0,
  add column if not exists participated_events jsonb not null default '[]'::jsonb;

update public.alumni_profiles set email = lower(trim(email)) where email is not null and email <> lower(trim(email));

create unique index if not exists uq_alumni_profiles_email
  on public.alumni_profiles (lower(email))
  where email is not null and email <> '';

-- 2. Attendance requests (public form submissions awaiting admin review)
create table if not exists public.event_attendance_requests (
  id            text primary key default gen_random_uuid()::text,
  full_name     varchar(120) not null,
  email         varchar(160) not null,
  college_name  varchar(160) not null default 'PPG Institute of Technology',
  event_name    varchar(200) not null,
  event_date    varchar(64)  not null,
  event_time    varchar(64)  not null,
  status        varchar(32)  not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected')),
  alumni_id     text references public.alumni_profiles(id) on delete set null,
  match_status  varchar(32)  not null default 'unmatched' check (match_status in ('matched', 'unmatched', 'manually_linked')),
  admin_notes   text,
  reviewed_by   varchar(120),
  reviewed_at   timestamptz,
  created_at    timestamptz default current_timestamp,
  updated_at    timestamptz default current_timestamp
);

-- One open (Pending/Approved) request per email + event; Rejected ones may be resubmitted or deleted.
create unique index if not exists uq_attendance_request_email_event
  on public.event_attendance_requests (lower(trim(email)), lower(trim(regexp_replace(event_name, '\s+', ' ', 'g'))))
  where status <> 'Rejected';

create index if not exists idx_attendance_req_status  on public.event_attendance_requests (status);
create index if not exists idx_attendance_req_email   on public.event_attendance_requests (lower(trim(email)));
create index if not exists idx_attendance_req_alumni  on public.event_attendance_requests (alumni_id);
create index if not exists idx_attendance_req_created on public.event_attendance_requests (created_at desc);

-- 3. Reward ledger: exactly one +0.5 reward per alumnus (= per email) and event, enforced by the database
create table if not exists public.event_attendance_rewards (
  id                    text primary key default gen_random_uuid()::text,
  alumni_id             text not null references public.alumni_profiles(id) on delete cascade,
  request_id            text references public.event_attendance_requests(id) on delete set null,
  event_name            varchar(200) not null,
  event_name_normalized varchar(200) not null,
  star_bonus            numeric(3, 1) not null default 0.5,
  approved_by           varchar(120) not null default 'Admin',
  approved_at           timestamptz default current_timestamp,
  revoked_at timestamptz,
  constraint uq_alumni_event_reward unique (alumni_id, event_name_normalized)
);

alter table public.event_attendance_rewards
  add column if not exists revoked_at timestamptz;

create index if not exists idx_attendance_rewards_alumni on public.event_attendance_rewards (alumni_id);

-- 4. Row Level Security: enabled, no public policies (service_role only). Removes any permissive policies that an
--    earlier version of the migration may have created.
alter table public.event_attendance_requests enable row level security;
alter table public.event_attendance_rewards  enable row level security;

drop policy if exists "Public submit attendance request"        on public.event_attendance_requests;
drop policy if exists "Public read attendance requests"         on public.event_attendance_requests;
drop policy if exists "Admin full access attendance requests"   on public.event_attendance_requests;
drop policy if exists "Admin full access attendance rewards"    on public.event_attendance_rewards;
drop policy if exists "Public read attendance rewards"          on public.event_attendance_rewards;

-- An earlier version exposed an approval function to every API caller; remove it if it exists.
drop function if exists public.process_event_attendance_approval(text, varchar, text);

-- 5. Make PostgREST pick up the new tables/columns immediately
notify pgrst, 'reload schema';
