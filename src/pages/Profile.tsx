import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { badges, brand, pageCopy, uploadLimits } from "../data/siteContent";
import { fetchBadgeIds, fetchContributions, fetchProfile, fetchStats, updateProfile, uploadFile, type Contribution } from "../lib/api";
import { useAuth } from "../lib/auth";
import { publicUrl, timeAgo } from "../lib/format";
import { BUCKETS } from "../lib/supabase";
import type { Profile as ProfileRow } from "../lib/types";
import { Avatar } from "../components/Avatar";
import { GoldStamp } from "../components/GoldStamp";
import { LevelBar } from "../components/LevelBar";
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
  const [earned, setEarned] = useState<string[]>([]);
  const [recent, setRecent] = useState<Contribution[]>([]);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(""); const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState<File | null>(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async (uid: string) => {
    try {
      const prof = await fetchProfile(uid);
      setP(prof);
      if (!prof) return;
      const [s, b, r] = await Promise.all([fetchStats(uid), fetchBadgeIds(uid), fetchContributions(uid)]);
      setStats(s); setEarned(b); setRecent(r);
    } catch { setP(null); }
  };
  useEffect(() => { if (targetId) void load(targetId); }, [targetId]);

  if (id === "me" && !loading && !session) return <Navigate to="/login" replace />;
  if (p === undefined || (id === "me" && loading)) return <div className="container page muted">{pageCopy.common.loading}</div>;
  if (p === null) return <div className="container page"><p>{P.notFound}</p><Link className="btn" to="/feed">{pageCopy.common.goFeed}</Link></div>;

  const own = p.id === myId;
  const startEdit = () => { setName(p.display_name); setBio(p.bio ?? ""); setAvatar(null); setErr(""); setEditing(true); };

  const pick = (f: File | null) => {
    if (!f) return;
    if (!uploadLimits.imageTypes.includes(f.type)) { setErr(pageCopy.question.badType); return; }
    if (f.size > uploadLimits.avatarMaxMB * 1024 * 1024) { setErr(pageCopy.question.tooBigImage(uploadLimits.avatarMaxMB)); return; }
    setErr(""); setAvatar(f);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!myId) return;
    setBusy(true); setErr("");
    try {
      let avatar_url = p.avatar_url;
      if (avatar) avatar_url = `${publicUrl(BUCKETS.avatars, await uploadFile(BUCKETS.avatars, myId, avatar))}`;
      await updateProfile(myId, { display_name: name.trim(), bio: bio.trim() || null, avatar_url });
      await refreshProfile(); await load(myId);
      toast(P.saved); setEditing(false);
    } catch (x) { setErr(x instanceof Error ? x.message : pageCopy.common.genericError); }
    finally { setBusy(false); }
  };

  return (
    <div className="container page">
      <section className="profile-head card">
        <Avatar name={p.display_name} url={p.avatar_url} size={88} />
        <div className="grow">
          <h1 className="profile-name">{p.display_name} <span className="tag">{P.roleLabels[p.role]}</span>{p.is_demo && <span className="tag">{P.demoAccount}</span>}</h1>
          <p className="muted">{[p.branch?.toUpperCase(), p.semester ? `Semester ${p.semester}` : null, brand.collegeShort].filter(Boolean).join(" · ")}</p>
          {p.bio && <p>{p.bio}</p>}
        </div>
        {own && !editing && (
          <div className="col-gap"><button className="btn" onClick={startEdit}>{P.edit}</button>
            <button className="btn" onClick={async () => { await signOut(); toast(P.signedOut); nav("/", { replace: true }); }}>{P.signOut}</button></div>
        )}
      </section>

      {editing && (
        <form className="card form" onSubmit={save}>
          <label className="field"><span>{P.nameLabel}</span><input className="input" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} /></label>
          <label className="field"><span>{P.bioLabel}</span><textarea className="input" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} maxLength={300} /></label>
          <div className="field"><span>{P.avatarLabel}</span>
            <input ref={fileRef} type="file" hidden accept={uploadLimits.imageTypes.join(",")} onChange={(e) => pick(e.target.files?.[0] ?? null)} />
            <div className="row-gap"><button type="button" className="btn" onClick={() => fileRef.current?.click()}>{avatar ? avatar.name : pageCopy.question.addImage}</button></div></div>
          {err && <p className="error" role="alert">{err}</p>}
          <div className="row-gap"><button className="btn btn-primary" disabled={busy}>{busy ? pageCopy.common.saving : pageCopy.common.save}</button>
            <button type="button" className="btn" onClick={() => setEditing(false)}>{pageCopy.common.cancel}</button></div>
        </form>
      )}

      <div className="stat-grid">
        <div className="card"><span className="label">{P.questions}</span><div className="big">{stats.questions}</div></div>
        <div className="card"><span className="label">{P.answers}</span><div className="big">{stats.answers}</div></div>
        <div className="card"><span className="label">{P.verified}</span><div className="big gold-text">{stats.verified}</div></div>
      </div>

      <div className="layout-2 even">
        <div className="stack">
          <section className="card"><LevelBar xp={p.xp} /></section>
          <section className="card">
            <h3>{P.recent}</h3>
            {recent.length === 0 ? <p className="muted">{P.noneYet}</p> : recent.map((r) => (
              <Link key={`${r.kind}${r.id}${r.created_at}`} to={`/q/${r.id}`} className="item">
                <span className="label">{r.kind === "asked" ? P.asked : P.answered}{r.verified && <> · <GoldStamp compact /></>}</span>
                <strong>{r.title}</strong><span className="muted small">{timeAgo(r.created_at)}</span>
              </Link>))}
          </section>
        </div>
        <section className="card">
          <h3>{P.badges}</h3>
          <div className="badge-grid">
            {badges.map((b) => {
              const has = earned.includes(b.id);
              return (<div key={b.id} className={`badge${has ? " has" : ""}${b.id === "verified-mentor" && has ? " gold" : ""}`} title={b.rule}>
                <strong>{b.name}</strong><span className="small muted">{has ? b.rule : P.locked}</span></div>);
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
