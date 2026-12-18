-- NoteNode · 01 · Tables, types, indexes, views
-- Run in Supabase: SQL Editor > New query > paste > Run. Safe to re-run.

do $$ begin create type public.user_role as enum ('student','faculty','evaluator','admin'); exception when duplicate_object then null; end $$;
do $$ begin create type public.attachment_kind as enum ('image','clip'); exception when duplicate_object then null; end $$;
do $$ begin create type public.review_kind as enum ('note','flag'); exception when duplicate_object then null; end $$;

-- Reference data (filled by 05_seed.sql)
create table if not exists public.levels  (level int primary key, name text not null, min_xp int not null unique);
create table if not exists public.badges  (id text primary key, name text not null, rule text not null);
create table if not exists public.courses (
  id text primary key, code text not null, name text not null, credits text not null default '',
  category text not null, semester int not null, elective_group text,
  is_preview boolean not null default false, sort_order int not null default 0);
create table if not exists public.modules (
  course_id text not null references public.courses(id) on delete cascade,
  number int not null, title text not null, primary key (course_id, number));

-- People. profiles = PUBLIC (name, branch, semester, role, XP). profile_private = USN etc., owner + admin only.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  bio text check (char_length(bio) <= 300),
  avatar_url text,
  branch text,
  semester int check (semester between 1 and 8),
  role public.user_role not null default 'student',
  xp int not null default 0 check (xp >= 0),
  is_demo boolean not null default false,
  onboarded boolean not null default false,
  created_at timestamptz not null default now());

create table if not exists public.profile_private (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  usn text unique check (usn is null or char_length(usn) <= 20),
  section text check (char_length(section) <= 20),
  year int check (year between 1 and 4),
  esc2_choice text check (esc2_choice in ('esc2-electronics','esc2-electrical')));

-- Who gets a special role on sign-up (filled by 06_roles.sql, never public)
create table if not exists public.role_assignments (
  email text primary key, role public.user_role not null, is_demo boolean not null default false);
-- Optional: non-@bmsit.in emails you allow for testing (empty by default)
create table if not exists public.extra_allowed_emails (email text primary key);

-- Q&A
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles(id) on delete set null,
  seed_author_label text,
  course_id text not null references public.courses(id),
  module_number int check (module_number between 1 and 5),
  title text not null check (char_length(title) between 10 and 300),
  body text check (char_length(body) <= 5000),
  is_seed boolean not null default false,
  created_at timestamptz not null default now());

create table if not exists public.answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  seed_author_label text,
  body text not null default '' check (char_length(body) <= 5000),
  is_seed boolean not null default false,
  is_accepted boolean not null default false,
  verified_by uuid references public.profiles(id) on delete set null,
  verified_at timestamptz,
  verified_is_demo boolean not null default false,
  created_at timestamptz not null default now());
create unique index if not exists one_accepted_per_question on public.answers(question_id) where is_accepted;

create table if not exists public.answer_attachments (
  id uuid primary key default gen_random_uuid(),
  answer_id uuid not null references public.answers(id) on delete cascade,
  kind public.attachment_kind not null,
  storage_bucket text, storage_path text,   -- files uploaded to Supabase Storage
  static_path text,                         -- files shipped with the site, e.g. /seed/circular-queue.svg
  check (storage_path is not null or static_path is not null));

create table if not exists public.votes (
  answer_id uuid not null references public.answers(id) on delete cascade,
  voter_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(), primary key (answer_id, voter_id));

create table if not exists public.answer_reviews (
  id uuid primary key default gen_random_uuid(),
  answer_id uuid not null references public.answers(id) on delete cascade,
  reviewer_id uuid references public.profiles(id) on delete set null,
  kind public.review_kind not null,
  text text not null check (char_length(text) between 1 and 1000),
  created_at timestamptz not null default now());

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_kind text not null check (target_kind in ('question','answer')),
  target_id uuid not null,
  reason text not null check (char_length(reason) between 3 and 500),
  resolved boolean not null default false,
  created_at timestamptz not null default now());

create table if not exists public.xp_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount int not null, reason text not null, ref_id uuid,
  created_at timestamptz not null default now());

create table if not exists public.user_badges (
  user_id uuid not null references public.profiles(id) on delete cascade,
  badge_id text not null references public.badges(id),
  earned_at timestamptz not null default now(), primary key (user_id, badge_id));

create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  title text not null, description text,
  course_id text references public.courses(id),
  kind text not null check (kind in ('syllabus','lab-sheet')),
  storage_path text not null,           -- path inside the public 'materials' bucket
  source text,                          -- e.g. where the PDF came from
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now());

create index if not exists q_course_created on public.questions(course_id, created_at desc);
create index if not exists a_question on public.answers(question_id);
create index if not exists a_author_created on public.answers(author_id, created_at);
create index if not exists xp_user_created on public.xp_events(user_id, created_at);
create index if not exists profiles_xp on public.profiles(xp desc);

-- foreign-key helper indexes (Supabase performance advice)
create index if not exists a_verified_by on public.answers(verified_by);
create index if not exists votes_voter on public.votes(voter_id);
create index if not exists att_answer on public.answer_attachments(answer_id);
create index if not exists reviews_answer on public.answer_reviews(answer_id);
create index if not exists reviews_reviewer on public.answer_reviews(reviewer_id);
create index if not exists reports_reporter on public.reports(reporter_id);
create index if not exists badges_badge on public.user_badges(badge_id);
create index if not exists materials_course on public.materials(course_id);
create index if not exists materials_uploader on public.materials(uploaded_by);
create index if not exists questions_author on public.questions(author_id);

-- Read models for the app
create or replace view public.question_feed with (security_invoker = true) as
select q.id, q.title, q.body, q.course_id, q.module_number, q.created_at, q.is_seed,
       q.author_id, coalesce(p.display_name, q.seed_author_label, 'Former member') as author_name,
       p.avatar_url as author_avatar,
       (select count(*) from public.answers a where a.question_id = q.id) as answer_count,
       exists (select 1 from public.answers a where a.question_id = q.id and a.verified_by is not null) as has_verified,
       exists (select 1 from public.answers a where a.question_id = q.id and a.is_accepted) as has_accepted
from public.questions q left join public.profiles p on p.id = q.author_id;

create or replace view public.answer_feed with (security_invoker = true) as
select a.id, a.question_id, a.body, a.created_at, a.is_seed, a.is_accepted,
       (a.verified_by is not null) as is_verified, a.verified_at, a.verified_is_demo,
       a.author_id, coalesce(p.display_name, a.seed_author_label, 'Former member') as author_name,
       p.avatar_url as author_avatar,
       (select count(*) from public.votes v where v.answer_id = a.id) as upvotes,
       coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'kind', t.kind, 'bucket', t.storage_bucket,
                'path', t.storage_path, 'static_path', t.static_path) order by t.id)
                 from public.answer_attachments t where t.answer_id = a.id), '[]'::jsonb) as attachments
from public.answers a left join public.profiles p on p.id = a.author_id;
