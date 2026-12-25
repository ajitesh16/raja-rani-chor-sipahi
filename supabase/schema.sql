-- ============================================================================
-- RAJA RANI CHOR SIPAHI - SUPABASE POSTGRESQL SCHEMA & SECURITY POLICIES
-- ============================================================================
-- Run this entire script in the Supabase SQL Editor (Project -> SQL Editor).
-- It is idempotent and safe to re-run during development.
--
-- SECURITY MODEL:
-- 1. Direct client (anon/authenticated) access to sensitive tables
--    (`players.session_token_hash`, `round_assignments`, secret round columns)
--    is completely blocked by Row Level Security (RLS).
-- 2. All game mutations and private reads run exclusively through Next.js API
--    route handlers using the server-only SUPABASE_SERVICE_ROLE_KEY.
-- 3. `rooms` holds ONLY non-sensitive metadata (room_code, status,
--    current_round, state_version, last_event) so clients can safely subscribe
--    to Supabase Realtime Postgres Changes on `rooms` to trigger authorized
--    state refreshes with ZERO secret leakage.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. TABLES
-- ----------------------------------------------------------------------------

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  room_code text not null unique,
  host_player_id uuid null,
  status text not null default 'waiting'
    check (status in ('waiting', 'playing', 'completed')),
  current_round integer not null default 0 check (current_round >= 0),
  state_version bigint not null default 1,
  last_event text not null default 'room_created',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  ended_at timestamptz null,
  expires_at timestamptz not null default (now() + interval '24 hours'),
  constraint rooms_code_format check (room_code ~ '^[A-Z0-9]{5,6}$')
);

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  player_name text not null,
  player_name_lower text not null,
  avatar_id text not null default 'lotus',
  seat_number integer not null check (seat_number between 1 and 4),
  is_host boolean not null default false,
  total_points integer not null default 0 check (total_points >= 0),
  connection_status text not null default 'online'
    check (connection_status in ('online', 'away', 'offline')),
  session_token_hash text not null unique,
  last_seen_at timestamptz not null default now(),
  joined_at timestamptz not null default now(),
  constraint players_unique_name_per_room unique (room_id, player_name_lower),
  constraint players_unique_seat_per_room unique (room_id, seat_number),
  constraint players_name_length check (char_length(player_name) between 2 and 20)
);

-- Add FK from rooms.host_player_id -> players.id after both tables exist
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'rooms_host_player_fk'
  ) then
    alter table public.rooms
      add constraint rooms_host_player_fk
      foreign key (host_player_id)
      references public.players(id)
      on delete set null;
  end if;
end $$;

create table if not exists public.rounds (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  round_number integer not null check (round_number >= 1),
  status text not null default 'distribution'
    check (status in ('distribution', 'guessing', 'revealed', 'completed')),
  -- IMPORTANT PRIVACY INVARIANT:
  -- sipahi_player_id stays NULL during 'distribution' and is only set when
  -- ALL 4 players have revealed their own chit.
  sipahi_player_id uuid null references public.players(id) on delete set null,
  guess_submitted boolean not null default false,
  -- IMPORTANT PRIVACY INVARIANT:
  -- guessed_player_id, actual_chor_player_id, and guess_correct stay NULL
  -- until the official guess is submitted & revealed.
  guessed_player_id uuid null references public.players(id) on delete set null,
  actual_chor_player_id uuid null references public.players(id) on delete set null,
  guess_correct boolean null,
  created_at timestamptz not null default now(),
  completed_at timestamptz null,
  constraint rounds_unique_number_per_room unique (room_id, round_number)
);

