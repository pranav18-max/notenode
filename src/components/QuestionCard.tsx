import { Link } from "react-router-dom";
import { copy } from "../data/siteContent";
import { courseById, timeAgo } from "../lib/format";
import type { QuestionRow } from "../lib/types";
import { GoldStamp } from "./GoldStamp";

export function QuestionCard({ q }: { q: QuestionRow }) {
  const course = courseById(q.course_id);
  return (
    <Link to={`/q/${q.id}`} className="card qcard">
      <div className="label qmeta">{course?.name ?? q.course_id}{q.module_number ? ` · M${q.module_number}` : ""}</div>
      <h3 className="qtitle">{q.title}</h3>
      <div className="qfoot">
        <span className="muted small">{q.author_name} · {timeAgo(q.created_at)}</span>
        <span className="qbadges">
          {q.is_seed && <span className="tag">{copy.verification.seedLabel}</span>}
          {q.has_verified && <GoldStamp compact />}
          {q.answer_count === 0
            ? <span className="tag open">{copy.question.openLabel}</span>
            : <span className="label">{copy.question.answers(q.answer_count)}</span>}
        </span>
      </div>
    </Link>
  );
}
