-- Esegui questo SQL nel Supabase SQL Editor.
create table if not exists public.missions (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  desc text default '',
  category text default 'PERSONALE',
  priority text default 'normal',
  location text default '',
  lat double precision,
  lng double precision,
  primary key (id, user_id)
);
alter table public.missions enable row level security;
create policy "Users can read own missions" on public.missions for select using (auth.uid() = user_id);
create policy "Users can insert own missions" on public.missions for insert with check (auth.uid() = user_id);
create policy "Users can update own missions" on public.missions for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete own missions" on public.missions for delete using (auth.uid() = user_id);