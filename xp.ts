import { levels, type Level } from "../data/siteContent";

export interface LevelProgress {
  current: Level;
  next: Level | null;
  /** 0 to 100, share of the way from current level to the next */
  percent: number;
  xpToNext: number;
}

/** Works out a user's level and progress bar from total XP. Display only: XP is awarded by the database. */
export function getLevelProgress(xp: number): LevelProgress {
  const safe = Math.max(0, Math.floor(xp));
  let current = levels[0];
  for (const l of levels) if (safe >= l.minXp) current = l;
  const next = levels.find((l) => l.minXp > current.minXp) ?? null;
  if (!next) return { current, next: null, percent: 100, xpToNext: 0 };
  const span = next.minXp - current.minXp;
  return { current, next, percent: Math.round(((safe - current.minXp) / span) * 100), xpToNext: next.minXp - safe };
}
