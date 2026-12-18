-- NoteNode · 07 · Reset after a demo or rehearsal
-- ⚠ Run in the SQL Editor only. It touches ONLY the demo emails you list below, plus the demo stamps on seed answers.
-- Real students' posts, XP and accounts are left alone.

do $$
declare
  demo_emails text[] := array[
    'REPLACE-DEMO-STUDENT@bmsit.in'        -- accounts you created live or used for rehearsal
  ];
  delete_accounts boolean := false;        -- true = also delete those accounts (sign-ups can then be redone live)
  ids uuid[];
begin
  select coalesce(array_agg(id), '{}') into ids from auth.users where lower(email) = any (demo_emails);

  delete from public.answers   where author_id = any (ids);
  delete from public.questions where author_id = any (ids);
  delete from public.votes     where voter_id  = any (ids);
  delete from public.reports   where reporter_id = any (ids);
  delete from public.answer_reviews where reviewer_id = any (ids);
  delete from public.xp_events where user_id = any (ids);
  delete from public.user_badges where user_id = any (ids);
  update public.profiles set xp = 0 where id = any (ids);

  -- Remove demo-evaluator stamps and notes from the seed answers so the stamp can be shown live again
  delete from public.answer_reviews r using public.answers a
   where r.answer_id = a.id and a.is_seed and r.reviewer_id in (select id from public.profiles where is_demo);
  update public.answers set verified_by = null, verified_at = null, verified_is_demo = false, is_accepted = false
   where is_seed and (verified_is_demo or is_accepted);

  if delete_accounts then delete from auth.users where id = any (ids); end if;
end $$;

-- Uploaded images/clips/avatars are NOT removed by SQL. Delete them in Supabase > Storage if you want them gone.
