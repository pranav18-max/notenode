import { useCallback, useEffect, useState, type FormEvent } from "react";
import { copy, curriculum, pageCopy } from "../data/siteContent";
import { addMaterial, fetchMaterials } from "../lib/api";
import { useAuth } from "../lib/auth";
import { courseById, publicUrl, timeAgo } from "../lib/format";
import { BUCKETS } from "../lib/supabase";
import type { MaterialRow } from "../lib/types";
import { useToast } from "../components/Toast";

const M = pageCopy.materials;

export default function Materials() {
  const { session, profile } = useAuth();
  const toast = useToast();
  const [rows, setRows] = useState<MaterialRow[] | null>(null);
  const [title, setTitle] = useState(""); const [kind, setKind] = useState<"syllabus" | "lab-sheet">("syllabus");
  const [course, setCourse] = useState(""); const [file, setFile] = useState<File | null>(null); const [busy, setBusy] = useState(false);
  const load = useCallback(() => { fetchMaterials().then(setRows).catch(() => setRows([])); }, []);
  useEffect(load, [load]);

  const upload = async (e: FormEvent) => {
    e.preventDefault();
    if (!session || !file) return;
    setBusy(true);
    try { await addMaterial(session.user.id, { title: title.trim(), kind, course_id: course || null, file }); toast(M.uploaded); setTitle(""); setFile(null); load(); }
    catch (x) { toast(x instanceof Error ? x.message : pageCopy.common.genericError); }
    finally { setBusy(false); }
  };

  return (
    <div className="container page reading">
      <h1>{copy.materials.title}</h1>
      <p className="muted">{copy.materials.subtitle}</p>
      <div className="stack">
        {rows === null ? <p className="muted">{pageCopy.common.loading}</p>
          : rows.length === 0 ? <p className="muted">{copy.materials.empty}</p>
          : rows.map((m) => (
            <a key={m.id} className="card qcard" href={publicUrl(BUCKETS.materials, m.storage_path)} target="_blank" rel="noopener noreferrer">
              <div className="label">{m.kind === "syllabus" ? M.kindSyllabus : M.kindLab}{m.course_id ? ` · ${courseById(m.course_id)?.name ?? ""}` : ""}</div>
              <h3 className="qtitle">{m.title}</h3>
              <span className="muted small">{timeAgo(m.created_at)} · {M.open} ↗</span>
            </a>))}
      </div>

      {profile && profile.role !== "student" && (
        <form className="card form spacer" onSubmit={upload}>
          <h3>{M.addTitle}</h3>
          <label className="field"><span>{M.titleLabel}</span><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} /></label>
          <label className="field"><span>{M.kind}</span>
            <select className="input" value={kind} onChange={(e) => setKind(e.target.value as "syllabus" | "lab-sheet")}>
              <option value="syllabus">{M.kindSyllabus}</option><option value="lab-sheet">{M.kindLab}</option></select></label>
          <label className="field"><span>{pageCopy.ask.course}</span>
            <select className="input" value={course} onChange={(e) => setCourse(e.target.value)}>
              <option value="">{M.anyCourse}</option>
              {curriculum.semesters.map((s) => <optgroup key={s.number} label={s.label}>{s.courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</optgroup>)}
            </select></label>
          <label className="field"><span>{M.file}</span><input className="input" type="file" accept="application/pdf,image/png,image/jpeg" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required /></label>
          <button className="btn btn-primary" disabled={busy || !file}>{busy ? M.uploading : M.upload}</button>
        </form>
      )}
    </div>
  );
}
