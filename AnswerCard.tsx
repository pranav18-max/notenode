import { Link } from "react-router-dom";
import { copy, pageCopy } from "../data/siteContent";
import { attachmentUrl, timeAgo } from "../lib/format";
import type { AnswerRow, Note } from "../lib/types";
import { Avatar } from "./Avatar";
import { GoldStamp } from "./GoldStamp";
import { ReportButton } from "./ReportButton";

interface Props {
  a: AnswerRow; notes: Note[]; me: string | null; isAsker: boolean; voted: boolean;
  onVote: () => void; onAccept: () => void;
}

export function AnswerCard({ a, notes, me, isAsker, voted, onVote, onAccept }: Props) {
  const q = pageCopy.question;
  const mine = !!me && a.author_id === me;
  return (
    <article className={`card answer${a.is_verified ? " verified" : ""}`}>
      <div className="answer-head">
        <Avatar name={a.author_name} url={a.author_avatar} size={32} />
        <div>
          {a.author_id ? <Link to={`/u/${a.author_id}`} className="strong">{a.author_name}</Link> : <span className="strong">{a.author_name}</span>}
          <div className="muted small">{timeAgo(a.created_at)}</div>
        </div>
        <div className="answer-flags">
          {a.is_seed && <span className="tag">{copy.verification.seedLabel}</span>}
          {a.is_accepted && <span className="tag ok">✓ {q.accepted}</span>}
          {a.is_verified && <GoldStamp demo={a.verified_is_demo} />}
        </div>
      </div>
      {a.body && <p className="answer-body">{a.body}</p>}
      {a.attachments.map((t) => {
        const url = attachmentUrl(t);
        if (!url) return null;
        return t.kind === "clip"
          ? <video key={t.id} className="media" src={url} controls preload="metadata" />
          : <img key={t.id} className="media" src={url} alt="Visual answer" loading="lazy" />;
      })}
      {notes.map((n) => (
        <blockquote key={n.id} className="note">
          <span className="label">{q.facultyNote}{n.reviewer ? ` · ${n.reviewer.display_name}` : ""}</span>
          <p>{n.text}</p>
        </blockquote>
      ))}
      <div className="answer-actions">
        <button className={`btn${voted ? " on" : ""}`} onClick={onVote} disabled={!me || mine || voted}>
          ▲ {voted ? q.upvoted : q.upvote} · {a.upvotes}
        </button>
        {isAsker && !a.is_accepted && <button className="btn" onClick={onAccept}>{q.accept}</button>}
        <span className="push-right"><ReportButton kind="answer" id={a.id} /></span>
      </div>
    </article>
  );
}
