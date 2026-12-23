import { useNavigate } from "react-router-dom";
import { NoteNodeHome } from "../../components/notenode-homepage";
import { brand, copy } from "../../data/siteContent";
import { useAuth } from "../../lib/auth";

export default function Home() {
  const navigate = useNavigate();
  const { session, profile } = useAuth();
  const isReviewer = profile?.role === "faculty" || profile?.role === "evaluator";
  const dashboardHref = isReviewer ? "/evaluator-dashboard" : "/feed";
  const authCtaLabel = isReviewer ? `${copy.evaluator.title} ↗` : "Open Feed ↗";

  return (
    <NoteNodeHome
      isAuthenticated={Boolean(session)}
      authCtaLabel={authCtaLabel}
      dashboardHref={dashboardHref}
      onNavigate={(href) => navigate(href)}
      onSignIn={() => navigate("/login")}
      onOpenSearch={() => navigate("/feed")}
      contactEmail={brand.contactEmail}
      githubUrl={brand.repoUrl}
    />
  );
}
