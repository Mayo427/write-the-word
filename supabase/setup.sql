-- Write the Word: accounts + saved progress.
-- Paste this whole file into Supabase → SQL Editor → New query → Run. Safe to run more than once.

-- One row per account holding that person's progress (typing position, memorized verses, notes, highlights, stats).
create table if not exists public.progress (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint progress_size check (pg_column_size(data) < 2000000)   -- ~2 MB cap per account
);

-- The app talks to this table through Supabase's Data API as a signed-in user; nobody signed out can touch it.
revoke all on public.progress from anon;
grant select, insert, update on public.progress to authenticated;

-- Row Level Security: each signed-in person can only read and write their own row.
alter table public.progress enable row level security;

drop policy if exists "read own progress"   on public.progress;
drop policy if exists "insert own progress" on public.progress;
drop policy if exists "update own progress" on public.progress;
create policy "read own progress"   on public.progress for select to authenticated using (auth.uid() = user_id);
create policy "insert own progress" on public.progress for insert to authenticated with check (auth.uid() = user_id);
create policy "update own progress" on public.progress for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- "Delete account" button in the app (Apple requires apps with accounts to offer this).
-- Deletes the signed-in user; their progress row goes with it (on delete cascade).
create or replace function public.delete_user()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = auth.uid();
$$;
revoke all on function public.delete_user() from public, anon;
grant execute on function public.delete_user() to authenticated;
