import { copy, pageCopy } from "../data/siteContent";

/** Placeholder: the real dashboard (queue, stamp, notes, flags) is built in Part D. */
export default function EvaluatorDashboard() {
  return (
    <div className="container page reading">
      <h1>{copy.evaluator.title}</h1>
      <p className="muted">{pageCopy.evaluator.stub}</p>
    </div>
  );
}
