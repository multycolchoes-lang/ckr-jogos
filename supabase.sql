-- CKR Jogos Online: tabela separada da tabela "games" usada pelo CKR Xadrez.
create table if not exists public.ckr_game_rooms (
  id uuid primary key default gen_random_uuid(),
  game_type text not null check (game_type in ('sinuca','futebol','domino')),
  host_id uuid not null references auth.users(id) on delete cascade,
  host_nick text not null,
  guest_id uuid references auth.users(id) on delete set null,
  guest_nick text,
  status text not null default 'waiting' check (status in ('waiting','playing','finished')),
  state jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ckr_game_rooms_lobby_idx
on public.ckr_game_rooms(game_type,status,created_at);

alter table public.ckr_game_rooms enable row level security;

drop policy if exists "ckr rooms read lobby and participants" on public.ckr_game_rooms;
create policy "ckr rooms read lobby and participants"
on public.ckr_game_rooms for select to authenticated
using (status='waiting' or auth.uid()=host_id or auth.uid()=guest_id);

drop policy if exists "ckr rooms create own" on public.ckr_game_rooms;
create policy "ckr rooms create own"
on public.ckr_game_rooms for insert to authenticated
with check (auth.uid()=host_id);

drop policy if exists "ckr rooms update participants" on public.ckr_game_rooms;
create policy "ckr rooms update participants"
on public.ckr_game_rooms for update to authenticated
using (auth.uid()=host_id or auth.uid()=guest_id or (status='waiting' and guest_id is null))
with check (auth.uid()=host_id or auth.uid()=guest_id);

-- Inclui o novo jogo TRON sem alterar as partidas do xadrez.
alter table public.ckr_game_rooms drop constraint if exists ckr_game_rooms_game_type_check;
alter table public.ckr_game_rooms add constraint ckr_game_rooms_game_type_check
  check (game_type in ('sinuca','futebol','domino','tron'));

-- Ative Realtime para a tabela se ainda não estiver habilitado:
do $$
begin
  alter publication supabase_realtime add table public.ckr_game_rooms;
exception when duplicate_object then null;
end $$;

-- Inclui o jogo cooperativo FOGO & ÁGUA (rode este bloco no SQL Editor).
alter table public.ckr_game_rooms drop constraint if exists ckr_game_rooms_game_type_check;
alter table public.ckr_game_rooms add constraint ckr_game_rooms_game_type_check
  check (game_type in ('sinuca','futebol','domino','tron','fogoagua'));