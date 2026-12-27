import { useEffect, useRef, useState } from "react";
import { Link, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { brand, copy, pageCopy } from "../data/siteContent";
import { fetchQuestions, fetchStreak } from "../lib/api";
import { useAuth } from "../lib/auth";
import { courseById } from "../lib/format";
import { AmbientWaveBg } from "./AmbientWaveBg";
import { Avatar } from "./Avatar";
import { LiquidGlassSearch, type SearchResult } from "./LiquidGlassSearch";
import { LogoMark } from "./Logo";
import { MagneticButton } from "./MagneticButton";
import { RollingNumber } from "./RollingNumber";

const S = pageCopy.shell;
const ITEMS = [
  [copy.nav.feed, "/feed", "M3 11l9-8 9 8v10h-6v-6H9v6H3z"],
  ["Quizzes", "/quizzes", "M9 4h6v3H9zM7 6H5v15h14V6h-2M8 13l3 3 5-5"],
  [copy.nav.materials, "/materials", "M6 3h9l4 4v14H6zM14 3v5h5"],
  [copy.nav.leaderboard, "/leaderboard", "M4 21V11h4v10M10 21V4h4v17M16 21v-7h4v7"],
  [S.navProfile, "/u/me", "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-6 15-6 16 0"],
  ["Settings", "/settings", "M4 7h16M4 17h16M9 4v6M15 14v6"],
];
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const stored = () => { try { return localStorage.getItem("nn-rail") === "1"; } catch { return false; } };

export function Layout() {
  const { pathname, search } = useLocation();
  const nav = useNavigate();
  const { profile, session } = useAuth();
  const [rail, setRail] = useState(stored);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [streak, setStreak] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const uid = session?.user.id ?? null;
  const feed = pathname === "/" || pathname === "/feed";

  useEffect(() => { try { localStorage.setItem("nn-rail", rail ? "1" : "0"); } catch { /* private mode */ } }, [rail]);
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => { setQ(new URLSearchParams(search).get("q") ?? ""); }, [search]);
  useEffect(() => {
    if (!q.trim()) { setResults([]); return; }
    let live = true;
    const t = window.setTimeout(() => {
      fetchQuestions({ q, limit: 5 })
        .then((r) => live && setResults(r.map((x) => ({ id: x.id, title: x.title, meta: courseById(x.course_id)?.name, to: `/q/${x.id}` }))))
        .catch(() => live && setResults([]));
    }, 250);
    return () => { live = false; window.clearTimeout(t); };
  }, [q]);
  useEffect(() => { if (uid) fetchStreak(uid).then(setStreak).catch(() => setStreak(0)); else setStreak(0); }, [uid, pathname]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName ?? "");
      if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing)) { e.preventDefault(); input.current?.focus(); }
      else if (e.key === "Escape") setOpen(false);
    };
    const glow = (e: PointerEvent) => {
      const c = (e.target as HTMLElement | null)?.closest?.(".card") as HTMLElement | null;
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty("--x", `${e.clientX - r.left}px`);
      c.style.setProperty("--y", `${e.clientY - r.top}px`);
    };
    document.addEventListener("keydown", key);
    document.addEventListener("pointermove", glow);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointermove", glow); };
  }, []);

  // faculty and evaluators have their own workspace
  if (profile?.role === "faculty" || profile?.role === "evaluator") return <Navigate to="/evaluator-dashboard" replace />;

  return (
    <div className={`shell${rail ? " rail" : ""}${open ? " open" : ""}`}>
      <a href="#main" className="skip">{S.skip}</a>
      <AmbientWaveBg />
      <aside className="side" aria-label={S.mainNav}>
        <Link to="/" className="side-item side-brand"><LogoMark size={34} /><span>{brand.name}</span></Link>
        {ITEMS.map(([label, to, d]) => {
          const on = pathname === to || (to === "/feed" && (feed || pathname.startsWith("/q/")));
          return <Link key={to} to={to} title={label} className={`side-item${on ? " on" : ""}`} aria-current={on ? "page" : undefined}><Icon d={d} /><span>{label}</span></Link>;
        })}
        <button className="side-item side-fold" onClick={() => setRail(!rail)} aria-expanded={!rail}><Icon d="M15 6l-6 6 6 6" /><span>Collapse</span></button>
      </aside>
      <button className="side-shade" aria-label={S.close} onClick={() => setOpen(false)} />
      <header className="topbar">
        <button className="burger lglass" onClick={() => setOpen(true)} aria-label="Menu" aria-expanded={open}><Icon d="M4 7h16M4 12h16M4 17h16" /></button>
        <div className="tb-search">
          <LiquidGlassSearch value={q} onChange={setQ} inputRef={input} placeholder={copy.feed.searchPlaceholder} label={S.searchLabel}
            results={results} emptyText={copy.feed.emptySearch}
            onSubmit={() => nav(q.trim() ? `/feed?q=${encodeURIComponent(q.trim())}` : "/feed")} />
        </div>
        <div className="tb-right">
          {profile ? (
            <>
              <Link to="/u/me" className="rank-pill lglass">
                <Avatar name={profile.display_name} url={profile.avatar_url} size={32} />
                <RollingNumber value={profile.xp} /> XP
                {streak > 0 && <span className="rp-streak" title={S.streakDays(streak)}>🔥 {streak}</span>}
              </Link>
              <MagneticButton as={Link} to="/ask" className="tb-ask">{copy.nav.ask}</MagneticButton>
            </>
          ) : <MagneticButton as={Link} to="/login">{copy.nav.signIn}</MagneticButton>}
        </div>
      </header>
      <main className="main" id="main"><Outlet /></main>
      {feed && <div className="side-mark" aria-hidden="true">{brand.name}</div>}
      <footer className="footer container">
        <div className="label">{brand.footerLine}</div>
        <div className="footer-links">
          <a href={`mailto:${brand.contactEmail}`}>{brand.contactEmail}</a>
          <a href={brand.repoUrl}>GitHub</a>
          <Link to="/terms">{copy.footer.terms}</Link>
          <Link to="/privacy">{copy.footer.privacy}</Link>
        </div>
      </footer>
    </div>
  );
}