create table if not exists public.round_assignments (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references public.rounds(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  character text not null check (character in ('RAJA', 'RANI', 'SIPAHI', 'CHOR')),
  is_revealed boolean not null default false,
  revealed_at timestamptz null,
  points_awarded integer null check (points_awarded is null or points_awarded in (0, 600, 800, 1000)),
  created_at timestamptz not null default now(),
  -- Guarantees every player gets exactly 1 character per round
  constraint assignments_unique_player_per_round unique (round_id, player_id),
  -- Guarantees every character appears exactly once per round
  constraint assignments_unique_character_per_round unique (round_id, character)
);

-- ----------------------------------------------------------------------------
-- 2. INDEXES
-- ----------------------------------------------------------------------------

create index if not exists idx_rooms_code on public.rooms(room_code);
create index if not exists idx_rooms_expires_at on public.rooms(expires_at);
create index if not exists idx_players_room_id on public.players(room_id);
create index if not exists idx_players_session_hash on public.players(session_token_hash);
create index if not exists idx_rounds_room_id_round_num on public.rounds(room_id, round_number desc);
create index if not exists idx_round_assignments_round_id on public.round_assignments(round_id);
create index if not exists idx_round_assignments_player_id on public.round_assignments(player_id);

-- ----------------------------------------------------------------------------
-- 3. UPDATED_AT TRIGGER
-- ----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_rooms_updated_at on public.rooms;
create trigger trg_rooms_updated_at
  before update on public.rooms
  for each row
  execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY (STRICT)
-- ----------------------------------------------------------------------------

alter table public.rooms enable row level security;
alter table public.players enable row level security;
alter table public.rounds enable row level security;
alter table public.round_assignments enable row level security;

-- Drop any previously existing policies cleanly
drop policy if exists "rooms_public_select" on public.rooms;
drop policy if exists "players_deny_all" on public.players;
drop policy if exists "rounds_deny_all" on public.rounds;
drop policy if exists "round_assignments_deny_all" on public.round_assignments;

-- Allow anon/authenticated to subscribe ONLY to non-sensitive room state sync columns
-- (room_code, status, current_round, state_version, last_event).
-- Note: Supabase Realtime Postgres Changes requires SELECT access on the subscribed table.
-- No player names, tokens, characters, or guesses exist in `public.rooms`.
create policy "rooms_public_select"
  on public.rooms
  for select
  to anon, authenticated
  using (true);

-- Explicitly deny direct client reads/writes on sensitive tables
create policy "players_deny_all"
  on public.players
  for all
  to anon, authenticated
  using (false)
  with check (false);

create policy "rounds_deny_all"
  on public.rounds
  for all
  to anon, authenticated
  using (false)
  with check (false);

create policy "round_assignments_deny_all"
  on public.round_assignments
  for all
  to anon, authenticated
  using (false)
  with check (false);

-- Revoke table privileges from public roles so only service_role can mutate
revoke insert, update, delete on public.rooms from anon, authenticated;
revoke all on public.players from anon, authenticated;
revoke all on public.rounds from anon, authenticated;
revoke all on public.round_assignments from anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5. SUPABASE REALTIME PUBLICATION
-- ----------------------------------------------------------------------------

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'rooms'
    ) then
      alter publication supabase_realtime add table public.rooms;
    end if;
  end if;
end $$;

-- Ensure full replica identity isn't needed for rooms since we only need
-- row update notification on room_code/state_version. Default is fine.

-- ----------------------------------------------------------------------------
-- 6. ATOMIC SERVER-ONLY RPC FUNCTIONS (SERVICE_ROLE ONLY)
-- ----------------------------------------------------------------------------

