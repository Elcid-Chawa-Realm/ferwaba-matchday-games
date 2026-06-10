create extension if not exists pgcrypto;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  full_name text,
  role text not null default 'fan' check (role in ('fan', 'admin', 'broadcast')),
  created_at timestamptz not null default now()
);

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  venue text,
  home_team text not null,
  away_team text not null,
  start_time timestamptz,
  estimated_duration_minutes integer not null default 120,
  join_opens_at timestamptz,
  join_closes_at timestamptz,
  status text not null default 'draft' check (status in ('draft', 'published', 'live', 'completed', 'archived')),
  sponsor_name text,
  sponsor_logo_url text,
  broadcast_partner text,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists fans (
  id uuid primary key default gen_random_uuid(),
  nickname text not null,
  phone text,
  email text,
  device_id text,
  created_at timestamptz not null default now()
);

create table if not exists event_participants (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  fan_id uuid not null references fans(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique(event_id, fan_id)
);

create table if not exists players (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  team_name text not null,
  name text not null,
  jersey_number text,
  position text,
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists game_sessions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  fan_id uuid not null references fans(id) on delete cascade,
  module text not null check (module in ('beat_buzzer', 'predictions', 'trivia', 'voting', 'quest')),
  score integer not null default 0,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists leaderboard_entries (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  fan_id uuid not null references fans(id) on delete cascade,
  module text not null check (module in ('beat_buzzer', 'predictions', 'trivia', 'voting', 'quest', 'overall')),
  score integer not null default 0,
  updated_at timestamptz not null default now(),
  unique(event_id, fan_id, module)
);

create table if not exists beat_buzzer_runs (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  fan_id uuid not null references fans(id) on delete cascade,
  score integer not null,
  shots_taken integer not null,
  shots_made integer not null,
  perfect_shots integer not null default 0,
  max_streak integer not null default 0,
  duration_seconds integer not null default 30,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists prediction_questions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  question text not null,
  options jsonb not null,
  correct_answer text,
  points integer not null default 10,
  risk_level text default 'low' check (risk_level in ('low', 'medium', 'high')),
  status text not null default 'draft' check (status in ('draft', 'published', 'locked', 'scored')),
  created_at timestamptz not null default now()
);

create table if not exists prediction_answers (
  id uuid primary key default gen_random_uuid(),
  prediction_question_id uuid not null references prediction_questions(id) on delete cascade,
  event_id uuid not null references events(id) on delete cascade,
  fan_id uuid not null references fans(id) on delete cascade,
  selected_answer text not null,
  is_correct boolean,
  points_awarded integer default 0,
  created_at timestamptz not null default now(),
  unique(prediction_question_id, fan_id)
);

create table if not exists trivia_sessions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  title text not null default 'Halftime Trivia Battle',
  status text not null default 'draft' check (status in ('draft', 'live', 'completed')),
  current_question_index integer not null default 0,
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists trivia_questions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references trivia_sessions(id) on delete cascade,
  event_id uuid not null references events(id) on delete cascade,
  question text not null,
  options jsonb not null,
  correct_answer text not null,
  category text,
  difficulty text check (difficulty in ('easy', 'medium', 'hard')),
  time_limit_seconds integer not null default 15,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists trivia_answers (
  id uuid primary key default gen_random_uuid(),
  trivia_question_id uuid not null references trivia_questions(id) on delete cascade,
  event_id uuid not null references events(id) on delete cascade,
  fan_id uuid not null references fans(id) on delete cascade,
  selected_answer text not null,
  response_time_ms integer,
  is_correct boolean,
  points_awarded integer not null default 0,
  created_at timestamptz not null default now(),
  unique(trivia_question_id, fan_id)
);

create table if not exists voting_categories (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'draft' check (status in ('draft', 'open', 'closed')),
  created_at timestamptz not null default now()
);

create table if not exists votes (
  id uuid primary key default gen_random_uuid(),
  voting_category_id uuid not null references voting_categories(id) on delete cascade,
  event_id uuid not null references events(id) on delete cascade,
  fan_id uuid not null references fans(id) on delete cascade,
  player_id uuid references players(id) on delete set null,
  option_label text,
  created_at timestamptz not null default now(),
  unique(voting_category_id, fan_id)
);

create table if not exists quest_missions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  title text not null,
  description text not null,
  mission_type text not null check (mission_type in ('qr_scan', 'trivia', 'social', 'sponsor', 'game')),
  qr_code text not null unique,
  points integer not null default 10,
  sponsor_name text,
  status text not null default 'draft' check (status in ('draft', 'published', 'closed')),
  created_at timestamptz not null default now()
);

create table if not exists quest_completions (
  id uuid primary key default gen_random_uuid(),
  mission_id uuid not null references quest_missions(id) on delete cascade,
  event_id uuid not null references events(id) on delete cascade,
  fan_id uuid not null references fans(id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique(mission_id, fan_id)
);

alter table profiles enable row level security;
alter table events enable row level security;
alter table fans enable row level security;
alter table event_participants enable row level security;
alter table players enable row level security;
alter table game_sessions enable row level security;
alter table leaderboard_entries enable row level security;
alter table beat_buzzer_runs enable row level security;
alter table prediction_questions enable row level security;
alter table prediction_answers enable row level security;
alter table trivia_sessions enable row level security;
alter table trivia_questions enable row level security;
alter table trivia_answers enable row level security;
alter table voting_categories enable row level security;
alter table votes enable row level security;
alter table quest_missions enable row level security;
alter table quest_completions enable row level security;

create policy "public_read_published_events" on events for select using (status in ('published', 'live', 'completed'));
create policy "public_read_players" on players for select using (true);
create policy "public_read_prediction_questions" on prediction_questions for select using (status in ('published', 'locked', 'scored'));
create policy "public_read_voting_categories" on voting_categories for select using (status in ('open', 'closed'));
create policy "public_read_quest_missions" on quest_missions for select using (status in ('published', 'closed'));
create policy "public_read_leaderboards" on leaderboard_entries for select using (true);

insert into events (id, code, title, venue, home_team, away_team, start_time, estimated_duration_minutes, join_opens_at, join_closes_at, status, sponsor_name, broadcast_partner)
values ('00000000-0000-4000-8000-000000002026', 'DEMO2026', 'FERWABA GameDay Demo', 'BK Arena', 'REG BBC', 'Patriots BBC', '2026-08-15 18:00:00+02', 120, '2026-08-15 17:30:00+02', '2026-08-15 20:30:00+02', 'live', 'Digital Realm Entertainment', 'Okapi Sports Network')
on conflict (code) do nothing;

insert into players (event_id, team_name, name, jersey_number, position)
values
  ('00000000-0000-4000-8000-000000002026', 'REG BBC', 'Kenny Gasana', '10', 'Guard'),
  ('00000000-0000-4000-8000-000000002026', 'REG BBC', 'Aime Ndizeye', '21', 'Forward'),
  ('00000000-0000-4000-8000-000000002026', 'Patriots BBC', 'Aristide Mugabe', '8', 'Guard'),
  ('00000000-0000-4000-8000-000000002026', 'Patriots BBC', 'Prince Ibeh', '34', 'Center');

insert into prediction_questions (event_id, question, options, points, risk_level, status)
values
  ('00000000-0000-4000-8000-000000002026', 'Who wins tonight''s GameDay matchup?', '["REG BBC", "Patriots BBC"]', 10, 'low', 'published'),
  ('00000000-0000-4000-8000-000000002026', 'Which team reaches 20 points first?', '["REG BBC", "Patriots BBC", "Both stay under 20 early"]', 20, 'medium', 'published');

insert into voting_categories (event_id, title, description, status)
values ('00000000-0000-4000-8000-000000002026', 'Fan MVP', 'Pick the player who owned the moment.', 'open');

insert into quest_missions (event_id, title, description, mission_type, qr_code, points, sponsor_name, status)
values
  ('00000000-0000-4000-8000-000000002026', 'Scan the Fan Zone', 'Find the Digital Realm booth and scan the GameDay QR.', 'sponsor', 'MISSION-FAN-ZONE', 20, 'Digital Realm Entertainment', 'published'),
  ('00000000-0000-4000-8000-000000002026', 'Halftime Hype Check', 'Scan the halftime screen QR after the buzzer.', 'qr_scan', 'MISSION-HALFTIME', 15, null, 'published');
