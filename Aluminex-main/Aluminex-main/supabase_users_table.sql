-- Alumni member accounts (Create Account / Sign In) shown in Admin Portal → User Accounts.
-- Run once in the Supabase SQL editor. Passwords are stored only as salted scrypt hashes.
create table if not exists public.alumnex_users (
  id            text primary key,
  name          text not null,
  email         text not null unique,
  username      text not null unique,
  batch         text default '',
  password_hash text not null,
  status        text not null default 'active',
  created_at    timestamptz not null default now(),
  last_login_at timestamptz,
  login_count   integer not null default 0
);

-- Accessed only through the Next.js API route using the service role key.
alter table public.alumnex_users enable row level security;
