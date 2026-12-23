import { getLevelProgress } from "../lib/xp";
import { pageCopy } from "../data/siteContent";

export function LevelChip({ xp }: { xp: number }) {
  const { current } = getLevelProgress(xp);
  return <span className="levelchip label">L{current.level} · {current.name}</span>;
}

export function LevelBar({ xp }: { xp: number }) {
  const p = getLevelProgress(xp);
  return (
    <div className="levelbar">
      <div className="levelbar-top"><LevelChip xp={xp} /><span className="label">{xp} XP</span></div>
      <div className="bar" role="progressbar" aria-valuenow={p.percent} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${p.percent}%` }} /></div>
      <p className="muted small">{p.next ? pageCopy.profile.toNext(p.xpToNext, p.next.name) : pageCopy.profile.maxLevel}</p>
    </div>
  );
}
