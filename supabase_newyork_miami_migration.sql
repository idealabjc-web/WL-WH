-- ─────────────────────────────────────────────────────────────
-- WL-WH / SPEAKER CHAPTERS: NEW YORK & MIAMI SERIES MIGRATION
-- Run this standalone SQL in Supabase's SQL Editor (New Query).
-- Completely isolated from Dubai, Paris, Canada, and Japan tables.
-- ─────────────────────────────────────────────────────────────

-- =============================================================
-- 1. NEW YORK SERIES TABLES (newyork_speakers, newyork_sessions, newyork_attendance)
-- =============================================================
create table if not exists newyork_speakers (
  id text primary key,
  name text not null,
  email text,
  phone text,
  country text,
  diet text default 'No preference',
  allergy text,
  tour text default 'yes',
  concerns text,
  qr_url text,
  id_card_url text,
  photo_url text,
  abstract_status text,
  abstract_url text,
  whose_speaker text,
  team text,
  portal_token text,
  speaker_tag text,
  role text,
  password_hash text,
  id_card_position jsonb,
  accompanying_persons jsonb,
  event_slug text not null default 'newyork',
  created_at timestamptz default now()
);

create index if not exists idx_newyork_speakers_email on newyork_speakers(email);
create index if not exists idx_newyork_speakers_event on newyork_speakers(event_slug);

create table if not exists newyork_sessions (
  id uuid primary key default gen_random_uuid(),
  speaker_id text references newyork_speakers(id) on delete cascade,
  session_title text,
  day text,
  time_slot text,
  conference_room text,
  room text
);

create index if not exists idx_newyork_sessions_speaker_id on newyork_sessions(speaker_id);

create table if not exists newyork_attendance (
  id uuid primary key default gen_random_uuid(),
  speaker_id text references newyork_speakers(id) on delete cascade,
  checked_in boolean default false,
  checked_in_at timestamptz,
  checked_out boolean default false,
  checked_out_at timestamptz,
  checkout_notes text
);

create index if not exists idx_newyork_attendance_speaker_id on newyork_attendance(speaker_id);

-- =============================================================
-- 2. MIAMI SERIES TABLES (miami_speakers, miami_sessions, miami_attendance)
-- =============================================================
create table if not exists miami_speakers (
  id text primary key,
  name text not null,
  email text,
  phone text,
  country text,
  diet text default 'No preference',
  allergy text,
  tour text default 'yes',
  concerns text,
  qr_url text,
  id_card_url text,
  photo_url text,
  abstract_status text,
  abstract_url text,
  whose_speaker text,
  team text,
  portal_token text,
  speaker_tag text,
  role text,
  password_hash text,
  id_card_position jsonb,
  accompanying_persons jsonb,
  event_slug text not null default 'miami',
  created_at timestamptz default now()
);

create index if not exists idx_miami_speakers_email on miami_speakers(email);
create index if not exists idx_miami_speakers_event on miami_speakers(event_slug);

create table if not exists miami_sessions (
  id uuid primary key default gen_random_uuid(),
  speaker_id text references miami_speakers(id) on delete cascade,
  session_title text,
  day text,
  time_slot text,
  conference_room text,
  room text
);

create index if not exists idx_miami_sessions_speaker_id on miami_sessions(speaker_id);

create table if not exists miami_attendance (
  id uuid primary key default gen_random_uuid(),
  speaker_id text references miami_speakers(id) on delete cascade,
  checked_in boolean default false,
  checked_in_at timestamptz,
  checked_out boolean default false,
  checked_out_at timestamptz,
  checkout_notes text
);

create index if not exists idx_miami_attendance_speaker_id on miami_attendance(speaker_id);

-- =============================================================
-- 3. ROW LEVEL SECURITY (RLS) POLICIES FOR NEW YORK & MIAMI
-- =============================================================
alter table newyork_speakers enable row level security;
alter table newyork_sessions enable row level security;
alter table newyork_attendance enable row level security;

alter table miami_speakers enable row level security;
alter table miami_sessions enable row level security;
alter table miami_attendance enable row level security;

do $$ begin
  create policy "public read newyork_speakers" on newyork_speakers for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public insert newyork_speakers" on newyork_speakers for insert with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public update newyork_speakers" on newyork_speakers for update using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public delete newyork_speakers" on newyork_speakers for delete using (true);
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "public read newyork_sessions" on newyork_sessions for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public insert newyork_sessions" on newyork_sessions for insert with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public update newyork_sessions" on newyork_sessions for update using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public delete newyork_sessions" on newyork_sessions for delete using (true);
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "public read newyork_attendance" on newyork_attendance for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public insert newyork_attendance" on newyork_attendance for insert with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public update newyork_attendance" on newyork_attendance for update using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public delete newyork_attendance" on newyork_attendance for delete using (true);
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "public read miami_speakers" on miami_speakers for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public insert miami_speakers" on miami_speakers for insert with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public update miami_speakers" on miami_speakers for update using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public delete miami_speakers" on miami_speakers for delete using (true);
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "public read miami_sessions" on miami_sessions for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public insert miami_sessions" on miami_sessions for insert with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public update miami_sessions" on miami_sessions for update using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public delete miami_sessions" on miami_sessions for delete using (true);
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "public read miami_attendance" on miami_attendance for select using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public insert miami_attendance" on miami_attendance for insert with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public update miami_attendance" on miami_attendance for update using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "public delete miami_attendance" on miami_attendance for delete using (true);
exception when duplicate_object then null; end $$;

-- =============================================================
-- 4. SHARED TABLE SAFEGUARDS FOR MULTI-EVENT ISOLATION
-- =============================================================
alter table if exists accommodations add column if not exists event text default 'dubai';
alter table if exists accommodations drop constraint if exists accommodations_speaker_id_fkey;
create index if not exists idx_accommodations_event on accommodations(event);

alter table if exists feedback add column if not exists event_slug text not null default 'dubai';
alter table if exists announcements add column if not exists event_slug text not null default 'dubai';
alter table if exists audit_logs add column if not exists event_slug text default 'dubai';
