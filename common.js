create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nick text not null,
  elo int not null default 1200
);
alter table public.profiles enable row level security;
create policy "profiles read" on public.profiles for select to authenticated using (true);
create policy "profiles insert own" on public.profiles for insert to authenticated with check (auth.uid()=id);
create policy "profiles update own" on public.profiles for update to authenticated using (auth.uid()=id);