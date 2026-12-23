import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { pageCopy } from "../data/siteContent";
import { homePathFor, useAuth } from "../lib/auth";

export default function AuthCallback() {
  const { session, profile, loading } = useAuth();
  const nav = useNavigate();
  useEffect(() => {
    if (loading) return;
    if (session && profile) nav(homePathFor(profile), { replace: true });
    else if (!session) { const t = setTimeout(() => nav("/login", { replace: true }), 2500); return () => clearTimeout(t); }
  }, [loading, session, profile, nav]);
  return <div className="container page center muted">{pageCopy.auth.redirecting}</div>;
}
