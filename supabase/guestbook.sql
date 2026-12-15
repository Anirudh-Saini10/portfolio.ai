-- The wall: the site's guestbook (Dec 2026).
-- Run once in the Supabase SQL editor. Safe to re-run.
--
-- Nobody talks to this table directly. RLS is on with no policies, so the anon key can't read or write it;
-- only the Next.js route /api/guestbook does, with the service-role key, after validating and rate-limiting.
-- To take a note down, set hidden = true on its row (Table editor → guestbook).

create table if not exists public.guestbook (
  id          bigint generated always as identity primary key,
  name        text        not null check (char_length(name) between 1 and 24),
  message     text        not null check (char_length(message) between 2 and 140),
  created_at  timestamptz not null default now(),
  ip_hash     text,
  hidden      boolean     not null default false
);

alter table public.guestbook enable row level security;

create index if not exists guestbook_recent on public.guestbook (created_at desc) where not hidden;
create index if not exists guestbook_ip on public.guestbook (ip_hash, created_at desc);
