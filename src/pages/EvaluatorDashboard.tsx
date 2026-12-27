import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { copy, curriculum, pageCopy } from "../data/siteContent";
import { attachmentUrl, courseById, timeAgo } from "../lib/format";
import { supabase } from "../lib/supabase";
import type { Attachment } from "../lib/types";
import { useToast } from "../components/Toast";

const E = copy.evaluator;
interface Row {
  id: string; body: string; created_at: string; seed_author_label: string | null;
  question: { id: string; title: string; course_id: string } | null;
  author: { display_name: string } | null;
  attachments: Attachment[];
}
const semesterOf = (courseId: string) => curriculum.semesters.find((s) => s.courses.some((c) => c.id === courseId))?.number;

export default function EvaluatorDashboard() {
  const toast = useToast();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [sem, setSem] = useState("");
  const [course, setCourse] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("answers")
      .select("id, body, created_at, seed_author_label, question:questions(id, title, course_id), author:profiles!author_id(display_name), attachments:answer_attachments(id, kind, bucket:storage_bucket, path:storage_path, static_path)")
      .is("verified_by", null).order("created_at");
    if (error) toast(error.message);
    setRows((data as unknown as Row[]) ?? []);
  }, [toast]);
  useEffect(() => { void load(); }, [load]);

  const act = async (id: string, fn: "verify_answer" | "add_review", args: Record<string, unknown>, done: string) => {
    setBusy(id);
    const { error } = await supabase.rpc(fn, { p_answer_id: id, ...args });
    setBusy("");
    toast(error ? error.message : done);
    if (!error) { setNotes((n) => ({ ...n, [id]: "" })); await load(); }
  };

  const shown = (rows ?? []).filter((r) => r.question && (!sem || String(semesterOf(r.question.course_id)) === sem) && (!course || r.question.course_id === course));
  const courses = curriculum.semesters.filter((s) => !sem || String(s.number) === sem).flatMap((s) => s.courses);

  return (
    <div className="container page">
      <h1>{E.title}</h1>
      <p className="muted">{E.queue} · {shown.length}</p>
      <div className="row-gap">
        <select className="input ev-filter" aria-label="Semester" value={sem} onChange={(e) => { setSem(e.target.value); setCourse(""); }}>
          <option value="">{pageCopy.feed.allSemesters}</option>
          {curriculum.semesters.map((s) => <option key={s.number} value={s.number}>{s.label}</option>)}
        </select>
        <select className="input ev-filter" aria-label="Course" value={course} onChange={(e) => setCourse(e.target.value)}>
          <option value="">{copy.feed.allTab}</option>
          {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div className="stack spacer">
        {rows === null ? <p className="muted">{pageCopy.common.loading}</p> : shown.length === 0 ? <p className="muted">{E.emptyQueue}</p> : shown.map((r) => (
          <article key={r.id} className="card">
            <div className="label">{courseById(r.question!.course_id)?.name} · {r.author?.display_name ?? r.seed_author_label} · {timeAgo(r.created_at)}</div>
            <h3 className="qtitle"><Link to={`/q/${r.question!.id}`}>{r.question!.title}</Link></h3>
            <p className="answer-body">{r.body}</p>
            {r.attachments.map((a) => a.kind === "clip"
              ? <video key={a.id} className="media" controls src={attachmentUrl(a)} />
              : <img key={a.id} className="media" alt="Visual answer" src={attachmentUrl(a)} />)}
            <input className="input" aria-label={E.note} placeholder={pageCopy.question.facultyNote} maxLength={1000} value={notes[r.id] ?? ""} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} />
            <div className="row-gap spacer">
              <button className="btn btn-primary" disabled={busy === r.id} onClick={() => void act(r.id, "verify_answer", { p_note: notes[r.id] || null }, "Answer verified.")}>{E.stamp}</button>
              <button className="btn" disabled={busy === r.id || !notes[r.id]?.trim()} onClick={() => void act(r.id, "add_review", { p_kind: "note", p_text: notes[r.id] }, "Note added.")}>{E.note}</button>
              <button className="btn" disabled={busy === r.id || !notes[r.id]?.trim()} onClick={() => void act(r.id, "add_review", { p_kind: "flag", p_text: notes[r.id] }, "Answer flagged.")}>{E.flag}</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
