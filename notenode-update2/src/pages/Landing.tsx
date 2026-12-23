import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { copy, levels, pageCopy } from "../data/siteContent";
import { fetchQuestions } from "../lib/api";
import { useAuth } from "../lib/auth";
import type { QuestionRow } from "../lib/types";
import { QuestionCard } from "../components/QuestionCard";

export default function Landing() {
  const { session } = useAuth();
  const [open, setOpen] = useState<QuestionRow[] | null>(null);
  useEffect(() => { fetchQuestions({ onlyOpen: true, limit: 3 }).then(setOpen).catch(() => setOpen([])); }, []);
  const h = copy.landing.headline;
  return (
    <div className="container page">
      <section className="hero">
        <span className="label hero-chip">{copy.landing.chip}</span>
        <h1>{h.before}<em>{h.emphasis}</em>{h.after}</h1>
        <p className="lead">{copy.landing.body}</p>
        <div className="row-gap">
          <Link to="/feed" className="btn btn-primary">{copy.landing.primaryCta} <span className="arrow">→</span></Link>
          {!session && <Link to="/login" className="btn">{copy.landing.secondaryCta}</Link>}
        </div>
      </section>

      <section className="section">
        <h2>{pageCopy.landing.stepsTitle}</h2>
        <div className="steps">
          {pageCopy.landing.steps.map((s, i) => (
            <div className="card" key={s.title}><span className="label">0{i + 1}</span><h3>{s.title}</h3><p className="muted">{s.body}</p></div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>{pageCopy.landing.openTitle}</h2>
        <div className="stack">
          {open === null ? <p className="muted">{pageCopy.common.loading}</p>
            : open.length === 0 ? <p className="muted">{pageCopy.landing.openEmpty}</p>
            : open.map((q) => <QuestionCard key={q.id} q={q} />)}
        </div>
      </section>

      <section className="section">
        <h2>{pageCopy.landing.levelsTitle}</h2>
        <div className="ladder">
          {levels.map((l) => (
            <div className="card" key={l.level}><span className="label">L{l.level} · {l.minXp} XP</span><div className="disp">{l.name}</div></div>
          ))}
        </div>
      </section>
    </div>
  );
}
