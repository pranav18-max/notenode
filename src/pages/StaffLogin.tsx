import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { homePathFor, useAuth } from "../lib/auth";
import { supabase } from "../lib/supabase";

export default function StaffLogin() {
  const { profile, loading } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  useEffect(() => { if (!loading && profile) nav(homePathFor(profile), { replace: true }); }, [loading, profile, nav]);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    setErr(error ? "That email and password don’t match." : "");
  };
  return (
    <div className="eval eval-login">
      <form className="card form" onSubmit={submit}>
        <h2>Evaluator sign in</h2>
        <p className="muted">For faculty and invited evaluators.</p>
        <input className="input" type="email" aria-label="Email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="input" type="password" aria-label="Password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button className="btn btn-primary btn-block">Sign in</button>
        {err && <p className="error" role="alert">{err}</p>}
        <Link to="/login" className="small muted">Student sign in</Link>
      </form>
    </div>
  );
}
