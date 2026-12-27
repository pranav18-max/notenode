import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { brand, copy, pageCopy } from "../data/siteContent";
import { homePathFor, useAuth } from "../lib/auth";
import { supabase } from "../lib/supabase";

const campus = new RegExp(`^[^@\\s]+@${brand.emailDomain.replace(".", "\\.")}$`, "i");
const A = pageCopy.auth;

export default function Login() {
  const nav = useNavigate();
  const { session, profile, loading } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [method, setMethod] = useState<"code" | "password">("code");
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [name, setName] = useState(""); const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(""); const [err, setErr] = useState("");

  useEffect(() => { if (!loading && session && profile) nav(homePathFor(profile), { replace: true }); }, [loading, session, profile, nav]);

  const fail = (e: unknown) => {
    const m = e instanceof Error ? e.message : "";
    setErr(/database error|@bmsit/i.test(m) ? A.domainDbError : /invalid login/i.test(m) ? A.badCredentials : m || pageCopy.common.genericError);
  };
  const guard = (): boolean => {
    if (!campus.test(email.trim())) { setErr(copy.login.wrongDomain); return false; }
    return true;
  };
  const run = async (fn: () => Promise<void>) => { setBusy(true); setErr(""); setMsg(""); try { await fn(); } catch (e) { fail(e); } finally { setBusy(false); } };

  const google = () => run(async () => {
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth/callback`, queryParams: { hd: brand.emailDomain } } });
    if (error) throw error;
  });

  const sendCode = (e: FormEvent) => { e.preventDefault(); if (!guard()) return; void run(async () => {
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { shouldCreateUser: true, data: name.trim() ? { full_name: name.trim() } : undefined } });
    if (error) throw error;
    setStep("code"); setMsg(A.codeSent(email.trim()));
  }); };

  const verify = (e: FormEvent) => { e.preventDefault(); void run(async () => {
    const { error } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: token.trim(), type: "email" });
    if (error) throw error;
  }); };

  const withPassword = (e: FormEvent) => { e.preventDefault(); if (!guard()) return; void run(async () => {
    const em = email.trim().toLowerCase();
    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email: em, password });
      if (error) throw error;
    } else {
      const { data, error } = await supabase.auth.signUp({ email: em, password, options: { data: { full_name: name.trim() } } });
      if (error) throw error;
      if (!data.session) setMsg(A.confirmEmail);
    }
  }); };

  return (
    <div className="container page center">
      <div className="card glass auth-card">
        <span className="label">{mode === "signin" ? copy.login.eyebrow : copy.login.createProfile}</span>
        <h2>{mode === "signin" ? copy.login.title : copy.login.createProfile}</h2>
        <p className="muted">{copy.login.subtitle}</p>

        <button className="btn btn-block" onClick={google} disabled={busy}>{copy.login.google}</button>
        <div className="divider label">or</div>

        <div className="tabs small-tabs" role="tablist">
          <button className={method === "code" ? "on" : ""} onClick={() => { setMethod("code"); setStep("email"); setErr(""); }}>{A.tabCode}</button>
          <button className={method === "password" ? "on" : ""} onClick={() => { setMethod("password"); setErr(""); }}>{A.tabPassword}</button>
        </div>

        {method === "code" && step === "code" ? (
          <form onSubmit={verify} className="form">
            <label className="field"><span>{A.codeLabel}</span>
              <input className="input" inputMode="numeric" autoComplete="one-time-code" value={token} onChange={(e) => setToken(e.target.value)} required /></label>
            <button className="btn btn-primary btn-block" disabled={busy}>{A.verify}</button>
            <button type="button" className="linkbtn" onClick={() => { setStep("email"); setToken(""); }}>{A.changeEmail}</button>
          </form>
        ) : (
          <form onSubmit={method === "code" ? sendCode : withPassword} className="form">
            {(mode === "signup" || method === "code") && (
              <label className="field"><span>{A.nameLabel}</span>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} required={mode === "signup"} maxLength={80} autoComplete="name" />
                <small className="muted">{A.nameHelp}</small></label>
            )}
            <label className="field"><span>{copy.login.emailLabel}</span>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={copy.login.emailPlaceholder} required autoComplete="email" /></label>
            {method === "password" && (
              <label className="field"><span>{copy.login.passwordLabel}</span>
                <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={copy.login.passwordPlaceholder} required minLength={8} autoComplete={mode === "signin" ? "current-password" : "new-password"} />
                {mode === "signup" && <small className="muted">{A.passwordHelp}</small>}</label>
            )}
            <button className="btn btn-primary btn-block" disabled={busy}>
              {method === "code" ? A.sendCode : mode === "signin" ? copy.login.submit : A.signUp} <span className="arrow">→</span>
            </button>
          </form>
        )}

        {msg && <p className="ok-text" role="status">{msg}</p>}
        {err && <p className="error" role="alert">{err}</p>}

        <p className="muted small center-text">
          {mode === "signin" ? copy.login.newHere : A.haveAccount}{" "}
          <button className="linkbtn" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setErr(""); setMsg(""); }}>
            {mode === "signin" ? copy.login.createProfile : A.signInLink}
          </button>
        </p>
        <Link to="/staff" className="btn btn-block">Faculty / Evaluator sign in</Link>
        <p className="muted small center-text">{copy.login.legal}</p>
      </div>
    </div>
  );
}
