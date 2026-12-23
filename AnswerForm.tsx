import { useRef, useState, type FormEvent } from "react";
import { pageCopy, uploadLimits, xpRules } from "../data/siteContent";
import { useAuth } from "../lib/auth";
import { postAnswer, uploadFile, type NewAttachment } from "../lib/api";
import { BUCKETS } from "../lib/supabase";
import { getLevelProgress } from "../lib/xp";
import { useToast } from "./Toast";

type Pick = { file: File; kind: "image" | "clip" };
const MB = 1024 * 1024;

function clipSeconds(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const v = document.createElement("video");
    const url = URL.createObjectURL(file);
    v.preload = "metadata";
    v.onloadedmetadata = () => { URL.revokeObjectURL(url); resolve(v.duration); };
    v.onerror = () => { URL.revokeObjectURL(url); reject(new Error(pageCopy.question.clipUnreadable)); };
    v.src = url;
  });
}

export function AnswerForm({ questionId, onPosted }: { questionId: string; onPosted: () => void }) {
  const { session, profile, refreshProfile } = useAuth();
  const toast = useToast();
  const [body, setBody] = useState("");
  const [files, setFiles] = useState<Pick[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const imgRef = useRef<HTMLInputElement>(null);
  const clipRef = useRef<HTMLInputElement>(null);
  const q = pageCopy.question;

  const add = async (kind: "image" | "clip", list: FileList | null) => {
    const file = list?.[0];
    if (!file) return;
    setError("");
    try {
      if (files.length >= 3) throw new Error(q.maxFiles);
      const allowed = kind === "image" ? uploadLimits.imageTypes : uploadLimits.clipTypes;
      if (!allowed.includes(file.type)) throw new Error(q.badType);
      if (kind === "image" && file.size > uploadLimits.imageMaxMB * MB) throw new Error(q.tooBigImage(uploadLimits.imageMaxMB));
      if (kind === "clip") {
        if (file.size > uploadLimits.clipMaxMB * MB) throw new Error(q.tooBigClip(uploadLimits.clipMaxMB));
        if ((await clipSeconds(file)) >= uploadLimits.clipMaxSeconds) throw new Error(q.clipTooLong(uploadLimits.clipMaxSeconds));
      }
      setFiles((f) => [...f, { file, kind }]);
    } catch (e) { setError(e instanceof Error ? e.message : pageCopy.common.genericError); }
    if (imgRef.current) imgRef.current.value = "";
    if (clipRef.current) clipRef.current.value = "";
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setBusy(true); setError("");
    try {
      const uploaded: NewAttachment[] = [];
      for (const f of files) {
        const bucket = f.kind === "image" ? BUCKETS.image : BUCKETS.clip;
        uploaded.push({ kind: f.kind, bucket, path: await uploadFile(bucket, session.user.id, f.file) });
      }
      const before = profile?.xp ?? 0;
      await postAnswer(questionId, body, uploaded);
      const after = (await refreshProfile())?.xp ?? before;
      toast(q.answerPosted);
      if (after > before) toast(q.xpEarned(after - before));
      const a = getLevelProgress(before).current, b = getLevelProgress(after).current;
      if (b.level > a.level) toast(q.levelUp(b.name));
      setBody(""); setFiles([]); onPosted();
    } catch (err) { setError(err instanceof Error ? err.message : pageCopy.common.genericError); }
    finally { setBusy(false); }
  };

  return (
    <form className="card answer-form" onSubmit={submit}>
      <h3>{q.yourAnswer}</h3>
      <textarea className="input" rows={5} value={body} onChange={(e) => setBody(e.target.value)} placeholder={q.answerPlaceholder} maxLength={5000} aria-label={q.yourAnswer} />
      <p className="muted small">At least {xpRules.minAnswerChars} characters, or add an image or clip.</p>
      {files.length > 0 && (
        <ul className="chips">
          {files.map((f, i) => (
            <li key={i} className="chip">{f.kind === "image" ? "Image" : "Clip"}: {f.file.name}
              <button type="button" className="linkbtn" onClick={() => setFiles(files.filter((_, j) => j !== i))}>{q.remove}</button></li>
          ))}
        </ul>
      )}
      <div className="row-gap">
        <input ref={imgRef} type="file" hidden accept={uploadLimits.imageTypes.join(",")} onChange={(e) => void add("image", e.target.files)} />
        <input ref={clipRef} type="file" hidden accept={uploadLimits.clipTypes.join(",")} onChange={(e) => void add("clip", e.target.files)} />
        <button type="button" className="btn" onClick={() => imgRef.current?.click()}>{q.addImage}</button>
        <button type="button" className="btn" onClick={() => clipRef.current?.click()}>{q.addClip}</button>
        <button className="btn btn-primary push-right" disabled={busy}>{busy ? q.posting : <>Post answer <span className="arrow">→</span></>}</button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}
