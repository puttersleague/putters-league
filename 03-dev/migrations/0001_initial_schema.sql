-- Putters League / Migration 0001: Initial Schema
-- Session 27, 2026-04-18
--
-- Scope:
--   players, oauth_tokens, fever_staging + upsert_fever_staging() function,
--   scores + score_status enum + supersedes FK, mv_standings materialized view
--   added to supabase_realtime publication, RLS policies with (select auth.uid())
--   wrapper + covering indexes for every RLS-referenced column.
--
-- Conventions:
--   Score disputes use soft-status only. Never DELETE FROM scores.
--   Phone is required on every profile-creation path (PL-022, PL-080).
--   Identity primary key is the player-confirmed email.

-- ============================================================================
-- 1. Extensions
-- ============================================================================

create extension if not exists "pgcrypto";   -- for gen_random_uuid()
create extension if not exists "citext";     -- for case-insensitive email

-- ============================================================================
-- 2. Enums
-- ============================================================================

create type score_status as enum (
  'valid',
  'pending_verification',
  'disputed',
  'disputed_overridden'
);

create type player_tier as enum (
  'registered',          -- has account, has not played
  'active',              -- played at least once this season
  'alumnus'              -- played a prior season, not current
);

-- ============================================================================
-- 3. players
-- ============================================================================
-- Identity model (see diagrams/data-model.md §Key Design Decisions):
--   tier 1: email (citext, unique, required)
--   tier 2: phone_e164 (required at profile-creation, unique)
--   tier 3: name + created_at (informational, used in admin-review merge)
--   tier 4: admin manual merge

create table public.players (
  id              uuid primary key default gen_random_uuid(),
  auth_user_id    uuid unique references auth.users(id) on delete set null,
  email           citext not null,
  phone_e164      text not null,
  full_name       text not null,
  tier            player_tier not null default 'registered',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  -- Constraints
  constraint players_email_unique unique (email),
  constraint players_phone_unique unique (phone_e164),
  constraint players_phone_format check (phone_e164 ~ '^\+[1-9][0-9]{6,14}$')
);

-- RLS-supporting indexes (auth_user_id is used in every players RLS predicate)
create index players_auth_user_id_idx on public.players (auth_user_id);
create index players_tier_idx          on public.players (tier);

-- ============================================================================
-- 4. oauth_tokens  (GoHighLevel per-location OAuth state; PL-021)
-- ============================================================================
-- The official GHL TypeScript SDK handles refresh and signature verification.
-- PL owns per-location token persistence and replay protection (webhookId
-- dedupe, 5-min timestamp window). See Risk-Mitigation-Plan.md G-W-2.

create table public.oauth_tokens (
  id              uuid primary key default gen_random_uuid(),
  provider        text not null default 'gohighlevel',
  location_id     text not null,
  access_token    text not null,
  refresh_token   text not null,
  expires_at      timestamptz not null,
  scopes          text[] not null default '{}',
  installed_at    timestamptz not null default now(),
  uninstalled_at  timestamptz,
  updated_at      timestamptz not null default now(),
  constraint oauth_tokens_provider_location_unique unique (provider, location_id)
);

create index oauth_tokens_location_id_idx on public.oauth_tokens (location_id);
create index oauth_tokens_expires_at_idx  on public.oauth_tokens (expires_at);

-- Replay-protection ledger: every processed GHL webhook id lives here for 24h.
-- Cleanup job trims rows older than 24h nightly.
create table public.webhook_replays (
  webhook_id      text primary key,
  provider        text not null default 'gohighlevel',
  received_at     timestamptz not null default now()
);

create index webhook_replays_received_at_idx on public.webhook_replays (received_at);

-- ============================================================================
-- 5. fever_staging  (PL-015, PL-020)
-- ============================================================================
-- Fever Reporting API polling lands here first. Async pipeline then resolves
-- rows into players via the email-primary identity model. email is nullable
-- because Fever returns null on some records; admin-review queue catches them.

create table public.fever_staging (
  id                      uuid primary key default gen_random_uuid(),
  fever_transaction_id    text not null,          -- unique, ON CONFLICT key
  buyer_email             citext,                 -- nullable per Fever schema
  buyer_phone             text,                   -- null; Fever does not carry phone
  buyer_name              text,
  attendee_email          citext,                 -- per-ticket; nullable
  attendee_name           text,
  order_created_at        timestamptz,
  order_status            text,
  ticket_ids              text[] not null default '{}',
  raw_payload             jsonb not null,
  resolved_player_id      uuid references public.players(id) on delete set null,
  resolution_state        text not null default 'pending',  -- pending|resolved|needs_review
  fetched_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now(),
  constraint fever_staging_transaction_unique unique (fever_transaction_id)
);

create index fever_staging_resolution_idx    on public.fever_staging (resolution_state);
create index fever_staging_buyer_email_idx   on public.fever_staging (buyer_email);
create index fever_staging_attendee_email_idx on public.fever_staging (attendee_email);
create index fever_staging_order_created_idx on public.fever_staging (order_created_at);

