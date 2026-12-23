import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { copy, curriculum, pageCopy } from "../data/siteContent";
import { fetchQuestions } from "../lib/api";
import { useAuth } from "../lib/auth";
import type { QuestionRow } from "../lib/types";
import { QuestionCard } from "../components/QuestionCard";
import { ForYou, WeekBoard } from "../components/Rail";

export default function Feed() {
  const [params, setParams] = useSearchParams();
  const { profile } = useAuth();
  const q = params.get("q") ?? "";
  const sem = Number(params.get("sem")) || 0;
  const courseId = params.get("course") ?? "";
  const [items, setItems] = useState<QuestionRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [tick, setTick] = useState(0);

  const semester = curriculum.semesters.find((s) => s.number === sem);
  const courseIds = useMemo(() => (courseId ? [courseId] : semester ? semester.courses.map((c) => c.id) : undefined), [courseId, semester]);

  useEffect(() => {
    let live = true;
    setItems(null); setFailed(false);
    fetchQuestions({ courseIds, q }).then((r) => live && setItems(r)).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [courseIds, q, tick]);

  const set = (key: string, value: string) => {
    const n = new URLSearchParams(params);
    if (value) n.set(key, value); else n.delete(key);
    if (key === "sem") n.delete("course");
    setParams(n);
  };

  return (
    <div className="container page">
      <h1 className="feed-title">{copy.feed.greeting(profile?.display_name.split(" ")[0])}</h1>

      <div className="tabs" role="tablist" aria-label="Semester">
        <button className={!sem ? "on" : ""} onClick={() => set("sem", "")}>{pageCopy.feed.allSemesters}</button>
        {curriculum.semesters.map((s) => <button key={s.number} className={sem === s.number ? "on" : ""} onClick={() => set("sem", String(s.number))}>{s.label}</button>)}
      </div>
      {semester && (
        <div className="tabs sub" role="tablist" aria-label="Course">
          <button className={!courseId ? "on" : ""} onClick={() => set("course", "")}>{copy.feed.allTab}</button>
          {semester.courses.map((c) => <button key={c.id} className={courseId === c.id ? "on" : ""} onClick={() => set("course", c.id)}>{c.name}</button>)}
        </div>
      )}
      {semester?.note && <p className="muted small">{semester.note}</p>}

      <div className="layout-2">
        <section className="stack" aria-live="polite">
          {failed ? <p className="error">{copy.feed.loadError} <button className="linkbtn" onClick={() => setTick(tick + 1)}>{pageCopy.common.retry}</button></p>
            : items === null ? <p className="muted">{pageCopy.common.loading}</p>
            : items.length === 0 ? <p className="muted">{q ? copy.feed.emptySearch : copy.feed.emptyCourse}</p>
            : items.map((x) => <QuestionCard key={x.id} q={x} />)}
        </section>
        <aside className="rail"><ForYou /><WeekBoard /></aside>
      </div>
    </div>
  );
}
