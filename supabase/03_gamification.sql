-- NoteNode · 03 · Game rules, XP, badges, and the safe functions the app calls
-- XP and badges can ONLY change through these functions, so the leaderboard can't be cheated from the browser.

create table if not exists public.game_rules (key text primary key, value int not null);
alter table public.game_rules enable row level security;
drop policy if exists "public read" on public.game_rules;
create policy "public read" on public.game_rules for select to anon, authenticated using (true);
revoke insert, update, delete, truncate on public.game_rules from anon, authenticated;

-- Keep these in step with src/data/siteContent.ts. DEFAULT = my starting value, change freely.
insert into public.game_rules (key, value) values
  ('ask_xp', 0), ('answer_xp', 15), ('upvote_xp', 5), ('verified_xp', 50),
  ('daily_answer_xp_cap', 150),   -- max XP per IST day from posting answers
  ('min_answer_chars', 40),       -- DEFAULT: shorter answers need an image or clip
  ('daily_question_cap', 10),     -- DEFAULT: spam guard
  ('night_owl_start_hour', 23), ('night_owl_end_hour', 4), ('first_responder_minutes', 15),
  ('verified_mentor_stamps', 3)
on conflict (key) do update set value = excluded.value;

create or replace function public.rule(p_key text) returns int language sql stable set search_path = public as
$$ select value from public.game_rules where key = p_key $$;

create or replace function public.level_for_xp(p_xp int) returns int language sql stable set search_path = public as
$$ select coalesce(max(level), 1) from public.levels where min_xp <= p_xp $$;