-- Upsert function: idempotent insert-or-update keyed on fever_transaction_id.
-- Called from the polling Edge Function via supabase.rpc('upsert_fever_staging').
create or replace function public.upsert_fever_staging(payload jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  insert into public.fever_staging (
    fever_transaction_id,
    buyer_email,
    buyer_phone,
    buyer_name,
    attendee_email,
    attendee_name,
    order_created_at,
    order_status,
    ticket_ids,
    raw_payload
  )
  values (
    payload->>'fever_transaction_id',
    nullif(payload->>'buyer_email', ''),
    nullif(payload->>'buyer_phone', ''),
    nullif(payload->>'buyer_name', ''),
    nullif(payload->>'attendee_email', ''),
    nullif(payload->>'attendee_name', ''),
    (payload->>'order_created_at')::timestamptz,
    payload->>'order_status',
    coalesce((payload->'ticket_ids')::text[]::text[], '{}'),
    payload
  )
  on conflict (fever_transaction_id) do update set
    buyer_email       = excluded.buyer_email,
    buyer_phone       = excluded.buyer_phone,
    buyer_name        = excluded.buyer_name,
    attendee_email    = excluded.attendee_email,
    attendee_name     = excluded.attendee_name,
    order_created_at  = excluded.order_created_at,
    order_status      = excluded.order_status,
    ticket_ids        = excluded.ticket_ids,
    raw_payload       = excluded.raw_payload,
    updated_at        = now()
  returning id into v_id;

  return v_id;
end;
$$;

-- ============================================================================
-- 6. leagues, seasons, league_nights  (minimal shape for scores FK)
-- ============================================================================

create table public.leagues (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  venue_slug  text not null,         -- 'puttshack-chicago', etc.
  created_at  timestamptz not null default now()
);

create table public.seasons (
  id          uuid primary key default gen_random_uuid(),
  league_id   uuid not null references public.leagues(id) on delete cascade,
  name        text not null,
  starts_on   date not null,
  ends_on     date not null,
  created_at  timestamptz not null default now(),
  constraint seasons_league_name_unique unique (league_id, name)
);

create index seasons_league_id_idx on public.seasons (league_id);

create table public.league_nights (
  id          uuid primary key default gen_random_uuid(),
  season_id   uuid not null references public.seasons(id) on delete cascade,
  scheduled_for timestamptz not null,
  created_at  timestamptz not null default now()
);

create index league_nights_season_id_idx     on public.league_nights (season_id);
create index league_nights_scheduled_for_idx on public.league_nights (scheduled_for);

-- ============================================================================
-- 7. scores  (PL-050; soft-status dispute model)
-- ============================================================================
-- Self-referential supersedes FK: when an admin overrides a disputed score,
-- insert a new row and point supersedes at the old row. Old row's
-- score_status flips to 'disputed_overridden'. No DELETEs, ever.

create table public.scores (
  id                  uuid primary key default gen_random_uuid(),
  player_id           uuid not null references public.players(id) on delete restrict,
  league_night_id     uuid not null references public.league_nights(id) on delete restrict,
  hole_number         int not null,
  strokes             int not null,
  status              score_status not null default 'valid',
  supersedes          uuid references public.scores(id) on delete restrict,
  submitted_at        timestamptz not null default now(),
  submitted_by        uuid references auth.users(id) on delete set null,
  notes               text,
  -- Constraints
  constraint scores_hole_range check (hole_number between 1 and 18),
  constraint scores_strokes_range check (strokes between 1 and 15)
);

create index scores_player_id_idx       on public.scores (player_id);
create index scores_league_night_id_idx on public.scores (league_night_id);
create index scores_status_idx          on public.scores (status);
create index scores_supersedes_idx      on public.scores (supersedes);
create index scores_submitted_by_idx    on public.scores (submitted_by);

-- ============================================================================
-- 8. mv_standings  (PL-006; materialized view for leaderboards)
-- ============================================================================

create materialized view public.mv_standings as
select
  s.player_id,
  p.full_name,
  ln.season_id,
  sum(s.strokes) as total_strokes,
  count(distinct s.league_night_id) as nights_played,
  max(s.submitted_at) as last_scored_at
from public.scores s
join public.players p       on p.id = s.player_id
join public.league_nights ln on ln.id = s.league_night_id
where s.status in ('valid', 'disputed_overridden')
group by s.player_id, p.full_name, ln.season_id;

create unique index mv_standings_season_player_idx
  on public.mv_standings (season_id, player_id);

-- Realtime publication: add mv_standings so Realtime broadcasts refresh events
-- to every connected Hub client when the view is recomputed.
alter publication supabase_realtime add table public.mv_standings;

-- ============================================================================
-- 9. Row-Level Security
-- ============================================================================
-- Pattern: wrap auth.uid() as (select auth.uid()) so Postgres can reuse the
-- planner's initplan. See Supabase RLS performance docs.

alter table public.players       enable row level security;
alter table public.scores        enable row level security;
alter table public.oauth_tokens  enable row level security;
alter table public.fever_staging enable row level security;

-- Players: a user can read + update only their own row.
create policy "players_self_read"
  on public.players for select
  using (auth_user_id = (select auth.uid()));

create policy "players_self_update"
  on public.players for update
  using (auth_user_id = (select auth.uid()))
  with check (auth_user_id = (select auth.uid()));

-- Scores: a user can read their own scores; admins read all (via service role,
-- which bypasses RLS). No client-side INSERT/UPDATE on scores; all writes go
-- through the `/api/scores` endpoint running with service role.
create policy "scores_self_read"
  on public.scores for select
  using (
    player_id in (
      select id from public.players where auth_user_id = (select auth.uid())
    )
  );

-- oauth_tokens + fever_staging: admin-only. Client roles have no policies,
-- which denies access by default. Service role bypasses RLS for backend jobs.

-- ============================================================================
-- 10. updated_at triggers
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger players_set_updated_at
  before update on public.players
  for each row execute function public.set_updated_at();

create trigger oauth_tokens_set_updated_at
  before update on public.oauth_tokens
  for each row execute function public.set_updated_at();

create trigger fever_staging_set_updated_at
  before update on public.fever_staging
  for each row execute function public.set_updated_at();

-- ============================================================================
-- End of 0001_initial_schema.sql
-- ============================================================================
