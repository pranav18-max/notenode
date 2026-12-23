import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { brand, copy, pageCopy } from "../data/siteContent";
import { fetchQuestions, fetchStreak } from "../lib/api";
import { useAuth } from "../lib/auth";
import { courseById } from "../lib/format";
import { getLevelProgress } from "../lib/xp";
import { AmbientWaveBg } from "./AmbientWaveBg";
import { Avatar } from "./Avatar";
import { LiquidGlassSearch, type SearchResult } from "./LiquidGlassSearch";
import { LogoMark } from "./Logo";
import { MagneticButton } from "./MagneticButton";
import { RollingNumber } from "./RollingNumber";

const S = pageCopy.shell;
const NAV_ITEMS = [
  { label: copy.nav.feed, to: "/feed", d: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1z" },
  { label: copy.nav.materials, to: "/materials", d: "M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm7 0v5h5M9.5 13h5M9.5 17h5" },
  { label: copy.nav.leaderboard, to: "/leaderboard", d: "M4 20V11h4v9M10 20V4h4v16M16 20v-7h4v7M2.5 20h19" },
  { label: S.navProfile, to: "/u/me", d: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7.5 8.5c1.2-4.6 4.4-6.5 7.5-6.5s6.3 1.9 7.5 6.5" },
  { label: "Settings", to: "/settings", d: "M4 7h10m4 0h2M4 17h3m4 0h9M14 5v4M7 15v4" },
];

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);

const readRail = () => {
  try {
    return localStorage.getItem("nn-rail") === "1";
  } catch {
    return false;
  }
};

export function Layout() {
  const { pathname, search } = useLocation();
  const nav = useNavigate();
  const { profile, session } = useAuth();
  const [rail, setRail] = useState(readRail);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [streak, setStreak] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const uid = session?.user.id ?? null;
  const isFeed = pathname === "/" || pathname === "/feed";

  useEffect(() => {
    try {
      localStorage.setItem("nn-rail", rail ? "1" : "0");
    } catch {
      /* ignore private mode */
    }
  }, [rail]);

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setQ(new URLSearchParams(search).get("q") ?? "");
  }, [search]);

  useEffect(() => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    let live = true;
    const t = window.setTimeout(() => {
      fetchQuestions({ q, limit: 5 })
        .then((r) => live && setResults(r.map((x) => ({ id: x.id, title: x.title, meta: courseById(x.course_id)?.name, to: `/q/${x.id}` }))))
        .catch(() => live && setResults([]));
    }, 250);
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, [q]);

  useEffect(() => {
    if (uid) fetchStreak(uid).then(setStreak).catch(() => setStreak(0));
    else setStreak(0);
  }, [uid, pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName ?? "");
      if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing)) {
        e.preventDefault();
        input.current?.focus();
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onGlow = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const card = target?.closest?.(".card, .pf-shell") as HTMLElement | null;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--x", `${e.clientX - r.left}px`);
      card.style.setProperty("--y", `${e.clientY - r.top}px`);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointermove", onGlow);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointermove", onGlow);
    };
  }, []);

  return (
    <div className={`shell${rail ? " rail" : ""}${open ? " open" : ""}`}>
      <a href="#main" className="skip">
        {S.skip}
      </a>
      <AmbientWaveBg />

      {/* Compressible / expandable glassy matte sidebar */}
      <aside className="side" aria-label={S.mainNav}>
        <div className="side-top">
          <Link to="/" className="side-item side-brand" title={brand.name}>
            <LogoMark size={34} />
            <span className="side-label">{brand.name}</span>
          </Link>
          <button type="button" className="side-close" onClick={() => setOpen(false)} aria-label={S.close}>
            <Icon d="M6 6l12 12M18 6 6 18" />
          </button>
        </div>

        <nav className="side-nav" aria-label={S.mainNav}>
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.to ||
              (item.to === "/feed" && (isFeed || pathname.startsWith("/q/"))) ||
              (item.to === "/u/me" && pathname.startsWith("/u/"));
            return (
              <Link
                key={item.to}
                to={item.to}
                title={item.label}
                data-tip={item.label}
                className={`side-item${active ? " on" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                <Icon d={item.d} />
                <span className="side-label">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="side-bottom">
          <button
            type="button"
            className="side-item side-fold"
            onClick={() => setRail((r) => !r)}
            aria-expanded={!rail}
            aria-label={rail ? "Expand sidebar" : "Collapse sidebar"}
            title={rail ? "Expand sidebar" : "Collapse sidebar"}
          >
            <Icon d="M15 6l-6 6 6 6" />
            <span className="side-label">{rail ? "Expand" : "Collapse"}</span>
          </button>
        </div>
      </aside>

      <button type="button" className="side-shade" aria-label={S.close} onClick={() => setOpen(false)} />

      {/* Topbar: no nav links — hamburger (mobile) | centered expanded search | XP & Ask CTA */}
      <header className={`topbar${scrolled ? " scrolled" : ""}`}>
        <div className="tb-left">
          <button type="button" className="burger lglass" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}>
            <Icon d="M4 7h16M4 12h16M4 17h16" />
          </button>
        </div>

        <div className="tb-search">
          <LiquidGlassSearch
            value={q}
            onChange={setQ}
            inputRef={input}
            placeholder={copy.feed.searchPlaceholder}
            label={S.searchLabel}
            results={results}
            emptyText={copy.feed.emptySearch}
            onSubmit={() => nav(q.trim() ? `/feed?q=${encodeURIComponent(q.trim())}` : "/feed")}
          />
        </div>

        <div className="tb-right">
          {profile ? (
            <>
              <Link
                to="/u/me"
                className="rank-pill lglass"
                title={(() => {
                  const { current } = getLevelProgress(profile.xp);
                  return S.levelTitle(current.level, current.name, profile.xp);
                })()}
              >
                <Avatar name={profile.display_name} url={profile.avatar_url} size={32} />
                <span className="rp-meta">
                  <RollingNumber value={profile.xp} /> <span className="rp-unit">XP</span>
                </span>
                {streak > 0 && (
                  <span className="rp-streak" title={S.streakDays(streak)}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12.6 2.5c.3 3.4-1.8 5.2-3.4 6.9C7.6 11.1 6.5 13 6.5 15.2a5.5 5.5 0 0 0 11 0c0-3-1.8-5.6-3.7-7.4.2 1.8-.4 3.1-1.5 3.9-.2-3.3 1-6.5.3-9.2z" />
                    </svg>
                    {streak}
                  </span>
                )}
              </Link>
              <MagneticButton as={Link} to="/ask" className="tb-ask">
                {copy.nav.ask}
              </MagneticButton>
            </>
          ) : (
            <MagneticButton as={Link} to="/login" className="tb-signin">
              {copy.nav.signIn}
            </MagneticButton>
          )}
        </div>
      </header>

      <main className="main" id="main">
        <Outlet />
      </main>

      {isFeed && (
        <div className="side-mark" aria-hidden="true">
          {brand.name}
        </div>
      )}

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
