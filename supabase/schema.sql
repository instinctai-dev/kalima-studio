-- Optional cloud sync. Run in the Supabase SQL editor, then fill config.js (URL + anon key).
create table if not exists public.projects (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default '',
  data jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.projects enable row level security;
create policy "own rows select" on public.projects for select using (auth.uid() = user_id);
create policy "own rows insert" on public.projects for insert with check (auth.uid() = user_id);
create policy "own rows update" on public.projects for update using (auth.uid() = user_id);
create policy "own rows delete" on public.projects for delete using (auth.uid() = user_id);
