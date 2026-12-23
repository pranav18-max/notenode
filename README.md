# NoteNode

NoteNode: Syncing Campus Knowledge. A campus Q&A and study network for BMSIT&M students.

Stack: Vite + React + TypeScript, Supabase (database, login, file storage), Vercel (hosting). MIT licensed.

## Run locally .
```
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
```
Copy `.env.example` to `.env` and fill in your Supabase URL and public (anon/publishable) key. Never use the `service_role` key here.

## Pages
`/` landing · `/feed` questions with course tabs · `/q/:id` question and answers · `/ask` · `/materials` · `/leaderboard` · `/u/:id` profile · `/login` · `/onboarding` · `/evaluator-dashboard` (faculty and evaluators)

## Where things live
- `src/data/siteContent.ts`: all site text, XP rules, levels, badges and the course list. Edit wording here.
- `src/lib/`: Supabase connection, sign-in state, data functions.
- `src/pages/`, `src/components/`: screens and shared pieces. `src/styles/`: design tokens and styles (dark mode only).
- `supabase/`: the SQL that built the database. Already applied; see `supabase/README.md`.
