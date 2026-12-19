import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { brand, copy, pageCopy } from "../data/siteContent";
import { useAuth } from "../lib/auth";
import { Avatar } from "./Avatar";
import { Logo } from "./Logo";

function Topbar() {
  const { profile, session } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { setQ(new URLSearchParams(loc.search).get("q") ?? ""); }, [loc.search]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = document.activeElement?.tagName;
      if (e.key === "/" && t !== "INPUT" && t !== "TEXTAREA" && t !== "SELECT") { e.preventDefault(); input.current?.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const submit = (e: FormEvent) => { e.preventDefault(); nav(q.trim() ? `/feed?q=${encodeURIComponent(q.trim())}` : "/feed"); };

  return (
    <header className="topbar">
      <div className="topbar-in">
        <Link to="/" className="logo-link" aria-label={brand.name}><Logo /></Link>
        <form className="lgs" onSubmit={submit} role="search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder={copy.feed.searchPlaceholder} aria-label="Search questions" autoComplete="off" />
          <kbd aria-hidden="true">/</kbd>
        </form>
        <nav className="tb-nav" aria-label="Main">
          <NavLink to="/feed">{copy.nav.feed}</NavLink>
          <NavLink to="/materials">{copy.nav.materials}</NavLink>
          <NavLink to="/leaderboard">{copy.nav.leaderboard}</NavLink>
        </nav>
        <div className="tb-right">
          {session && profile ? (
            <>
              <Link to="/u/me" className="pill glass"><Avatar name={profile.display_name} url={profile.avatar_url} size={26} /><span className="label">{profile.xp} XP</span></Link>
              <Link to="/ask" className="btn btn-primary tb-ask">{copy.nav.ask}</Link>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary">{copy.nav.signIn}</Link>
          )}
        </div>
      </div>
    </header>
  );
}

function BottomNav() {
  const { session } = useAuth();
  return (
    <nav className="bottom-nav glass" aria-label="Main">
      <NavLink to="/feed">{copy.nav.feed}</NavLink>
      <NavLink to="/materials">{copy.nav.materials}</NavLink>
      <NavLink to="/ask" className="ask-fab">+</NavLink>
      <NavLink to="/leaderboard">{copy.nav.leaderboard}</NavLink>
      <NavLink to={session ? "/u/me" : "/login"}>{session ? pageCopy.common.profile : copy.nav.signIn}</NavLink>
    </nav>
  );
}

export function Layout() {
  useEffect(() => {
    // cursor-following glow on cards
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
  const loc = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);

  return (
    <>
      <Topbar />
      <main className="main"><Outlet /></main>
      <footer className="footer container">
        <div className="label">{brand.footerLine}</div>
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
