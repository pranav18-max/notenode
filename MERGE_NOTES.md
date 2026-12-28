# NoteNode Merged Update (`src/` + `public/` + `index.html`) — Fixed Build

Fixes included in this update:
1. **`src/pages/home/NoteNodeHome.tsx` (`TS18047` fix):** Bound narrowed non-null `heroEl: HTMLElement` and `rolesEl: HTMLElement` right before `function tick()` so `tsc --noEmit && vite build` passes cleanly on Vercel.
2. **`src/styles/shell.css`:** Added `width: auto;` to `.shell .footer` (fixes footer overflowing off the right edge past the sidebar at 1280px) and kept `html, body { overflow-x: clip; }` (fixes `position: sticky` on the `#about` 3D chrome wordmark).
3. **`src/styles/components.css`:** Added `overflow-wrap: anywhere;` to `.qtitle` and `.rail-list a` so long unbroken question titles wrap cleanly inside cards.

Previously merged:
- All files from `notenode-update.zip` (Evaluator workspace, `/staff`, `/evaluator-dashboard`, `/quizzes`, updated `Materials`, `Login`, `Settings`, `Layout`).
- Redesigned CNSL404-style homepage on `/` and `/preview` (3D extruded chrome `NOTENODE` wordmark, WebGL bead wave hero, local `/media/*.woff2` fonts, zero Kinetic FX toggle bar, direct `Staff ↗` link to `/staff`, wired to `useAuth()`, `homePathFor(profile)`, `brand.contactEmail`, `brand.repoUrl`).

How to apply:
Copy `src/`, `public/`, and `index.html` into your repo root (keeping your existing `package.json`, `tsconfig.json`, `vite.config.ts`, `vercel.json`, and `.env` untouched), commit, and redeploy on Vercel.
