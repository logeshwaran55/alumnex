-- Event attendance rewards (Admin Portal → Campus Events → "Approve Attendance").
-- Each admin-approved event adds +0.5 star to alumni_profiles.star_rating; the approved events are recorded here
-- so an event can never be counted twice for the same alumnus. Run once in the Supabase SQL editor.
alter table public.alumni_profiles
  add column if not exists participated_events jsonb not null default '[]'::jsonb;
