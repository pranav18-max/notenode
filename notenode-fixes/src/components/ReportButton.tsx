import { useState, type FormEvent } from "react";
import { pageCopy } from "../data/siteContent";
import { useAuth } from "../lib/auth";
import { reportContent } from "../lib/api";
import { useToast } from "./Toast";

export function ReportButton({ kind, id }: { kind: "question" | "answer"; id: string }) {
  const { session } = useAuth();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  if (!session) return null;

  const send = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try { await reportContent(session.user.id, kind, id, reason.trim()); toast(pageCopy.question.reportThanks); setOpen(false); setReason(""); }
    catch (err) { toast(err instanceof Error ? err.message : pageCopy.common.genericError); }
    finally { setBusy(false); }
  };

  return open ? (
    <form className="report-form" onSubmit={send}>
      <label className="small muted" htmlFor={`r-${id}`}>{pageCopy.question.reportReason}</label>
      <input id={`r-${id}`} className="input" value={reason} onChange={(e) => setReason(e.target.value)} minLength={3} maxLength={500} required />
      <div className="row-gap">
        <button className="btn btn-primary" disabled={busy || reason.trim().length < 3}>{pageCopy.question.reportSend}</button>
        <button type="button" className="btn" onClick={() => setOpen(false)}>{pageCopy.common.cancel}</button>
      </div>
    </form>
  ) : (
    <button type="button" className="linkbtn small" onClick={() => setOpen(true)}>{pageCopy.question.report}</button>
  );
}
