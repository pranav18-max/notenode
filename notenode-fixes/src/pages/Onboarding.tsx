import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { branches, copy, curriculum, pageCopy, semesterNumbers, years } from "../data/siteContent";
import { completeOnboarding } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useToast } from "../components/Toast";

const O = pageCopy.onboarding;

export default function Onboarding() {
  const { profile, refreshProfile } = useAuth();
  const nav = useNavigate();
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [branch, setBranch] = useState(profile?.branch ?? "");
  const [section, setSection] = useState("");
  const [semester, setSemester] = useState<number>(profile?.semester ?? 0);
  const [year, setYear] = useState(0);
  const [usn, setUsn] = useState("");
  const [esc, setEsc] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const ready = [!!branch, section.trim().length > 0, semester > 0, year > 0, true][step];
  const last = step === copy.onboarding.steps.length;
  const escCourses = curriculum.semesters.flatMap((s) => s.courses).filter((c) => c.electiveGroup === "ESC-II");

  const finish = async () => {
    setBusy(true); setErr("");
    try {
      await completeOnboarding({ branch, section, semester, year, usn, esc2: esc || null });
      await refreshProfile();
      nav("/feed", { replace: true });
    } catch (e) { setErr(e instanceof Error ? e.message : pageCopy.common.genericError); toast(pageCopy.common.genericError); }
    finally { setBusy(false); }
  };

  return (
    <div className="container page center">
      <div className="card glass auth-card wide">
        <h2>{copy.onboarding.title}</h2>
        <p className="muted">{copy.onboarding.subtitle}</p>
        <ol className="stepper" aria-label="Progress">
          {[...copy.onboarding.steps, "Details"].map((s, i) => <li key={s} className={i === step ? "on" : i < step ? "done" : ""}>{s}</li>)}
        </ol>
        <h3>{O.prompts[step]}</h3>

        {step === 0 && (
          <div className="opt-grid">
            {branches.map((b) => (
              <button key={b.id} className={`opt${branch === b.id ? " on" : ""}`} disabled={b.status !== "live"} onClick={() => setBranch(b.id)}>
                <strong>{b.short}</strong><span className="muted small">{b.name}</span>{b.status !== "live" && <span className="tag">{O.soon}</span>}
              </button>
            ))}
            <p className="muted small full">{copy.onboarding.comingSoonBranches}</p>
          </div>
        )}
        {step === 1 && (
          <label className="field"><span className="muted small">{copy.onboarding.sectionHelp}</span>
            <input className="input" value={section} onChange={(e) => setSection(e.target.value)} maxLength={20} autoFocus /></label>
        )}
        {step === 2 && (
          <div className="opt-grid cols4">{semesterNumbers.map((n) => <button key={n} className={`opt${semester === n ? " on" : ""}`} onClick={() => setSemester(n)}>{O.semesterLabel(n)}</button>)}</div>
        )}
        {step === 3 && (
          <div className="opt-grid cols4">{years.map((n) => <button key={n} className={`opt${year === n ? " on" : ""}`} onClick={() => setYear(n)}>{O.yearLabel(n)}</button>)}</div>
        )}
        {last && (
          <div className="form">
            <label className="field"><span>{O.usnLabel}</span><input className="input" value={usn} onChange={(e) => setUsn(e.target.value)} maxLength={20} />
              <small className="muted">{O.usnHelp}</small></label>
            {semester >= 2 && (
              <label className="field"><span>{O.escLabel}</span>
                <select className="input" value={esc} onChange={(e) => setEsc(e.target.value)}>
                  <option value="">{O.escNone}</option>
                  {escCourses.map((c) => <option key={c.id} value={c.id}>{c.name.replace(" (ESC-II)", "")}</option>)}
                </select></label>
            )}
          </div>
        )}

        {err && <p className="error" role="alert">{err}</p>}
        <div className="row-gap">
          {step > 0 && <button className="btn" onClick={() => setStep(step - 1)}>{O.back}</button>}
          {last
            ? <button className="btn btn-primary push-right" onClick={finish} disabled={busy}>{copy.onboarding.finish} <span className="arrow">→</span></button>
            : <button className="btn btn-primary push-right" disabled={!ready} onClick={() => setStep(step + 1)}>{O.next} <span className="arrow">→</span></button>}
        </div>
      </div>
    </div>
  );
}
