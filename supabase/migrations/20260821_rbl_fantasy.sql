create extension if not exists pgcrypto;

create table if not exists fantasy_competitions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create table if not exists fantasy_teams (
  id uuid primary key default gen_random_uuid(),
  competition_id uuid not null references fantasy_competitions(id) on delete cascade,
  external_id text,
  name text not null,
  short_name text,
  logo_url text,
  unique (competition_id, external_id)
);

create table if not exists fantasy_players (
  id uuid primary key default gen_random_uuid(),
  competition_id uuid not null references fantasy_competitions(id) on delete cascade,
  team_id uuid not null references fantasy_teams(id) on delete cascade,
  external_id text not null,
  name text not null,
  jersey text,
  image_url text,
  active boolean not null default true,
  unique (competition_id, external_id)
);

create table if not exists fantasy_games (
  id uuid primary key default gen_random_uuid(),
  competition_id uuid not null references fantasy_competitions(id) on delete cascade,
  external_game_id text,
  livestats_url text,
  home_team_id uuid references fantasy_teams(id),
  away_team_id uuid references fantasy_teams(id),
  name text not null,
  starts_at timestamptz not null,
  status text not null default 'scheduled',
  created_at timestamptz not null default now(),
  unique (competition_id, external_game_id)
);

create table if not exists fantasy_rounds (
  id uuid primary key default gen_random_uuid(),
  game_id uuid unique not null references fantasy_games(id) on delete cascade,
  name text not null,
  locks_at timestamptz not null,
  status text not null default 'open',
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists fantasy_entries (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references fantasy_rounds(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text,
  total_score numeric not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (round_id, user_id)
);

create table if not exists fantasy_selections (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references fantasy_entries(id) on delete cascade,
  player_id uuid not null references fantasy_players(id) on delete cascade,
  role text not null check (role in ('NORMAL','CAPTAIN','X_FACTOR')),
  multiplier numeric not null default 1,
  fantasy_points numeric,
  unique (entry_id, player_id)
);

create table if not exists fantasy_player_game_stats (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references fantasy_games(id) on delete cascade,
  player_id uuid not null references fantasy_players(id) on delete cascade,
  points integer not null default 0,
  fgm integer not null default 0,
  fga integer not null default 0,
  ftm integer not null default 0,
  fta integer not null default 0,
  rebounds integer not null default 0,
  assists integer not null default 0,
  steals integer not null default 0,
  blocks integer not null default 0,
  turnovers integer not null default 0,
  efficiency numeric,
  unique (game_id, player_id)
);

create table if not exists fantasy_stats_imports (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references fantasy_games(id) on delete cascade,
  provider text not null default 'fiba_livestats',
  raw_payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_fantasy_entries_round on fantasy_entries(round_id);
create index if not exists idx_fantasy_selections_entry on fantasy_selections(entry_id);
create index if not exists idx_fantasy_stats_game on fantasy_player_game_stats(game_id);

alter table fantasy_competitions enable row level security;
alter table fantasy_teams enable row level security;
alter table fantasy_players enable row level security;
alter table fantasy_games enable row level security;
alter table fantasy_rounds enable row level security;
alter table fantasy_entries enable row level security;
alter table fantasy_selections enable row level security;
alter table fantasy_player_game_stats enable row level security;
alter table fantasy_stats_imports enable row level security;

create policy "fantasy public competitions" on fantasy_competitions for select using (true);
create policy "fantasy public teams" on fantasy_teams for select using (true);
create policy "fantasy public players" on fantasy_players for select using (true);
create policy "fantasy public games" on fantasy_games for select using (true);
create policy "fantasy public rounds" on fantasy_rounds for select using (true);
create policy "fantasy public final stats" on fantasy_player_game_stats for select using (true);

create policy "users read own entries" on fantasy_entries for select using (auth.uid() = user_id or exists (select 1 from fantasy_rounds r where r.id = round_id and r.published = true));
create policy "users insert own entries before lock" on fantasy_entries for insert with check (
  auth.uid() = user_id and exists (
    select 1 from fantasy_rounds r where r.id = round_id and r.status = 'open' and r.locks_at > now()
  )
);
create policy "users update own entries before lock" on fantasy_entries for update using (
  auth.uid() = user_id and exists (
    select 1 from fantasy_rounds r where r.id = round_id and r.status = 'open' and r.locks_at > now()
  )
) with check (auth.uid() = user_id);

create policy "users read own selections or published" on fantasy_selections for select using (
  exists (
    select 1 from fantasy_entries e join fantasy_rounds r on r.id = e.round_id
    where e.id = entry_id and (e.user_id = auth.uid() or r.published = true)
  )
);
create policy "users insert own selections before lock" on fantasy_selections for insert with check (
  exists (
    select 1 from fantasy_entries e join fantasy_rounds r on r.id = e.round_id
    where e.id = entry_id and e.user_id = auth.uid() and r.status = 'open' and r.locks_at > now()
  )
);
create policy "users update own selections before lock" on fantasy_selections for update using (
  exists (
    select 1 from fantasy_entries e join fantasy_rounds r on r.id = e.round_id
    where e.id = entry_id and e.user_id = auth.uid() and r.status = 'open' and r.locks_at > now()
  )
);
create policy "users delete own selections before lock" on fantasy_selections for delete using (
  exists (
    select 1 from fantasy_entries e join fantasy_rounds r on r.id = e.round_id
    where e.id = entry_id and e.user_id = auth.uid() and r.status = 'open' and r.locks_at > now()
  )
);