-- Helper: bump room state_version so Realtime notifies all 4 players cleanly
create or replace function public.bump_room_version(p_room_id uuid, p_event text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.rooms
  set state_version = state_version + 1,
      last_event = p_event,
      updated_at = now()
  where id = p_room_id;
end;
$$;

-- Create room + seat 1 host atomically
create or replace function public.create_game_room(
  p_room_code text,
  p_player_name text,
  p_avatar_id text,
  p_session_token_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.rooms%rowtype;
  v_player public.players%rowtype;
begin
  insert into public.rooms (room_code, status, current_round, state_version, last_event)
  values (upper(trim(p_room_code)), 'waiting', 0, 1, 'room_created')
  returning * into v_room;

  insert into public.players (
    room_id, player_name, player_name_lower, avatar_id,
    seat_number, is_host, total_points, connection_status, session_token_hash
  )
  values (
    v_room.id, trim(p_player_name), lower(trim(p_player_name)), p_avatar_id,
    1, true, 0, 'online', p_session_token_hash
  )
  returning * into v_player;

  update public.rooms
  set host_player_id = v_player.id
  where id = v_room.id
  returning * into v_room;

  return jsonb_build_object(
    'room_id', v_room.id,
    'room_code', v_room.room_code,
    'player_id', v_player.id,
    'seat_number', v_player.seat_number
  );
end;
$$;

-- Join existing room atomically (locks room row to prevent >4 players or dupes)
create or replace function public.join_game_room(
  p_room_code text,
  p_player_name text,
  p_avatar_id text,
  p_session_token_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.rooms%rowtype;
  v_count integer;
  v_next_seat integer;
  v_player public.players%rowtype;
  v_name_lower text := lower(trim(p_player_name));
begin
  select * into v_room
  from public.rooms
  where room_code = upper(trim(p_room_code))
  for update;

  if not found then
    return jsonb_build_object('error', 'ROOM_NOT_FOUND');
  end if;

  if v_room.expires_at < now() then
    return jsonb_build_object('error', 'ROOM_EXPIRED');
  end if;

  if v_room.status = 'completed' then
    return jsonb_build_object('error', 'ROOM_ENDED');
  end if;

  if v_room.status <> 'waiting' then
    return jsonb_build_object('error', 'GAME_ALREADY_STARTED');
  end if;

  select count(*) into v_count
  from public.players
  where room_id = v_room.id;

  if v_count >= 4 then
    return jsonb_build_object('error', 'ROOM_FULL');
  end if;

  if exists (
    select 1 from public.players
    where room_id = v_room.id and player_name_lower = v_name_lower
  ) then
    return jsonb_build_object('error', 'DUPLICATE_NAME');
  end if;

  -- Pick smallest free seat in 1..4
  select s into v_next_seat
  from generate_series(1, 4) as s
  where not exists (
    select 1 from public.players
    where room_id = v_room.id and seat_number = s
  )
  order by s
  limit 1;

  insert into public.players (
    room_id, player_name, player_name_lower, avatar_id,
    seat_number, is_host, total_points, connection_status, session_token_hash
  )
  values (
    v_room.id, trim(p_player_name), v_name_lower, p_avatar_id,
    v_next_seat, false, 0, 'online', p_session_token_hash
  )
  returning * into v_player;

  perform public.bump_room_version(v_room.id, 'player_joined');

  return jsonb_build_object(
    'room_id', v_room.id,
    'room_code', v_room.room_code,
    'player_id', v_player.id,
    'seat_number', v_player.seat_number
  );
end;
$$;

-- Start game or start next round atomically with pre-shuffled assignments from server
create or replace function public.start_round_atomic(
  p_room_id uuid,
  p_host_player_id uuid,
  p_assignments jsonb -- array of { player_id, character }
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.rooms%rowtype;
  v_player_count integer;
  v_active_round_count integer;
  v_new_round_number integer;
  v_round public.rounds%rowtype;
  v_item jsonb;
  v_distinct_chars integer;
  v_distinct_players integer;
begin
  select * into v_room
  from public.rooms
  where id = p_room_id
  for update;

  if not found then
    return jsonb_build_object('error', 'ROOM_NOT_FOUND');
  end if;

  if v_room.status = 'completed' then
    return jsonb_build_object('error', 'ROOM_ENDED');
  end if;

  if v_room.host_player_id <> p_host_player_id then
    return jsonb_build_object('error', 'NOT_HOST');
  end if;

  select count(*) into v_player_count
  from public.players
  where room_id = p_room_id;

  if v_player_count <> 4 then
    return jsonb_build_object('error', 'NEED_FOUR_PLAYERS');
  end if;

  -- Prevent simultaneous active rounds
  select count(*) into v_active_round_count
  from public.rounds
  where room_id = p_room_id
    and status in ('distribution', 'guessing');

  if v_active_round_count > 0 then
    return jsonb_build_object('error', 'ROUND_ALREADY_ACTIVE');
  end if;

  -- Mark previous revealed round as completed cleanly
  update public.rounds
  set status = 'completed'
  where room_id = p_room_id and status = 'revealed';

  -- Validate assignment payload has exactly 4 distinct players and 4 distinct characters
  if jsonb_array_length(p_assignments) <> 4 then
    return jsonb_build_object('error', 'INVALID_ASSIGNMENTS');
  end if;

  select count(distinct x->>'character'), count(distinct x->>'player_id')
  into v_distinct_chars, v_distinct_players
  from jsonb_array_elements(p_assignments) as x;

  if v_distinct_chars <> 4 or v_distinct_players <> 4 then
    return jsonb_build_object('error', 'INVALID_ASSIGNMENTS');
  end if;

  v_new_round_number := v_room.current_round + 1;

  insert into public.rounds (room_id, round_number, status)
  values (p_room_id, v_new_round_number, 'distribution')
  returning * into v_round;

  for v_item in select * from jsonb_array_elements(p_assignments)
  loop
    insert into public.round_assignments (round_id, player_id, character, is_revealed)
    values (
      v_round.id,
      (v_item->>'player_id')::uuid,
      upper(v_item->>'character'),
      false
    );
  end loop;

  update public.rooms
  set status = 'playing',
      current_round = v_new_round_number,
      state_version = state_version + 1,
      last_event = case when v_new_round_number = 1 then 'game_started' else 'next_round_started' end,
      updated_at = now()
  where id = p_room_id;

  return jsonb_build_object(
    'round_id', v_round.id,
    'round_number', v_round.round_number,
    'status', v_round.status
  );
end;
$$;

-- Reveal caller's own chit atomically; transitions to 'guessing' once all 4 reveal
create or replace function public.reveal_player_chit(
  p_room_id uuid,
  p_player_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.rooms%rowtype;
  v_round public.rounds%rowtype;
  v_assignment public.round_assignments%rowtype;
  v_revealed_count integer;
  v_sipahi_id uuid;
  v_event text := 'chit_revealed';
begin
  select * into v_room
  from public.rooms
  where id = p_room_id
  for update;

  if not found or v_room.status <> 'playing' then
    return jsonb_build_object('error', 'GAME_NOT_ACTIVE');
  end if;

  select * into v_round
  from public.rounds
  where room_id = p_room_id and round_number = v_room.current_round
  for update;

  if not found then
    return jsonb_build_object('error', 'ROUND_NOT_FOUND');
  end if;

  if v_round.status not in ('distribution', 'guessing') then
    return jsonb_build_object('error', 'CANNOT_REVEAL_NOW');
  end if;

  select * into v_assignment
  from public.round_assignments
  where round_id = v_round.id and player_id = p_player_id
  for update;

  if not found then
    return jsonb_build_object('error', 'ASSIGNMENT_NOT_FOUND');
  end if;

  if not v_assignment.is_revealed then
    update public.round_assignments
    set is_revealed = true,
        revealed_at = now()
    where id = v_assignment.id
    returning * into v_assignment;
  end if;

  select count(*) into v_revealed_count
  from public.round_assignments
  where round_id = v_round.id and is_revealed = true;

  if v_revealed_count = 4 and v_round.status = 'distribution' then
    select player_id into v_sipahi_id
    from public.round_assignments
    where round_id = v_round.id and character = 'SIPAHI';

    update public.rounds
    set status = 'guessing',
        sipahi_player_id = v_sipahi_id
    where id = v_round.id
    returning * into v_round;

    v_event := 'sipahi_revealed';
  end if;

  perform public.bump_room_version(p_room_id, v_event);

  return jsonb_build_object(
    'character', v_assignment.character,
    'is_revealed', true,
    'revealed_count', v_revealed_count,
    'round_status', v_round.status,
    'sipahi_player_id', v_round.sipahi_player_id
  );
end;
$$;

-- Submit Sipahi's guess atomically, compute official points, update cumulative totals
create or replace function public.submit_sipahi_guess(
  p_room_id uuid,
  p_caller_player_id uuid,
  p_guessed_player_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.rooms%rowtype;
  v_round public.rounds%rowtype;
  v_actual_chor_id uuid;
  v_is_correct boolean;
  v_assign record;
  v_pts integer;
begin
  select * into v_room
  from public.rooms
  where id = p_room_id
  for update;

  if not found or v_room.status <> 'playing' then
    return jsonb_build_object('error', 'GAME_NOT_ACTIVE');
  end if;

  select * into v_round
  from public.rounds
  where room_id = p_room_id and round_number = v_room.current_round
  for update;

  if not found then
    return jsonb_build_object('error', 'ROUND_NOT_FOUND');
  end if;

  if v_round.guess_submitted or v_round.status in ('revealed', 'completed') then
    return jsonb_build_object('error', 'GUESS_ALREADY_SUBMITTED');
  end if;

  if v_round.status <> 'guessing' then
    return jsonb_build_object('error', 'NOT_GUESSING_PHASE');
  end if;

  if v_round.sipahi_player_id <> p_caller_player_id then
    return jsonb_build_object('error', 'NOT_SIPAHI');
  end if;

  if p_guessed_player_id = p_caller_player_id then
    return jsonb_build_object('error', 'CANNOT_GUESS_SELF');
  end if;

  if not exists (
    select 1 from public.round_assignments
    where round_id = v_round.id and player_id = p_guessed_player_id
  ) then
    return jsonb_build_object('error', 'INVALID_TARGET_PLAYER');
  end if;

  select player_id into v_actual_chor_id
  from public.round_assignments
  where round_id = v_round.id and character = 'CHOR';

  v_is_correct := (p_guessed_player_id = v_actual_chor_id);

  -- Calculate & persist exact points atomically
  for v_assign in
    select id, player_id, character
    from public.round_assignments
    where round_id = v_round.id
    for update
  loop
    if v_assign.character = 'RAJA' then
      v_pts := 1000;
    elsif v_assign.character = 'RANI' then
      v_pts := 800;
    elsif v_assign.character = 'SIPAHI' then
      v_pts := case when v_is_correct then 600 else 0 end;
    else -- CHOR
      v_pts := case when v_is_correct then 0 else 600 end;
    end if;

    update public.round_assignments
    set points_awarded = v_pts
    where id = v_assign.id;

    update public.players
    set total_points = total_points + v_pts
    where id = v_assign.player_id;
  end loop;

  update public.rounds
  set status = 'revealed',
      guess_submitted = true,
      guessed_player_id = p_guessed_player_id,
      actual_chor_player_id = v_actual_chor_id,
      guess_correct = v_is_correct,
      completed_at = now()
  where id = v_round.id;

  perform public.bump_room_version(p_room_id, 'round_revealed');

  return jsonb_build_object(
    'guess_correct', v_is_correct,
    'guessed_player_id', p_guessed_player_id,
    'actual_chor_player_id', v_actual_chor_id,
    'round_number', v_round.round_number
  );
end;
$$;

-- End game atomically (host only)
create or replace function public.end_game_room(
  p_room_id uuid,
  p_host_player_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.rooms%rowtype;
begin
  select * into v_room
  from public.rooms
  where id = p_room_id
  for update;

  if not found then
    return jsonb_build_object('error', 'ROOM_NOT_FOUND');
  end if;

  if v_room.host_player_id <> p_host_player_id then
    return jsonb_build_object('error', 'NOT_HOST');
  end if;

  if v_room.status = 'completed' then
    return jsonb_build_object('status', 'completed', 'already_ended', true);
  end if;

  -- Close any active round without awarding extra points
  update public.rounds
  set status = 'completed',
      completed_at = coalesce(completed_at, now())
  where room_id = p_room_id
    and status in ('distribution', 'guessing', 'revealed');

  update public.rooms
  set status = 'completed',
      ended_at = now(),
      state_version = state_version + 1,
      last_event = 'game_ended',
      updated_at = now()
  where id = p_room_id;

  return jsonb_build_object('status', 'completed', 'already_ended', false);
end;
$$;

-- Play again in the same room with the same 4 players (host only)
create or replace function public.reset_game_for_play_again(
  p_room_id uuid,
  p_host_player_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.rooms%rowtype;
  v_count integer;
begin
  select * into v_room
  from public.rooms
  where id = p_room_id
  for update;

  if not found then
    return jsonb_build_object('error', 'ROOM_NOT_FOUND');
  end if;

  if v_room.host_player_id <> p_host_player_id then
    return jsonb_build_object('error', 'NOT_HOST');
  end if;

  select count(*) into v_count
  from public.players
  where room_id = p_room_id;

  if v_count <> 4 then
    return jsonb_build_object('error', 'NEED_FOUR_PLAYERS');
  end if;

  -- Clear previous rounds & assignments cleanly and reset scores to 0
  delete from public.rounds where room_id = p_room_id;

  update public.players
  set total_points = 0
  where room_id = p_room_id;

  update public.rooms
  set status = 'waiting',
      current_round = 0,
      ended_at = null,
      expires_at = now() + interval '24 hours',
      state_version = state_version + 1,
      last_event = 'game_reset',
      updated_at = now()
  where id = p_room_id;

  return jsonb_build_object('status', 'waiting', 'room_code', v_room.room_code);
end;
$$;

-- Restrict RPC execution strictly to service_role
revoke execute on function public.bump_room_version(uuid, text) from public, anon, authenticated;
revoke execute on function public.create_game_room(text, text, text, text) from public, anon, authenticated;
revoke execute on function public.join_game_room(text, text, text, text) from public, anon, authenticated;
revoke execute on function public.start_round_atomic(uuid, uuid, jsonb) from public, anon, authenticated;
revoke execute on function public.reveal_player_chit(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.submit_sipahi_guess(uuid, uuid, uuid) from public, anon, authenticated;
revoke execute on function public.end_game_room(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.reset_game_for_play_again(uuid, uuid) from public, anon, authenticated;


-- ============================================================================
-- 7. EXPLICIT SERVICE ROLE PERMISSIONS
-- ============================================================================

grant usage on schema public to service_role;

grant execute on function public.bump_room_version(uuid, text)
to service_role;

grant execute on function public.create_game_room(text, text, text, text)
to service_role;

grant execute on function public.join_game_room(text, text, text, text)
to service_role;

grant execute on function public.start_round_atomic(uuid, uuid, jsonb)
to service_role;

grant execute on function public.reveal_player_chit(uuid, uuid)
to service_role;

grant execute on function public.submit_sipahi_guess(uuid, uuid, uuid)
to service_role;

grant execute on function public.end_game_room(uuid, uuid)
to service_role;

grant execute on function public.reset_game_for_play_again(uuid, uuid)
to service_role;
