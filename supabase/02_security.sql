-- NoteNode · 02 · Sign-up rules, roles, Row Level Security
-- Safe to re-run: it removes and recreates all policies in the public schema.

-- Helper checks (security definer so policies can read roles safely)
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') $$;
create or replace function public.is_reviewer() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.profiles where id = auth.uid() and role in ('faculty','evaluator')) $$;
create or replace function public.is_staff() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.profiles where id = auth.uid() and role in ('faculty','evaluator','admin')) $$;

-- 1) Only @bmsit.in emails can create (or change to) an account. Enforced in the database, not just the button.
create or replace function public.enforce_campus_email() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email is null
     or not (lower(new.email) ~ '^[^@[:space:]]+@bmsit\.in$'
             or exists (select 1 from public.extra_allowed_emails e where e.email = lower(new.email))) then
    raise exception 'Only @bmsit.in campus emails can sign up.';
  end if;
  return new;
end $$;
drop trigger if exists enforce_campus_email on auth.users;
create trigger enforce_campus_email before insert or update of email on auth.users
  for each row execute function public.enforce_campus_email();

-- 2) Every new account gets a profile. Roles come ONLY from role_assignments, never from the browser.
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare ra public.role_assignments%rowtype; nm text;
begin
  select * into ra from public.role_assignments where email = lower(new.email);
  nm := coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), nullif(trim(new.raw_user_meta_data->>'name'), ''),
                 initcap(replace(split_part(new.email, '@', 1), '.', ' ')));
  insert into public.profiles (id, display_name, role, is_demo)
  values (new.id, left(nm, 80), coalesce(ra.role, 'student'), coalesce(ra.is_demo, false))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

revoke all on function public.enforce_campus_email() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- 3) Row Level Security
do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public' loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop; end $$;

alter table public.levels enable row level security;
alter table public.badges enable row level security;
alter table public.courses enable row level security;
alter table public.modules enable row level security;
alter table public.profiles enable row level security;
alter table public.profile_private enable row level security;
alter table public.role_assignments enable row level security;
alter table public.extra_allowed_emails enable row level security;
alter table public.questions enable row level security;
alter table public.answers enable row level security;
alter table public.answer_attachments enable row level security;
alter table public.votes enable row level security;
alter table public.answer_reviews enable row level security;
alter table public.reports enable row level security;
alter table public.xp_events enable row level security;
alter table public.user_badges enable row level security;
alter table public.materials enable row level security;

-- Public read (the demo is open to browse without logging in)
create policy "public read" on public.levels for select to anon, authenticated using (true);
create policy "public read" on public.badges for select to anon, authenticated using (true);
create policy "public read" on public.courses for select to anon, authenticated using (true);
create policy "public read" on public.modules for select to anon, authenticated using (true);
create policy "public read" on public.profiles for select to anon, authenticated using (true);
create policy "public read" on public.questions for select to anon, authenticated using (true);
create policy "public read" on public.answers for select to anon, authenticated using (true);
create policy "public read" on public.answer_attachments for select to anon, authenticated using (true);
create policy "public read" on public.votes for select to anon, authenticated using (true);
create policy "public read" on public.user_badges for select to anon, authenticated using (true);
create policy "public read" on public.materials for select to anon, authenticated using (true);
-- Feedback notes are public; flags are staff-only
create policy "notes public, flags staff" on public.answer_reviews for select to anon, authenticated using (kind = 'note' or (select public.is_staff()));

-- Private data
create policy "own or admin" on public.profile_private for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "own xp or admin" on public.xp_events for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));

-- Writes the browser may do directly
create policy "edit own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "file a report" on public.reports for insert to authenticated with check (reporter_id = (select auth.uid()));
create policy "admin reads reports" on public.reports for select to authenticated using ((select public.is_admin()));
create policy "admin resolves reports" on public.reports for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin removes questions" on public.questions for delete to authenticated using ((select public.is_admin()));
create policy "admin removes answers" on public.answers for delete to authenticated using ((select public.is_admin()));
create policy "admin adds materials" on public.materials for insert to authenticated with check ((select public.is_admin()));
create policy "admin edits materials" on public.materials for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin deletes materials" on public.materials for delete to authenticated using ((select public.is_admin()));
-- role_assignments and extra_allowed_emails: RLS on, no policies = nobody can read them from the browser.

-- 4) Table privileges (second lock on top of RLS)
revoke insert, update, delete, truncate on public.levels, public.badges, public.courses, public.modules,
  public.questions, public.answers, public.answer_attachments, public.votes, public.xp_events,
  public.user_badges, public.answer_reviews, public.profile_private from anon, authenticated;
grant delete on public.questions, public.answers to authenticated;   -- admin-only via the policies above
revoke all on public.role_assignments, public.extra_allowed_emails from anon, authenticated;
revoke all on public.reports from anon;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to anon, authenticated;
-- Members can change ONLY these columns of their own profile. Role, XP and demo flag are locked.
grant update (display_name, bio, avatar_url) on public.profiles to authenticated;
