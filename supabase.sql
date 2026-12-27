-- Run once in Supabase: SQL Editor → New query → paste → Run.

create table if not exists public.app_data (
  user_id uuid not null references auth.users(id) on delete cascade,
  app text not null check (app in ('kroky', 'kopiyka', 'forma', 'lira')),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, app)
);

alter table public.app_data enable row level security;

create policy "read own data" on public.app_data
  for select using (auth.uid() = user_id);
create policy "insert own data" on public.app_data
  for insert with check (auth.uid() = user_id);
create policy "update own data" on public.app_data
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own data" on public.app_data
  for delete using (auth.uid() = user_id);

-- Lets a signed-in user delete their own account (and, via cascade, all their data).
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
