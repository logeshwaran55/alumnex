-- =====================================================================
-- ALUMNEX — USER CONTENT (Alumni Directory, Articles, News, Events, Tributes): OWNERSHIP + MODERATION + RLS
-- Idempotent, safe to re-run. Run once in the Supabase SQL editor (or via Admin -> User Submissions -> "Set up database").
--
-- What it does
--   1. owner_id on all five content tables: the logged-in user who submitted the row (set by the server only).
--   2. News and Events get approval_status / submitted_at like the other three, so user submissions can be moderated.
--      Existing rows stay 'approved'.
--   3. Row Level Security on all five tables: the public (anon) key can only READ approved rows and can NEVER write.
--      All writes go through the Next.js API, which verifies the user's signed session first and uses the service role.
--      (Before this migration alumni_profiles, alumni_articles and staff_tributes accepted anonymous inserts.)
-- =====================================================================

-- 1. Ownership columns
alter table public.alumni_profiles add column if not exists owner_id text;
alter table public.alumni_articles add column if not exists owner_id text;
alter table public.staff_tributes  add column if not exists owner_id text;
alter table public.news_items      add column if not exists owner_id text;
alter table public.events          add column if not exists owner_id text;

create index if not exists idx_alumni_profiles_owner on public.alumni_profiles (owner_id);
create index if not exists idx_alumni_articles_owner on public.alumni_articles (owner_id);
create index if not exists idx_staff_tributes_owner  on public.staff_tributes (owner_id);
create index if not exists idx_news_items_owner      on public.news_items (owner_id);
create index if not exists idx_events_owner          on public.events (owner_id);

-- 2. Moderation columns for News and Events (the other three already have them)
alter table public.news_items
  add column if not exists approval_status public.approval_status_enum not null default 'approved',
  add column if not exists submitted_at timestamptz default current_timestamp;
alter table public.events
  add column if not exists approval_status public.approval_status_enum not null default 'approved',
  add column if not exists submitted_at timestamptz default current_timestamp;

-- 3. Row Level Security: public may read approved rows only; no public writes at all
do $$
declare
  t text;
  p record;
begin
  foreach t in array array['alumni_profiles', 'alumni_articles', 'news_items', 'events', 'staff_tributes'] loop
    execute format('alter table public.%I enable row level security', t);
    -- drop every existing policy (including old permissive anonymous write policies)
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy if exists %I on public.%I', p.policyname, t);
    end loop;
    execute format(
      'create policy %I on public.%I for select to anon, authenticated using (approval_status = ''approved'')',
      'Public read approved', t
    );
  end loop;
end $$;

-- 4. Make PostgREST pick up the new columns immediately
notify pgrst, 'reload schema';
