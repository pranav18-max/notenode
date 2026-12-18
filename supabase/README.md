# Database (Supabase)

These SQL files are the record of how the NoteNode database was built. They have **already been applied** to the live Supabase project, so do not run them again.

| File | Purpose |
|---|---|
| 01_schema.sql | Tables, types, indexes, views |
| 02_security.sql | `@bmsit.in` sign-up rule, roles, Row Level Security |
| 03_gamification.sql | XP, levels, badges and the functions the app calls |
| 04_storage.sql | File buckets and limits |
| 05_seed.sql | Levels, badges, courses, modules, starter questions |
| 06_roles.sql | Template for giving roles. **Never commit real emails here** |
| 07_demo_reset.sql | Template to reset the demo. **Never commit real emails here** |
