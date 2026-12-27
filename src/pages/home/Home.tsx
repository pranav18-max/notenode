import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { brand } from "../../data/siteContent";
import { homePathFor, useAuth } from "../../lib/auth";
import { NoteNodeHome } from "./NoteNodeHome";

/**
 * Landing route (`/`, also aliased at `/preview`).
 * Renders full-bleed outside <Layout /> so the sticky 3D chrome wordmark
 * and fixed floating scroll dock track the document viewport cleanly.
 */
export default function Home() {
  const navigate = useNavigate();
  const { session, profile } = useAuth();

  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo(0, 0);
    }
  }, []);

  const isReviewer =
    profile?.role === "faculty" || profile?.role === "evaluator";
  const dashboardHref = homePathFor(profile);
  const authCtaLabel = isReviewer ? "Evaluator ↗" : "Dashboard ↗";

  return (
    <NoteNodeHome
      isAuthenticated={Boolean(session)}
      authCtaLabel={authCtaLabel}
      dashboardHref={dashboardHref}
      onSignIn={() => navigate("/login")}
      onOpenSearch={() => navigate("/feed")}
      contactEmail={brand.contactEmail}
      githubUrl={brand.repoUrl}
      onNavigate={(href) => navigate(href)}
    />
  );
}
