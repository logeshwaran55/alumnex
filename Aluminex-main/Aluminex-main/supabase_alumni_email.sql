-- Alumni profile Email Address + one reward per event and email.
-- Run once in the Supabase SQL editor (after supabase_event_attendance_rewards.sql, which creates the
-- attendance request and reward tables).

-- 1. Email column on alumni profiles (stored lowercase)
alter table public.alumni_profiles
  add column if not exists email varchar(160);

update public.alumni_profiles set email = lower(trim(email)) where email is not null;

-- 2. One profile per email (case-insensitive); profiles without an email yet are ignored by the index
create unique index if not exists uq_alumni_profiles_email
  on public.alumni_profiles (lower(email))
  where email is not null and email <> '';

-- 3. Attendance requests: one open (Pending/Approved) request per email + event
create unique index if not exists uq_attendance_request_email_event
  on public.event_attendance_requests (lower(trim(email)), lower(trim(regexp_replace(event_name, '\s+', ' ', 'g'))))
  where status <> 'Rejected';

-- 4. Rewards ledger already enforces UNIQUE (alumni_id, event_name_normalized): with one profile per email this is
--    exactly one +0.5 reward per email and event.
