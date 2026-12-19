import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { curriculum, pageCopy } from "../data/siteContent";
import { postQuestion } from "../lib/api";
import { courseById } from "../lib/format";

const A = pageCopy.ask;

export default function Ask() {
  const nav = useNavigate();
  const [course, setCourse] = useState("");
  const [mod, setMod] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const c = courseById(course);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try { nav(`/q/${await postQuestion(course, mod ? Number(mod) : null, title.trim(), body.trim())}`); }
    catch (x) { setErr(x instanceof Error ? x.message : pageCopy.common.genericError); setBusy(false); }
  };

  return (
    <div className="container page reading">
      <h1>{A.title}</h1>
      <p className="muted">{A.sub}</p>
      <form className="card form" onSubmit={submit}>
        <label className="field"><span>{A.course}</span>
          <select className="input" value={course} onChange={(e) => { setCourse(e.target.value); setMod(""); }} required>
            <option value="" disabled>—</option>
            {curriculum.semesters.map((s) => (
              <optgroup key={s.number} label={s.label}>{s.courses.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>
            ))}
          </select></label>
        {c && (
          <label className="field"><span>{A.module}</span>
            <select className="input" value={mod} onChange={(e) => setMod(e.target.value)}>
              <option value="">{A.noModule}</option>
              {(c.modules.length ? c.modules : ["", "", "", "", ""]).map((m, i) => <option key={i} value={i + 1}>{A.moduleN(i + 1)}{m ? `: ${m}` : ""}</option>)}
            </select></label>
        )}
        <label className="field"><span>{A.titleLabel}</span>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} minLength={10} maxLength={300} required />
          <small className="muted">{A.titleHelp}</small></label>
        <label className="field"><span>{A.bodyLabel}</span>
          <textarea className="input" rows={5} value={body} onChange={(e) => setBody(e.target.value)} maxLength={5000} /></label>
        {err && <p className="error" role="alert">{err}</p>}
        <button className="btn btn-primary" disabled={busy || !course || title.trim().length < 10}>{busy ? A.posting : A.post} <span className="arrow">→</span></button>
      </form>
    </div>
  );
}