-- ───── internal helpers (not callable from the browser) ─────
create or replace function public.award_xp(p_user uuid, p_amount int, p_reason text, p_ref uuid default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_user is null or p_amount <= 0 then return; end if;
  insert into public.xp_events (user_id, amount, reason, ref_id) values (p_user, p_amount, p_reason, p_ref);
  update public.profiles set xp = xp + p_amount where id = p_user;
end $$;

create or replace function public.award_badge(p_user uuid, p_badge text)
returns void language sql security definer set search_path = public as
$$ insert into public.user_badges (user_id, badge_id) values (p_user, p_badge) on conflict do nothing $$;

create or replace function public.check_badges(p_user uuid)
returns void language plpgsql security definer set search_path = public as $$
declare today date := (now() at time zone 'Asia/Kolkata')::date; days int;
begin
  if p_user is null then return; end if;
  -- 7-Day Study Streak: contributed (asked or answered) on each of the last 7 IST days
  select count(distinct d) into days from (
    select (created_at at time zone 'Asia/Kolkata')::date d from public.answers where author_id = p_user
    union all
    select (created_at at time zone 'Asia/Kolkata')::date from public.questions where author_id = p_user) x
  where d between today - 6 and today;
  if days = 7 then perform public.award_badge(p_user, 'streak-7'); end if;
  -- Verified Mentor: 3 stamps from real faculty/evaluators (demo-account stamps don't count)
  if (select count(*) from public.answers where author_id = p_user and verified_by is not null and not verified_is_demo)
       >= public.rule('verified_mentor_stamps') then
    perform public.award_badge(p_user, 'verified-mentor');
  end if;
end $$;

revoke all on function public.award_xp(uuid, int, text, uuid) from public, anon, authenticated;
revoke all on function public.award_badge(uuid, text) from public, anon, authenticated;
revoke all on function public.check_badges(uuid) from public, anon, authenticated;

-- ───── functions the app calls (signed-in users only) ─────
create or replace function public.complete_onboarding(p_branch text, p_section text, p_semester int, p_year int,
                                                      p_usn text default null, p_esc2 text default null)
returns void language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v_usn text := nullif(upper(trim(coalesce(p_usn, ''))), '');
begin
  if uid is null then raise exception 'Sign in first.'; end if;
  if p_branch not in ('aiml','cse','ise','ece') then raise exception 'Unknown branch.'; end if;
  if p_semester not between 1 and 8 or p_year not between 1 and 4 then raise exception 'Check your semester and year.'; end if;
  insert into public.profile_private (user_id, usn, section, year, esc2_choice)
  values (uid, v_usn, nullif(trim(coalesce(p_section, '')), ''), p_year, p_esc2)
  on conflict (user_id) do update set usn = excluded.usn, section = excluded.section, year = excluded.year, esc2_choice = excluded.esc2_choice;
  update public.profiles set branch = p_branch, semester = p_semester, onboarded = true where id = uid;
exception when unique_violation then raise exception 'That USN is already registered.';
end $$;

create or replace function public.post_question(p_course_id text, p_module int, p_title text, p_body text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); qid uuid; today_count int;
begin
  if uid is null then raise exception 'Sign in with your @bmsit.in email to post.'; end if;
  if not exists (select 1 from public.courses where id = p_course_id) then raise exception 'Unknown course.'; end if;
  select count(*) into today_count from public.questions
   where author_id = uid and (created_at at time zone 'Asia/Kolkata')::date = (now() at time zone 'Asia/Kolkata')::date;
  if today_count >= public.rule('daily_question_cap') then raise exception 'Daily question limit reached. Try again tomorrow.'; end if;
  insert into public.questions (author_id, course_id, module_number, title, body)
  values (uid, p_course_id, p_module, trim(p_title), nullif(trim(coalesce(p_body, '')), '')) returning id into qid;
  perform public.award_xp(uid, public.rule('ask_xp'), 'ask', qid);   -- 0 by design
  perform public.check_badges(uid);
  return qid;
end $$;

-- p_attachments example: [{"kind":"image","bucket":"answer-images","path":"<your-user-id>/diagram.png"}]
create or replace function public.post_answer(p_question_id uuid, p_body text, p_attachments jsonb default '[]'::jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); q public.questions%rowtype; n_att int; aid uuid; att jsonb;
        is_first_answer boolean; first_by_user boolean; used int; give int; ist_hour int;
begin
  if uid is null then raise exception 'Sign in with your @bmsit.in email to post.'; end if;
  select * into q from public.questions where id = p_question_id;
  if not found then raise exception 'Question not found.'; end if;
  p_body := trim(coalesce(p_body, ''));
  n_att := coalesce(jsonb_array_length(p_attachments), 0);
  if n_att > 3 then raise exception 'Maximum 3 attachments per answer.'; end if;
  if char_length(p_body) < public.rule('min_answer_chars') and n_att = 0 then
    raise exception 'Answers need at least % characters or an image.', public.rule('min_answer_chars');
  end if;
  for att in select * from jsonb_array_elements(coalesce(p_attachments, '[]'::jsonb)) loop
    if att->>'kind' not in ('image','clip')
       or (att->>'kind' = 'image' and att->>'bucket' <> 'answer-images')
       or (att->>'kind' = 'clip' and att->>'bucket' <> 'answer-clips')
       or left(coalesce(att->>'path', ''), 37) <> uid::text || '/' then
      raise exception 'Invalid attachment.';
    end if;
  end loop;

  -- the asker answering their own question doesn't count as "first"
  is_first_answer := not exists (select 1 from public.answers where question_id = q.id and author_id is distinct from q.author_id);
  first_by_user  := not exists (select 1 from public.answers where question_id = q.id and author_id = uid);

  insert into public.answers (question_id, author_id, body) values (q.id, uid, p_body) returning id into aid;
  for att in select * from jsonb_array_elements(coalesce(p_attachments, '[]'::jsonb)) loop
    insert into public.answer_attachments (answer_id, kind, storage_bucket, storage_path)
    values (aid, (att->>'kind')::public.attachment_kind, att->>'bucket', att->>'path');
  end loop;

  -- XP: only for your first answer on someone else's question, up to the daily cap
  if q.author_id is distinct from uid and first_by_user then
    select coalesce(sum(amount), 0) into used from public.xp_events
     where user_id = uid and reason = 'answer'
       and (created_at at time zone 'Asia/Kolkata')::date = (now() at time zone 'Asia/Kolkata')::date;
    give := least(public.rule('answer_xp'), greatest(0, public.rule('daily_answer_xp_cap') - used));
    perform public.award_xp(uid, give, 'answer', aid);
  end if;

  ist_hour := extract(hour from now() at time zone 'Asia/Kolkata');
  if ist_hour >= public.rule('night_owl_start_hour') or ist_hour < public.rule('night_owl_end_hour') then
    perform public.award_badge(uid, 'night-owl');
  end if;
  if is_first_answer and q.author_id is distinct from uid
     and now() - q.created_at <= make_interval(mins => public.rule('first_responder_minutes')) then
    perform public.award_badge(uid, 'first-responder');
  end if;
  perform public.check_badges(uid);
  return aid;
end $$;

create or replace function public.upvote_answer(p_answer_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); a_author uuid; inserted int;
begin
  if uid is null then raise exception 'Sign in to upvote.'; end if;
  select author_id into a_author from public.answers where id = p_answer_id;
  if not found then raise exception 'Answer not found.'; end if;
  if a_author = uid then raise exception 'You can''t upvote your own answer.'; end if;
  insert into public.votes (answer_id, voter_id) values (p_answer_id, uid) on conflict do nothing;
  get diagnostics inserted = row_count;
  if inserted = 1 then perform public.award_xp(a_author, public.rule('upvote_xp'), 'upvote', p_answer_id); end if;
  return inserted = 1;
end $$;

-- The asker marks one answer "Helpful / Accepted"
create or replace function public.accept_answer(p_answer_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); qid uuid; q_author uuid;
begin
  select a.question_id, q.author_id into qid, q_author from public.answers a join public.questions q on q.id = a.question_id where a.id = p_answer_id;
  if qid is null then raise exception 'Answer not found.'; end if;
  if q_author is distinct from uid then raise exception 'Only the person who asked can accept an answer.'; end if;
  update public.answers set is_accepted = false where question_id = qid and is_accepted;
  update public.answers set is_accepted = true where id = p_answer_id;
end $$;

-- The gold stamp: faculty/TAs and evaluators only
create or replace function public.verify_answer(p_answer_id uuid, p_note text default null)
returns void language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); me public.profiles%rowtype; a public.answers%rowtype;
begin
  select * into me from public.profiles where id = uid;
  if not found or me.role not in ('faculty','evaluator') then raise exception 'Only faculty and evaluators can verify answers.'; end if;
  select * into a from public.answers where id = p_answer_id for update;
  if not found then raise exception 'Answer not found.'; end if;
  if a.verified_by is not null then raise exception 'Already verified.'; end if;
  if a.author_id = uid then raise exception 'You can''t verify your own answer.'; end if;
  update public.answers set verified_by = uid, verified_at = now(), verified_is_demo = me.is_demo where id = a.id;
  perform public.award_xp(a.author_id, public.rule('verified_xp'), 'verified', a.id);
  if nullif(trim(coalesce(p_note, '')), '') is not null then
    insert into public.answer_reviews (answer_id, reviewer_id, kind, text) values (a.id, uid, 'note', trim(p_note));
  end if;
  perform public.check_badges(a.author_id);
end $$;

-- Faculty notes (public) and flags (staff only)
create or replace function public.add_review(p_answer_id uuid, p_kind public.review_kind, p_text text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_kind = 'note' and not public.is_reviewer() then raise exception 'Only faculty and evaluators can add notes.'; end if;
  if p_kind = 'flag' and not public.is_staff() then raise exception 'Only staff can flag answers.'; end if;
  if not exists (select 1 from public.answers where id = p_answer_id) then raise exception 'Answer not found.'; end if;
  insert into public.answer_reviews (answer_id, reviewer_id, kind, text) values (p_answer_id, auth.uid(), p_kind, trim(p_text));
end $$;

-- Public weekly leaderboard (last 7 days of XP, students only)
create or replace function public.weekly_leaderboard(p_limit int default 20)
returns table (user_id uuid, display_name text, avatar_url text, weekly_xp bigint)
language sql stable security definer set search_path = public as $$
  select p.id, p.display_name, p.avatar_url, sum(e.amount)::bigint
  from public.xp_events e join public.profiles p on p.id = e.user_id
  where e.created_at >= now() - interval '7 days' and p.role = 'student'
  group by p.id, p.display_name, p.avatar_url order by 4 desc limit least(greatest(p_limit, 1), 100) $$;

-- Who may call what
revoke all on function public.complete_onboarding(text, text, int, int, text, text) from public, anon;
revoke all on function public.post_question(text, int, text, text) from public, anon;
revoke all on function public.post_answer(uuid, text, jsonb) from public, anon;
revoke all on function public.upvote_answer(uuid) from public, anon;
revoke all on function public.accept_answer(uuid) from public, anon;
revoke all on function public.verify_answer(uuid, text) from public, anon;
revoke all on function public.add_review(uuid, public.review_kind, text) from public, anon;
grant execute on function public.complete_onboarding(text, text, int, int, text, text) to authenticated;
grant execute on function public.post_question(text, int, text, text) to authenticated;
grant execute on function public.post_answer(uuid, text, jsonb) to authenticated;
grant execute on function public.upvote_answer(uuid) to authenticated;
grant execute on function public.accept_answer(uuid) to authenticated;
grant execute on function public.verify_answer(uuid, text) to authenticated;
grant execute on function public.add_review(uuid, public.review_kind, text) to authenticated;
grant execute on function public.weekly_leaderboard(int) to anon, authenticated;
grant execute on function public.rule(text), public.level_for_xp(int) to anon, authenticated;
