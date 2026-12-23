import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { pageCopy } from "../data/siteContent";
import { allTimeLeaderboard, weeklyLeaderboard } from "../lib/api";
import type { BoardRow } from "../lib/types";
import { Avatar } from "../components/Avatar";
import { LevelChip } from "../components/LevelBar";

const L = pageCopy.leaderboard;

export default function Leaderboard() {
  const [tab, setTab] = useState<"week" | "all">("week");
  const [rows, setRows] = useState<BoardRow[] | null>(null);
  useEffect(() => {
    setRows(null);
    (tab === "week" ? weeklyLeaderboard(20) : allTimeLeaderboard(20)).then(setRows).catch(() => setRows([]));
  }, [tab]);
  return (
    <div className="container page reading">
      <h1>{L.title}</h1>
      <div className="tabs" role="tablist">
        <button className={tab === "week" ? "on" : ""} onClick={() => setTab("week")}>{L.week}</button>
        <button className={tab === "all" ? "on" : ""} onClick={() => setTab("all")}>{L.all}</button>
      </div>
      {rows === null ? <p className="muted">{pageCopy.common.loading}</p>
        : rows.length === 0 ? <p className="muted">{L.empty}</p>
        : <ol className="board">{rows.map((r, i) => (
            <li key={r.id} className="card">
              <span className="rank label">{i + 1}</span>
              <Avatar name={r.display_name} url={r.avatar_url} size={36} />
              <Link to={`/u/${r.id}`} className="strong grow">{r.display_name}</Link>
              {tab === "all" && <LevelChip xp={r.xp} />}
              <span className="label">{r.xp} {L.xp}</span>
            </li>))}</ol>}
    </div>
  );
}
