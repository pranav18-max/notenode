import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { curriculum, pageCopy } from "../data/siteContent";
import { fetchQuestions, weeklyLeaderboard } from "../lib/api";
import type { BoardRow, QuestionRow } from "../lib/types";
import { useAuth } from "../lib/auth";
import { Avatar } from "./Avatar";

export function ForYou() {
  const { profile } = useAuth();
  const sem = profile?.semester ?? null;
  const [open, setOpen] = useState<QuestionRow[] | null>(null);
  useEffect(() => {
    const s = curriculum.semesters.find((x) => x.number === sem);
    fetchQuestions({ courseIds: s?.courses.map((c) => c.id), onlyOpen: true, limit: 4 }).then(setOpen).catch(() => setOpen([]));
  }, [sem]);
  const semester = curriculum.semesters.find((x) => x.number === sem);
  return (
    <section className="card glass rail-card">
      <h3>{pageCopy.feed.forYouTitle}</h3>
      {semester && (
        <>
          <p className="muted small">{pageCopy.feed.forYouSub(semester.number)}</p>
          <ul className="rail-list">
            {semester.courses.filter((c) => c.modules.length).slice(0, 5).map((c) => (
              <li key={c.id}><Link to={`/feed?sem=${semester.number}&course=${c.id}`}>{c.name}</Link></li>
            ))}
          </ul>
        </>
      )}
      <p className="label rail-sub">{pageCopy.feed.openTitle}</p>
      {open === null ? <p className="muted small">{pageCopy.common.loading}</p>
        : open.length === 0 ? <p className="muted small">{pageCopy.feed.openEmpty}</p>
        : <ul className="rail-list">{open.map((q) => <li key={q.id}><Link to={`/q/${q.id}`}>{q.title}</Link></li>)}</ul>}
    </section>
  );
}

export function WeekBoard() {
  const [rows, setRows] = useState<BoardRow[] | null>(null);
  useEffect(() => { weeklyLeaderboard(5).then(setRows).catch(() => setRows([])); }, []);
  return (
    <section className="card glass rail-card">
      <h3>{pageCopy.feed.weekTitle}</h3>
      {rows === null ? <p className="muted small">{pageCopy.common.loading}</p>
        : rows.length === 0 ? <p className="muted small">{pageCopy.leaderboard.empty}</p>
        : <ol className="rail-board">{rows.map((r, i) => (
            <li key={r.id}><span className="label">{i + 1}</span><Avatar name={r.display_name} url={r.avatar_url} size={24} /><Link to={`/u/${r.id}`}>{r.display_name}</Link><span className="label">{r.xp}</span></li>
          ))}</ol>}
      <Link to="/leaderboard" className="small rail-more">{pageCopy.feed.viewBoard} →</Link>
    </section>
  );
}
