-- NoteNode · 06 · Give people roles (admin, faculty, evaluator)
-- ⚠ Run this ONLY in the Supabase SQL Editor. Do NOT commit real emails to GitHub (the repo is public).
-- Replace the placeholder emails, then Run. Re-run any time you add someone.
-- Works before OR after the person has signed up.

insert into public.role_assignments (email, role, is_demo) values
  ('REPLACE-ADMIN-1@bmsit.in',   'admin',     false),
  ('REPLACE-ADMIN-2@bmsit.in',   'admin',     false),
  ('REPLACE-FACULTY@bmsit.in',   'faculty',   false),   -- real faculty / lab TA: issues the true "Professor Verified" stamp
  ('evaluator.demo@bmsit.in',    'evaluator', true)     -- shared demo evaluator: its stamp is labelled "Evaluator verified (demo)"
on conflict (email) do update set role = excluded.role, is_demo = excluded.is_demo;

-- Apply to accounts that already exist
update public.profiles p set role = ra.role, is_demo = ra.is_demo
from auth.users u join public.role_assignments ra on ra.email = lower(u.email)
where u.id = p.id;

-- Check:  select email, role, is_demo from public.role_assignments;
