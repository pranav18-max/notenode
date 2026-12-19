import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { brand, copy, pageCopy } from "../data/siteContent";
import { fetchQuestions, fetchStreak } from "../lib/api";
import { useAuth } from "../lib/auth";
import { courseById } from "../lib/format";
import { glideRim } from "../lib/rim";
import { getLevelProgress } from "../lib/xp";
import { AmbientWaveBg } from "./AmbientWaveBg";
import { Avatar } from "./Avatar";
import { FxToggle } from "./FxToggle";
import { Keycap } from "./Keycap";
import { LiquidGlassSearch, type SearchResult } from "./LiquidGlassSearch";
import { LiquidTabDock } from "./LiquidTabDock";
import { Logo } from "./Logo";
import { MagneticButton } from "./MagneticButton";
import { RollingNumber } from "./RollingNumber";

const S = pageCopy.shell;
const NAV = [
  { id: "feed", label: copy.nav.feed, to: "/feed" },
  { id: "materials", label: copy.nav.materials, to: "/materials" },
  { id: "leaderboard", label: copy.nav.leaderboard, to: "/leaderboard" },
];
const activeNav = (path: string) =>
  path.startsWith("/feed") || path.startsWith("/q/") ? "feed" : NAV.find((n) => path.startsWith(n.to))?.id ?? "";

const typing = () => {
  const el = document.activeElement as HTMLElement | null;
  return !!el && (["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName) || el.isContentEditable);
};

function Flame() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4-2 5-2 8a3 3 0 0 0 6 0c0-1-.5-2-1-3 3 1 5 4 5 7a8 8 0 0 1-16 0c0-5 4-7 8-12z" /></svg>;
}

function Topbar() {
  const { profile, session } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const bar = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [streak, setStreak] = useState(0);
  const uid = session?.user.id ?? null;

  // keep the box in step with ?q= on the feed
  useEffect(() => { setQ(new URLSearchParams(loc.search).get("q") ?? ""); }, [loc.search]);

  // instant results (debounced), public read so it works signed out
  useEffect(() => {
    const term = q.trim();
    if (!term) { setResults([]); return; }
    let live = true;
    const t = window.setTimeout(() => {
      fetchQuestions({ q: term, limit: 5 })
        .then((r) => live && setResults(r.map((x) => ({ id: x.id, title: x.title, meta: courseById(x.course_id)?.name, to: `/q/${x.id}` }))))
        .catch(() => live && setResults([]));
    }, 250);
    return () => { live = false; window.clearTimeout(t); };
  }, [q]);

  // real streak: refresh when you sign in or move between pages
  useEffect(() => {
    if (!uid) { setStreak(0); return; }
    let live = true;
    fetchStreak(uid).then((n) => live && setStreak(n)).catch(() => live && setStreak(0));
    return () => { live = false; };
  }, [uid, loc.pathname]);

  // shortcuts: / and Ctrl/⌘+K focus search, A opens Ask
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && k === "k") { e.preventDefault(); input.current?.focus(); return; }
      if (e.metaKey || e.ctrlKey || e.altKey || typing()) return;
      if (e.key === "/") { e.preventDefault(); input.current?.focus(); }
      else if (k === "a" && uid) nav("/ask");
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [uid, nav]);

  // compact the bar a little once the page scrolls (DOM only, no re-render)
  useEffect(() => {
    const on = () => bar.current?.classList.toggle("scrolled", window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const lvl = profile ? getLevelProgress(profile.xp).current : null;

  return (
    <header className="topbar" ref={bar}>
      <div className="topbar-in">
        <Link to="/" className="logo-link lglass" aria-label={brand.name} onPointerMove={glideRim}><Logo /></Link>

        <div className="tb-search">
          <LiquidGlassSearch value={q} onChange={setQ} inputRef={input} placeholder={copy.feed.searchPlaceholder} label={S.searchLabel}
            onSubmit={() => nav(q.trim() ? `/feed?q=${encodeURIComponent(q.trim())}` : "/feed")}
            results={results} emptyText={copy.feed.emptySearch}
            footer={<><span><Keycap>↵</Keycap> {S.open}</span><span><Keycap>Esc</Keycap> {S.close}</span></>} />
        </div>

        <LiquidTabDock mode="nav" size="sm" className="tb-dock" ariaLabel={S.mainNav} items={NAV} value={activeNav(loc.pathname)} />

        <div className="tb-right">
          <span className="tb-fx"><FxToggle /></span>
          {session && profile && lvl ? (
            <>
              <Link to="/u/me" className="rank-pill lglass" onPointerMove={glideRim} title={S.levelTitle(lvl.level, lvl.name, profile.xp)}>
                <Avatar name={profile.display_name} url={profile.avatar_url} size={28} />
                <span className="label rp-level">L{lvl.level}</span>
                <span className="rp-xp"><RollingNumber value={profile.xp} /><span className="label"> XP</span></span>
                {streak > 0 && (
                  <span className="rp-streak" title={S.streakDays(streak)}>
                    <span className="pulse-dot" aria-hidden="true" /><Flame />{streak}<span className="sr-only"> {S.streakDays(streak)}</span>
                  </span>
                )}
              </Link>
              <MagneticButton as={Link} to="/ask" variant="primary" className="tb-ask">{copy.nav.ask}<Keycap combo="a">A</Keycap></MagneticButton>
            </>
          ) : (
            <MagneticButton as={Link} to="/login" variant="primary">{copy.nav.signIn}</MagneticButton>
          )}
        </div>
      </div>
    </header>
  );
}

function BottomNav() {
  const { session } = useAuth();
  return (
    <nav className="bottom-nav lglass" aria-label={S.mainNav} onPointerMove={glideRim}>
      <NavLink to="/feed">{copy.nav.feed}</NavLink>
      <NavLink to="/materials">{copy.nav.materials}</NavLink>
      <NavLink to={session ? "/ask" : "/login"} className="ask-fab" aria-label={copy.nav.ask}>+</NavLink>
      <NavLink to="/leaderboard">{copy.nav.leaderboard}</NavLink>
      <NavLink to={session ? "/u/me" : "/login"}>{session ? S.navProfile : copy.nav.signIn}</NavLink>
    </nav>
  );
}

export function Layout() {
  const loc = useLocation();

  useEffect(() => {
    // cursor-following glow on legacy .card surfaces (SpotlightCard drives its own)
    const h = (e: PointerEvent) => {
      const c = (e.target as HTMLElement | null)?.closest?.(".card") as HTMLElement | null;
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty("--x", `${e.clientX - r.left}px`);
      c.style.setProperty("--y", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", h);
    return () => document.removeEventListener("pointermove", h);
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);

  return (
    <>
      <a href="#main" className="skip">{S.skip}</a>
      <AmbientWaveBg />
      <Topbar />
      <main className="main" id="main"><Outlet /></main>
      <footer className="footer container">
        <div className="footer-left"><div className="label">{brand.footerLine}</div><FxToggle /></div>
        <div className="footer-links">
          <a href={`mailto:${brand.contactEmail}`}>{brand.contactEmail}</a>
          <a href={brand.repoUrl} rel="noopener noreferrer">GitHub</a>
          <Link to="/terms">{copy.footer.terms}</Link>
          <Link to="/privacy">{copy.footer.privacy}</Link>
        </div>
      </footer>
      <BottomNav />
    </>
  );
}
