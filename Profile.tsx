import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { badges, brand, pageCopy, uploadLimits } from "../data/siteContent";
import {
  fetchBadgeIds,
  fetchContributions,
  fetchProfile,
  fetchStats,
  fetchStreak,
  updateProfile,
  uploadFile,
  type Contribution,
} from "../lib/api";
import { useAuth } from "../lib/auth";
import { publicUrl, timeAgo } from "../lib/format";
import { BUCKETS } from "../lib/supabase";
import { getLevelProgress } from "../lib/xp";
import type { Profile as ProfileRow } from "../lib/types";
import { Avatar } from "../components/Avatar";
import { GoldStamp } from "../components/GoldStamp";
import { RollingNumber } from "../components/RollingNumber";
import { useToast } from "../components/Toast";

const P = pageCopy.profile;

export default function Profile() {
  const { id = "" } = useParams();
  const { session, loading, refreshProfile, signOut } = useAuth();
  const nav = useNavigate();
  const toast = useToast();
  const myId = session?.user.id ?? null;
  const targetId = id === "me" ? myId : id;

  const [p, setP] = useState<ProfileRow | null | undefined>(undefined);
  const [stats, setStats] = useState({ questions: 0, answers: 0, verified: 0 });
  const [streak, setStreak] = useState(0);
  const [earned, setEarned] = useState<string[]>([]);
  const [recent, setRecent] = useState<Contribution[]>([]);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async (uid: string) => {
    try {
      const prof = await fetchProfile(uid);
      setP(prof);
      if (!prof) return;
      const [s, b, r, st] = await Promise.all([
        fetchStats(uid),
        fetchBadgeIds(uid),
        fetchContributions(uid),
        fetchStreak(uid).catch(() => 0),
      ]);
      setStats(s);
      setEarned(b);
      setRecent(r);
      setStreak(st);
    } catch {
      setP(null);
    }
  };

  useEffect(() => {
    setP(undefined);
    setEditing(false);
    if (targetId) void load(targetId);
  }, [targetId]);

  if (id === "me" && !loading && !session) return <Navigate to="/login" replace />;
  if (p === undefined || (id === "me" && loading)) {
    return <div className="container page muted">{pageCopy.common.loading}</div>;
  }
  if (p === null) {
    return (
      <div className="container page">
        <p>{P.notFound}</p>
        <Link className="btn" to="/feed">
          {pageCopy.common.goFeed}
        </Link>
      </div>
    );
  }

  const own = p.id === myId;
  const lvl = getLevelProgress(p.xp);
  const subtitle = [
    p.branch?.toUpperCase(),
    p.semester ? `Semester ${p.semester}` : null,
    brand.collegeShort,
  ]
    .filter(Boolean)
    .join(" · ");

  const startEdit = () => {
    setName(p.display_name);
    setBio(p.bio ?? "");
    setAvatar(null);
    setErr("");
    setEditing(true);
  };

  const pick = (f: File | null) => {
    if (!f) return;
    if (!uploadLimits.imageTypes.includes(f.type)) {
      setErr(pageCopy.question.badType);
      return;
    }
    if (f.size > uploadLimits.avatarMaxMB * 1024 * 1024) {
      setErr(pageCopy.question.tooBigImage(uploadLimits.avatarMaxMB));
      return;
    }
    setErr("");
    setAvatar(f);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!myId) return;
    setBusy(true);
    setErr("");
    try {
      let avatar_url = p.avatar_url;
      if (avatar) {
        avatar_url = `${publicUrl(BUCKETS.avatars, await uploadFile(BUCKETS.avatars, myId, avatar))}`;
      }
      await updateProfile(myId, { display_name: name.trim(), bio: bio.trim() || null, avatar_url });
      await refreshProfile();
      await load(myId);
      toast(P.saved);
      setEditing(false);
    } catch (x) {
      setErr(x instanceof Error ? x.message : pageCopy.common.genericError);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container page">
      {/* Unified dark glass profile hero + body (no clunky nested boxes) */}
      <article className="pf-shell">
        {/* Vibrant animated aurora banner */}
        <div className="pf-banner" aria-hidden="true">
          <div className="pf-banner-glow" />
          <div className="pf-banner-grid" />
        </div>

        {/* Overlapping avatar, identity & actions */}
        <header className="pf-head">
          <div className="pf-avatar-wrap">
            <Avatar name={p.display_name} url={p.avatar_url} size={112} />
            <span className="pf-level-dot" title={`Level ${lvl.current.level}: ${lvl.current.name}`}>
              L{lvl.current.level}
            </span>
          </div>

          <div className="pf-identity">
            <div className="pf-name-row">
              <h1 className="pf-name">{p.display_name}</h1>
              <span className="pf-role-pill">{P.roleLabels[p.role]}</span>
              {p.is_demo && <span className="pf-role-pill dim">{P.demoAccount}</span>}
            </div>
            <p className="pf-sub">{subtitle || brand.collegeShort}</p>
          </div>

          <div className="pf-actions">
            {own && !editing && (
              <>
                <button type="button" className="btn btn-primary pf-btn" onClick={startEdit}>
                  {P.edit}
                </button>
                <button
                  type="button"
                  className="btn pf-btn pf-btn-ghost"
                  onClick={async () => {
                    await signOut();
                    toast(P.signedOut);
                    nav("/", { replace: true });
                  }}
                >
                  {P.signOut}
                </button>
              </>
            )}
          </div>
        </header>

        {/* Inline edit drawer */}
        {editing && (
          <form className="pf-edit form" onSubmit={save}>
            <div className="pf-edit-grid">
              <label className="field">
                <span>{P.nameLabel}</span>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} />
              </label>
              <div className="field">
                <span>{P.avatarLabel}</span>
                <input
                  ref={fileRef}
                  type="file"
                  hidden
                  accept={uploadLimits.imageTypes.join(",")}
                  onChange={(e) => pick(e.target.files?.[0] ?? null)}
                />
                <button type="button" className="btn pf-upload" onClick={() => fileRef.current?.click()}>
                  {avatar ? avatar.name : pageCopy.question.addImage}
                </button>
              </div>
            </div>
            <label className="field">
              <span>{P.bioLabel}</span>
              <textarea className="input" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} maxLength={300} />
            </label>
            {err && (
              <p className="error" role="alert">
                {err}
              </p>
            )}
            <div className="row-gap">
              <button className="btn btn-primary" disabled={busy}>
                {busy ? pageCopy.common.saving : pageCopy.common.save}
              </button>
              <button type="button" className="btn" onClick={() => setEditing(false)}>
                {pageCopy.common.cancel}
              </button>
            </div>
          </form>
        )}

        {/* Main 2-column surface */}
        <div className="pf-body">
          {/* Left: Bio + sleek hairline Scholar Level progress + Activity */}
          <div className="pf-left">
            <section className="pf-section">
              <div className="pf-label">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 11v5M12 8h.01" />
                </svg>
                <span>{P.bioLabel}</span>
              </div>
              <p className={p.bio ? "pf-bio" : "pf-bio empty"}>
                {p.bio || (own ? "Add a short bio so classmates know what you study." : "No bio added yet.")}
              </p>
            </section>

            <section className="pf-section">
              <div className="pf-level-top">
                <span className="pf-level-name">
                  <b>L{lvl.current.level}</b> {lvl.current.name}
                </span>
                <span className="pf-level-xp tnum">
                  <RollingNumber value={p.xp} /> XP
                </span>
              </div>
              <div className="pf-track" role="progressbar" aria-valuenow={lvl.percent} aria-valuemin={0} aria-valuemax={100}>
                <i style={{ width: `${lvl.percent}%` }} />
              </div>
              <p className="pf-level-note">
                {lvl.next ? pageCopy.profile.toNext(lvl.xpToNext, lvl.next.name) : pageCopy.profile.maxLevel}
              </p>
            </section>

            <section className="pf-section">
              <div className="pf-label">
                <span>{P.recent}</span>
              </div>
              {recent.length === 0 ? (
                <p className="pf-empty">{P.noneYet}</p>
              ) : (
                <ul className="pf-feed">
                  {recent.map((r) => (
                    <li key={`${r.kind}${r.id}${r.created_at}`}>
                      <Link to={`/q/${r.id}`} className="pf-feed-row">
                        <span className="pf-feed-meta">
                          <span className="label">{r.kind === "asked" ? P.asked : P.answered}</span>
                          {r.verified && <GoldStamp compact />}
                          <span className="pf-feed-time">{timeAgo(r.created_at)}</span>
                        </span>
                        <strong>{r.title}</strong>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Right: Open typographic stats (no boxed slop) + compact badge tokens */}
          <div className="pf-right">
            <section className="pf-stats" aria-label="Profile statistics">
              <div className="pf-stat">
                <span className="pf-stat-num tnum">
                  <RollingNumber value={stats.questions} />
                </span>
                <span className="pf-stat-lbl">{P.questions}</span>
              </div>
              <div className="pf-stat">
                <span className="pf-stat-num tnum">
                  <RollingNumber value={stats.answers} />
                </span>
                <span className="pf-stat-lbl">{P.answers}</span>
              </div>
              <div className="pf-stat gold">
                <span className="pf-stat-num tnum">
                  <RollingNumber value={stats.verified} />
                </span>
                <span className="pf-stat-lbl">{P.verified}</span>
              </div>

              <div className="pf-stat-sep" aria-hidden="true" />

              <div className="pf-stat lime">
                <span className="pf-stat-num sm tnum">
                  <RollingNumber value={p.xp} />
                </span>
                <span className="pf-stat-lbl">Total XP</span>
              </div>
              <div className="pf-stat">
                <span className="pf-stat-num sm tnum">{streak}d</span>
                <span className="pf-stat-lbl">Streak</span>
              </div>
              <div className="pf-stat">
                <span className="pf-stat-num sm tnum">
                  {earned.length}/{badges.length}
                </span>
                <span className="pf-stat-lbl">{P.badges}</span>
              </div>
            </section>

            <section className="pf-section pf-badges-wrap">
              <div className="pf-label">
                <span>{P.badges}</span>
              </div>
              <div className="pf-badges">
                {badges.map((b) => {
                  const has = earned.includes(b.id);
                  const isGold = b.id === "verified-mentor" && has;
                  return (
                    <div key={b.id} className={`pf-badge${has ? " has" : ""}${isGold ? " gold" : ""}`} title={b.rule}>
                      <span className="pf-badge-dot" aria-hidden="true" />
                      <div>
                        <strong>{b.name}</strong>
                        <small>{has ? b.rule : P.locked}</small>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </article>
    </div>
  );
}
