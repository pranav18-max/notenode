import { useEffect, useRef, useState } from "react";
import { copy, curriculum, heroKeywords, pageCopy } from "../data/siteContent";
import { fetchQuestions } from "../lib/api";
import { courseById } from "../lib/format";
import type { QuestionRow } from "../lib/types";
import { AmbientWaveBg } from "../components/AmbientWaveBg";
import { ExplodedCard } from "../components/ExplodedCard";
import { FxToggle } from "../components/FxToggle";
import { GoldStamp } from "../components/GoldStamp";
import { Keycap } from "../components/Keycap";
import { LiquidGlassSearch, type SearchResult } from "../components/LiquidGlassSearch";
import { LiquidTabDock } from "../components/LiquidTabDock";
import { MagneticButton } from "../components/MagneticButton";
import { SpotlightCard, SpotlightRow, SpotlightTab } from "../components/SpotlightCard";
import { SplitFlapWord } from "../components/SplitFlapWord";

const L = pageCopy.lab;

export default function KineticLab() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [dock, setDock] = useState(String(curriculum.semesters[0].number));
  const [tab, setTab] = useState(0);
  const [row, setRow] = useState(0);
  const [sample, setSample] = useState<QuestionRow | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { fetchQuestions({ limit: 1 }).then((r) => setSample(r[0] ?? null)).catch(() => setSample(null)); }, []);
  useEffect(() => {
    if (!q.trim()) { setResults([]); return; }
    const t = window.setTimeout(() => {
      fetchQuestions({ q, limit: 5 })
        .then((r) => setResults(r.map((x) => ({ id: x.id, title: x.title, meta: courseById(x.course_id)?.name, to: `/q/${x.id}` }))))
        .catch(() => setResults([]));
    }, 250);
    return () => window.clearTimeout(t);
  }, [q]);

  return (
    <div className="container page">
      <AmbientWaveBg />
      <div className="row-gap"><h1 className="mix"><em>{L.title}</em></h1><span className="push-right"><FxToggle /></span></div>
      <p className="muted">{L.sub}</p>

      <section className="section">
        <h2 className="mix">{L.flapPrefix} <SplitFlapWord words={heroKeywords} />?</h2>
      </section>

      <section className="section">
        <h3>{L.glass}</h3>
        <LiquidGlassSearch big value={q} onChange={setQ} onSubmit={() => {}} inputRef={input} placeholder={copy.feed.searchPlaceholder} label="Search questions" results={results} emptyText={L.searchEmpty} />
      </section>

      <div className="lab-grid section">
        <SpotlightCard tilt className="lab-block"><h3>{L.spot}</h3><p className="muted">{L.spotBody}</p>
          <div className="stack">{curriculum.semesters.map((s, i) => <SpotlightRow key={s.number} active={row === i} onClick={() => setRow(i)}>{s.label}</SpotlightRow>)}</div>
        </SpotlightCard>

        <SpotlightCard className="lab-block"><h3>{L.dock}</h3>
          <LiquidTabDock ariaLabel="Semester" items={curriculum.semesters.map((s) => ({ id: String(s.number), label: s.label }))} value={dock} onChange={setDock} />
          <div className="row-gap">{curriculum.semesters.map((s, i) => <SpotlightTab key={s.number} active={tab === i} onClick={() => setTab(i)}>{s.label}</SpotlightTab>)}</div>
        </SpotlightCard>

        <SpotlightCard className="lab-block"><h3>{L.magnetic}</h3>
          <div className="row-gap">
            <MagneticButton variant="primary">{copy.nav.ask} <span aria-hidden="true">→</span></MagneticButton>
            <MagneticButton variant="glass">{copy.nav.feed}</MagneticButton>
            <MagneticButton variant="ghost">{copy.nav.leaderboard}</MagneticButton>
          </div>
          <h3>{L.keys}</h3>
          <div className="row-gap"><Keycap combo="/">/</Keycap><Keycap combo="mod+k">⌘K</Keycap><Keycap combo="Escape">Esc</Keycap></div>
        </SpotlightCard>
      </div>

      <section className="section">
        <h3>{L.exploded}</h3>
        {sample ? (
          <ExplodedCard
            pill={<span className="tag">{courseById(sample.course_id)?.name ?? sample.course_id}</span>}
            visual={<h3 className="qtitle">{sample.title}</h3>}
            metrics={<span className="label tnum">{copy.question.answers(sample.answer_count)}</span>}
            stamp={sample.has_verified ? <GoldStamp /> : <span className="tag">{sample.is_seed ? copy.verification.seedLabel : copy.question.openLabel}</span>} />
        ) : <p className="muted">{L.noQuestion}</p>}
      </section>
    </div>
  );
}
