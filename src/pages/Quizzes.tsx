import { useCallback, useEffect, useState, type FormEvent } from "react";
import { curriculum } from "../data/siteContent";
import { useAuth } from "../lib/auth";
import { courseById } from "../lib/format";
import { supabase } from "../lib/supabase";
import { useToast } from "../components/Toast";

interface Item { q: string; options: string[]; answer: number }
interface Quiz { id: string; title: string; course_id: string; questions: Item[] }
const blank = (): Item => ({ q: "", options: ["", "", "", ""], answer: 0 });

export default function Quizzes({ manage = false }: { manage?: boolean }) {
  const { session } = useAuth();
  const toast = useToast();
  const [list, setList] = useState<Quiz[]>([]);
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("");
  const [items, setItems] = useState([blank()]);

  const load = useCallback(() => {
    void supabase.from("quizzes").select("id, title, course_id, questions").order("created_at", { ascending: false })
      .then(({ data }) => setList((data as Quiz[]) ?? []));
  }, []);
  useEffect(load, [load]);

  const edit = (i: number, v: Partial<Item>) => setItems(items.map((x, j) => (j === i ? { ...x, ...v } : x)));
  const publish = async (e: FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("quizzes").insert({ title: title.trim(), course_id: course, questions: items, created_by: session?.user.id });
    toast(error ? error.message : "Quiz published.");
    if (!error) { setTitle(""); setItems([blank()]); load(); }
  };
  const remove = async (id: string) => {
    const { error } = await supabase.from("quizzes").delete().eq("id", id);
    if (error) toast(error.message); else load();
  };

  return (
    <div className="container page reading">
      <h1>Quizzes</h1>
      {manage && (
        <form className="card form" onSubmit={publish}>
          <input className="input" placeholder="Quiz title" aria-label="Quiz title" value={title} onChange={(e) => setTitle(e.target.value)} required minLength={3} />
          <select className="input" aria-label="Course" value={course} onChange={(e) => setCourse(e.target.value)} required>
            <option value="">Choose a course</option>
            {curriculum.semesters.flatMap((s) => s.courses).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {items.map((it, i) => (
            <fieldset key={i} className="quiz-set">
              <legend>Question {i + 1} (select the correct option)</legend>
              <input className="input" placeholder="Question" aria-label="Question" value={it.q} onChange={(e) => edit(i, { q: e.target.value })} required />
              {it.options.map((o, k) => (
                <label key={k} className="row-gap">
                  <input type="radio" name={`ok${i}`} checked={it.answer === k} onChange={() => edit(i, { answer: k })} />
                  <input className="input grow" placeholder={`Option ${k + 1}`} value={o} onChange={(e) => edit(i, { options: it.options.map((x, m) => (m === k ? e.target.value : x)) })} required />
                </label>
              ))}
            </fieldset>
          ))}
          <div className="row-gap">
            <button type="button" className="btn" disabled={items.length >= 30} onClick={() => setItems([...items, blank()])}>Add question</button>
            <button className="btn btn-primary push-right">Publish quiz</button>
          </div>
        </form>
      )}
      <div className="stack spacer">
        {list.length === 0 && <p className="muted">No quizzes yet.</p>}
        {list.map((z) => (
          <details key={z.id} className="card">
            <summary><strong>{z.title}</strong> <span className="label">{courseById(z.course_id)?.name} · {z.questions.length} Q</span></summary>
            {z.questions.map((it, i) => (
              <fieldset key={i} className="quiz-set">
                <legend>{it.q}</legend>
                {it.options.map((o, k) => (
                  <label key={k} className="row-gap">
                    {!manage && <input type="radio" name={z.id + i} checked={picks[z.id + i] === k} onChange={() => setPicks({ ...picks, [z.id + i]: k })} />}
                    <span>{o}{(manage || checked[z.id]) && it.answer === k ? " ✓" : ""}</span>
                  </label>
                ))}
              </fieldset>
            ))}
            {manage ? <button className="btn" onClick={() => void remove(z.id)}>Delete quiz</button> : (
              <div className="row-gap">
                <button className="btn btn-primary" onClick={() => setChecked({ ...checked, [z.id]: true })}>Check answers</button>
                {checked[z.id] && <strong>{z.questions.filter((it, i) => picks[z.id + i] === it.answer).length} / {z.questions.length}</strong>}
              </div>
            )}
          </details>
        ))}
      </div>
    </div>
  );
}
