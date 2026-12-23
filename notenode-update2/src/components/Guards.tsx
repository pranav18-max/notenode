import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../lib/auth";
import type { Role } from "../data/siteContent";
import { pageCopy } from "../data/siteContent";

const Waiting = () => <div className="container page muted">{pageCopy.common.loading}</div>;

export function RequireAuth({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <Waiting />;
  if (!session) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  return <>{children}</>;
}

/** Signed in, and (for students) finished onboarding. */
export function RequireOnboarded({ children }: { children: ReactNode }) {
  const { session, profile, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <Waiting />;
  if (!session) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (profile && profile.role === "student" && !profile.onboarded) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}

export function RequireRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { session, profile, loading } = useAuth();
  if (loading) return <Waiting />;
  if (!session) return <Navigate to="/login" replace />;
  if (!profile || !roles.includes(profile.role)) return <Navigate to="/feed" replace />;
  return <>{children}</>;
}
