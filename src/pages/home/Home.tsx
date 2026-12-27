import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { brand, copy, curriculum, home, levels, pageCopy } from "../../data/siteContent";
import { fetchAnswers, fetchQuestion } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useFx } from "../../lib/fx";
import { LogoMark } from "../../components/Logo";
import { FxToggle } from "../../components/FxToggle";
import { GoldStamp } from "../../components/GoldStamp";
import "./home.css";

const SEED = "00000000-0000-4000-8000-000000000001";
const LINKS = [[copy.nav.feed, "/feed"], [copy.nav.materials, "/materials"], [copy.nav.leaderboard, "/leaderboard"]];
// each semester is one stroke of the "N"
const NODES = [1, 2, 3].flatMap((sem) => {
  const list = curriculum.semesters.find((s) => s.number === sem)!.courses.filter((c) => c.category === "core");
  return list.map((c, i) => {
    const t = sem === 2 ? (i + 1) / (list.length + 1) : i / (list.length - 1);
    return { id: c.id, sem, x: sem === 1 ? 28 : sem === 3 ? 72 : 28 + 44 * t, y: sem === 2 ? 8 + 84 * t : 92 - 84 * t,
      label: home.short[c.id] ?? c.name, left: sem === 1 || (sem === 2 && t > 0.5) };
  });
});
const PATH = NODES.map((n) => `${n.x},${n.y}`).join(" ");

function Header() {
  const { profile } = useAuth();
  const nav = useNavigate();
  const menu = useRef<HTMLDialogElement>(null);
  const reviewer = profile?.role === "faculty" || profile?.role === "evaluator";
  const cta = !profile ? [copy.nav.signIn, "/login"] : reviewer ? [copy.evaluator.title, "/evaluator-dashboard"] : [pageCopy.common.profile, "/u/me"];
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); nav("/feed"); } };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [nav]);
  return (
    <header className="nn-head">
      <Link to="/" className="nn-pill nn-brand"><LogoMark size={26} />{brand.name}</Link>
      <nav className="nn-pill nn-nav">{LINKS.map(([l, to]) => <Link key={to} to={to}>{l}</Link>)}<Link to="/feed">Search <kbd>⌘K</kbd></Link></nav>
      <Link to={cta[1]} className="nn-btn lime nn-cta">{cta[0]} ↗</Link>
      <button className="nn-btn dark nn-menu-btn" onClick={() => menu.current?.showModal()}>Menu</button>
      <dialog ref={menu} className="nn-menu">
        <button className="nn-btn lime" onClick={() => menu.current?.close()}>Close</button>
        {[...LINKS, cta].map(([l, to]) => <Link key={to} to={to}>{l}</Link>)}
      </dialog>
    </header>
  );
}

function Story() {
  const { enabled } = useFx();
  const [step, setStep] = useState(0);
  const [d, setD] = useState({ ...home.fallback, verified: false, demo: false });
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    let live = true;
    Promise.all([fetchQuestion(SEED), fetchAnswers(SEED)]).then(([q, a]) => {
      if (live && q && a[0]) setD((v) => ({ ...v, question: q.title, answer: a[0].body, verified: a[0].is_verified, demo: a[0].verified_is_demo }));
    }).catch(() => {});
    return () => { live = false; };
  }, []);
  useEffect(() => {
    if (!enabled || !list.current) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.i)); }), { rootMargin: "-45% 0px -45% 0px" });
    list.current.querySelectorAll("li").forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, [enabled]);

  return (
    <section className="nn-story">
      <div className="nn-wrap">
        <p className="nn-eyebrow">{home.storyEyebrow}</p>
        <h2>Ask freely, answer visually, and earn <em>faculty-verified trust.</em></h2>
        <div className="nn-grid">
          <div>
            <article className="nn-sheet" data-step={enabled ? step : 3}>
              <p className="nn-eyebrow">{d.course}</p>
              <Link to={`/q/${SEED}`} className="nn-q">{d.question}</Link>
              <div className="r r1"><p>{d.answer}</p><img src="/seed/circular-queue.svg" alt="Circular queue with one slot left empty" /></div>
              <div className="r r2">{d.verified ? <GoldStamp demo={d.demo} /> : <span className="nn-wait">{home.waiting}</span>}</div>
              <div className="r r3 nn-ladder">
                {levels.map((l, i) => <span key={l.level} style={{ height: `${28 + i * 14}px` }} title={`${l.name} · ${l.minXp} XP`}>L{l.level}</span>)}
              </div>
            </article>
          </div>
          <ol ref={list}>
            {home.steps.map(([title, body, stat, label], i) => (
              <li key={title} data-i={i} className={enabled && step === i ? "on" : ""}>
                <h3>{title}</h3><p>{body}</p><b>{stat}</b><small>{label}</small>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { session } = useAuth();
  return (
    <div className="nn-home">
      <Header />
      <div className="nn-body">
        <section className="nn-wrap nn-hero">
          <div>
            <p className="nn-eyebrow">{home.eyebrow}</p>
            <h1>Sync your <em>syllabus</em>, share what you know, and <em>level up.</em></h1>
            <p className="nn-intro">{home.intro}</p>
            <div className="nn-row">
              <Link to="/feed" className="nn-btn lime">{copy.landing.primaryCta} →</Link>
              <Link to={session ? "/ask" : "/login"} className="nn-btn line">{session ? copy.nav.ask : copy.landing.secondaryCta}</Link>
            </div>
          </div>
          <figure>
            <div className="nn-map">
              <svg viewBox="0 0 100 100" aria-hidden="true"><polyline className="nn-edge" points={PATH} /><polyline className="nn-run" points={PATH} pathLength={100} /></svg>
              {NODES.map((n) => (
                <Link key={n.id} to={`/feed?sem=${n.sem}&course=${n.id}`} className={`nn-node s${n.sem}${n.left ? " left" : ""}`} style={{ left: `${n.x}%`, top: `${n.y}%` }}>
                  <i /><span>{n.label}</span>
                </Link>
              ))}
            </div>
            <figcaption>{home.mapHint}<br />● Sem 1 &nbsp; ◉ Sem 2 &nbsp; ○ Sem 3 preview</figcaption>
          </figure>
        </section>
        <Story />
        <footer className="nn-wrap nn-foot">
          <span>© 2026 {brand.name} · Built for {brand.collegeShort}</span>
          <button onClick={() => void navigator.clipboard?.writeText(brand.contactEmail)}>{brand.contactEmail} · Copy</button>
          <a href={brand.repoUrl}>GitHub ↗</a>
          <FxToggle />
          <button onClick={() => window.scrollTo({ top: 0 })}>Back to top ↑</button>
        </footer>
      </div>
    </div>
  );
}
