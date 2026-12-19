import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { copy, pageCopy } from "../data/siteContent";
import { acceptAnswer, fetchAnswers, fetchMyVotes, fetchNotes, fetchQuestion, upvoteAnswer } from "../lib/api";
import { useAuth } from "../lib/auth";
import { courseById, timeAgo } from "../lib/format";
import type { AnswerRow, Note, QuestionRow } from "../lib/types";
import { AnswerCard } from "../components/AnswerCard";
import { AnswerForm } from "../components/AnswerForm";
import { Avatar } from "../components/Avatar";
import { ReportButton } from "../components/ReportButton";
import { useToast } from "../components/Toast";

export default function QuestionPage() {
  const { id = "" } = useParams();
  const { session } = useAuth();
  const me = session?.user.id ?? null;
  const toast = useToast();
  const [q, setQ] = useState<QuestionRow | null | undefined>(undefined);
  const [answers, setAnswers] = useState<AnswerRow[]>([]);
  const [notes, setNotes] = useState<Record<string, Note[]>>({});
  const [votes, setVotes] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    try {
      const question = await fetchQuestion(id);
      setQ(question);
      if (!question) return;
      const a = await fetchAnswers(id);
      setAnswers(a);
      const ids = a.map((x) => x.id);
      const grouped: Record<string, Note[]> = {};
      for (const n of await fetchNotes(ids)) (grouped[n.answer_id] ??= []).push(n);
      setNotes(grouped);
      setVotes(me ? await fetchMyVotes(me, ids) : new Set());
    } catch { setQ(null); }
  }, [id, me]);
  useEffect(() => { void load(); }, [load]);

  const act = async (fn: () => Promise<unknown>, ok: string) => {
    try { await fn(); toast(ok); await load(); }
    catch (e) { toast(e instanceof Error ? e.message : pageCopy.common.genericError); }
  };

  if (q === undefined) return <div className="container page muted">{pageCopy.common.loading}</div>;
  if (q === null) return <div className="container page"><p>{pageCopy.question.notFound}</p><Link to="/feed" className="btn">{pageCopy.common.goFeed}</Link></div>;

  const course = courseById(q.course_id);
  return (
    <div className="container page reading">
      <Link to="/feed" className="small muted">← {copy.nav.feed}</Link>
      <header className="q-head">
        <div className="label">{course?.name ?? q.course_id}{q.module_number ? ` · Module ${q.module_number}` : ""}</div>
        <h1 className="q-title">{q.title}</h1>
        {q.body && <p className="answer-body">{q.body}</p>}
        <div className="answer-head">
          <Avatar name={q.author_name} url={q.author_avatar} size={28} />
          <span className="small muted">{q.author_id ? <Link to={`/u/${q.author_id}`}>{q.author_name}</Link> : q.author_name} · {timeAgo(q.created_at)}</span>
          {q.is_seed && <span className="tag">{copy.verification.seedLabel}</span>}
          <span className="push-right"><ReportButton kind="question" id={q.id} /></span>
        </div>
      </header>

      <h2 className="section-title">{answers.length ? pageCopy.question.answersTitle(answers.length) : pageCopy.question.noAnswers}</h2>
      <div className="stack">
        {answers.map((a) => (
          <AnswerCard key={a.id} a={a} notes={notes[a.id] ?? []} me={me} isAsker={!!me && q.author_id === me} voted={votes.has(a.id)}
            onVote={() => act(() => upvoteAnswer(a.id), pageCopy.question.voted)}
            onAccept={() => act(() => acceptAnswer(a.id), pageCopy.question.acceptedToast)} />
        ))}
      </div>

      <div className="spacer">
        {me ? <AnswerForm questionId={q.id} onPosted={load} />
          : <div className="card"><p>{copy.question.signInToPost}</p><Link to="/login" className="btn btn-primary">{copy.nav.signIn}</Link></div>}
      </div>
    </div>
  );
}
